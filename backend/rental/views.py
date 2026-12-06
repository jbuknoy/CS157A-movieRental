import hashlib
from decimal import Decimal

from django.contrib.auth.hashers import check_password, make_password
from django.core.cache import cache
from django.db import transaction
from django.db.models import Avg, Count, F, Q
from django.http import JsonResponse
from django.middleware.csrf import get_token, rotate_token
from django.utils import timezone

from .api import APIError, account_data, endpoint, session_hash
from .forms import LoginForm, MovieForm, PaymentForm, RentalForm, ReviewForm, clean
from .models import LateFee, Member, Movie, Rental, Review, Staff
from .services import lock_member, pay_fee, rate_movie, refresh_fees, remove_member, rent_movie, return_movie, save_member


def establish_session(request, account, role):
    request.session.flush()
    request.session.update({"account_id": account.pk, "role": role, "auth_hash": session_hash(account)})
    rotate_token(request)


@endpoint(["GET"])
def session(request):
    return {"user": account_data(request.account) if request.account else None, "csrfToken": get_token(request)}


@endpoint(["POST"])
def login(request):
    data = clean(LoginForm, request.data).cleaned_data
    # Per-process throttling for the local class deployment; use a shared cache when scaling.
    key = "login:" + hashlib.sha256(f"{request.META.get('REMOTE_ADDR')}:{data['role']}:{data['email'].lower()}".encode()).hexdigest()
    attempts = cache.get(key, 0)
    if attempts >= 10:
        raise APIError("Too many attempts. Try again in five minutes.", 429)
    model = Staff if data["role"] == "staff" else Member
    account = model.objects.filter(email=data["email"].lower(), is_active=True).first()
    valid = check_password(data["password"], account.password_hash) if account else False
    if not account:
        make_password(data["password"])  # Similar work for unknown accounts.
    if not valid:
        cache.set(key, attempts + 1, 300)
        raise APIError("Incorrect email or password.", 401)
    cache.delete(key)
    establish_session(request, account, data["role"])
    return {"user": account_data(account), "csrfToken": get_token(request)}


@endpoint(["POST"])
def register(request):
    account = save_member(request.data)
    establish_session(request, account, "member")
    return JsonResponse({"user": account_data(account), "csrfToken": get_token(request)}, status=201)


@endpoint(["POST"])
def logout(request):
    request.session.flush()
    rotate_token(request)
    return {"user": None, "csrfToken": get_token(request)}


def movie_query():
    return Movie.objects.annotate(average_rating=Avg("reviews__rating"), review_count=Count("reviews", distinct=True))


def movie_data(movie):
    return {"movie_id": movie.pk, "movie_title": movie.movie_title, "description": movie.description,
            "director": movie.director, "lead_actor": movie.lead_actor, "release_year": movie.release_year,
            "rental_days": movie.rental_days, "rental_price": str(movie.rental_price), "copies_available": movie.copies_available,
            "average_rating": round(float(movie.average_rating), 1) if movie.average_rating is not None else None,
            "review_count": movie.review_count}


@endpoint(["GET", "POST"])
def movies(request):
    if request.method == "POST":
        if not isinstance(request.account, Staff):
            raise APIError("Staff access required.", 403)
        movie = clean(MovieForm, request.data).save()
        return JsonResponse(movie_data(movie_query().get(pk=movie.pk)), status=201)
    queryset = movie_query()
    search = request.GET.get("search", "")
    if search:
        queryset = queryset.filter(Q(movie_title__icontains=search) | Q(director__icontains=search) | Q(lead_actor__icontains=search))
    if request.GET.get("available") == "true":
        queryset = queryset.filter(copies_available__gt=0)
    sort = {"rating-asc": F("average_rating").asc(nulls_last=True),
            "rating-desc": F("average_rating").desc(nulls_last=True)}.get(request.GET.get("sort"), "movie_title")
    return [movie_data(movie) for movie in queryset.order_by(sort, "pk")]


@endpoint(["GET", "PUT", "DELETE"])
def movie_detail(request, movie_id):
    if request.method == "GET":
        return movie_data(movie_query().get(pk=movie_id))
    if not isinstance(request.account, Staff):
        raise APIError("Staff access required.", 403)
    with transaction.atomic():
        movie = Movie.objects.select_for_update().get(pk=movie_id)
        if request.method == "DELETE":
            movie.delete()
            return {"ok": True}
        clean(MovieForm, request.data, instance=movie).save()
    return movie_data(movie_query().get(pk=movie_id))


@endpoint(["GET", "PUT", "DELETE"])
def reviews(request, movie_id):
    Movie.objects.get(pk=movie_id)
    if request.method != "GET":
        if not isinstance(request.account, Member):
            raise APIError("Member access required.", 403)
        if request.method == "PUT":
            rate_movie(request.account.pk, movie_id, **clean(ReviewForm, request.data).cleaned_data)
        else:
            with transaction.atomic():
                lock_member(request.account.pk)
                Review.objects.filter(movie_id=movie_id, member=request.account).delete()
    return [{"review_text": review.review_text, "review_id": review.pk, "rating": str(review.rating), "review_date": review.review_date,
             "author": review.member.first_name, "is_mine": isinstance(request.account, Member) and review.member_id == request.account.pk}
            for review in Review.objects.filter(movie_id=movie_id).select_related("member").order_by("-review_date", "-pk")]


def rental_data(rental, staff=False):
    data = {"rental_id": rental.pk, "movie_id": rental.movie_id, "movie_title": rental.movie.movie_title,
            "rent_date": rental.rent_date, "due_date": rental.due_date, "return_date": rental.return_date,
            "rental_charge": str(rental.rental_charge),
            "days_late": max(0, ((rental.return_date or timezone.localdate()) - rental.due_date).days)}
    if staff:
        data.update(member_id=rental.member_id, member_email=rental.member.email)
    return data


@endpoint(["GET", "POST"], role="member")
def rentals(request):
    if request.method == "POST":
        rental = rent_movie(request.account.pk, clean(RentalForm, request.data).cleaned_data["movie_id"])
        return JsonResponse(rental_data(rental), status=201)
    return [rental_data(rental) for rental in request.account.rentals.select_related("movie").order_by("-pk")]


@endpoint(["POST"], role="member")
def return_rental(request, rental_id):
    return rental_data(return_movie(request.account.pk, rental_id))


def fee_data(fee):
    return {"fee_id": fee.pk, "rental_id": fee.rental_id, "movie_title": fee.rental.movie.movie_title,
            "days_late": fee.days_late, "late_rate": str(fee.late_rate), "amount_due": str(fee.amount_due),
            "amount_paid": str(fee.amount_paid), "balance": str(fee.balance), "paid_date": fee.paid_date, "status": fee.status}


@endpoint(["GET"], role="member")
def fees(request):
    refresh_fees(request.account.pk)
    items = [fee_data(fee) for fee in LateFee.objects.filter(rental__member=request.account).select_related("rental__movie").order_by("-pk")]
    return {"fees": items, "total_owed": str(sum((Decimal(item["balance"]) for item in items), Decimal("0.00")))}


@endpoint(["POST"], role="member")
def payment(request, fee_id):
    return fee_data(pay_fee(request.account.pk, fee_id, clean(PaymentForm, request.data).cleaned_data["amount"]))


@endpoint(["GET", "POST"], role="staff")
def members(request):
    if request.method == "POST":
        return JsonResponse(account_data(save_member(request.data, request.account)), status=201)
    return [dict(account_data(member), join_date=member.join_date, created_by=member.created_by_id)
            for member in Member.objects.order_by("last_name", "pk")]


@endpoint(["PUT", "DELETE"], role="staff")
def member_detail(request, member_id):
    if request.method == "DELETE":
        remove_member(member_id)
        return {"ok": True}
    return account_data(save_member(request.data, request.account, member_id))


@endpoint(["GET"], role="staff")
def staff_list(request):
    return [account_data(staff) for staff in Staff.objects.order_by("pk")]


@endpoint(["GET"], role="staff")
def staff_rentals(request):
    queryset = Rental.objects.select_related("movie", "member").order_by("-pk")
    if request.GET.get("active") == "true":
        queryset = queryset.filter(return_date=None)
    return [rental_data(rental, staff=True) for rental in queryset]
