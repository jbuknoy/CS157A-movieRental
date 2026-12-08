from datetime import timedelta
from decimal import Decimal

from django.conf import settings
from django.contrib.auth.hashers import make_password
from django.db import transaction
from django.utils import timezone

from .api import APIError
from .forms import MemberForm, clean
from .models import LateFee, Member, Movie, Rental, Review


def lock_member(member_id):
    member = Member.objects.select_for_update().get(pk=member_id)
    if not member.is_active:
        raise APIError("This member account is inactive.", 403)
    return member


@transaction.atomic
def save_member(data, staff=None, member_id=None):
    member = lock_member(member_id) if member_id else Member(created_by=staff)
    form = clean(MemberForm, data, instance=member)
    member = form.save(commit=False)
    if form.cleaned_data.get("password"):
        member.password_hash = make_password(form.cleaned_data["password"])
    member.save()
    return member


@transaction.atomic
def rent_movie(member_id, movie_id):
    lock_member(member_id)
    movie = Movie.objects.select_for_update().get(pk=movie_id)
    if movie.copies_available < 1:
        raise APIError("No copies are available.", 409)
    if Rental.objects.filter(member_id=member_id, movie=movie, return_date=None).exists():
        raise APIError("You already have an active rental of this movie.", 409)
    today = timezone.localdate()
    rental = Rental.objects.create(member_id=member_id, movie=movie, rent_date=today,
                                   due_date=today + timedelta(days=movie.rental_days), rental_charge=movie.rental_price)
    movie.copies_available -= 1
    movie.save(update_fields=["copies_available"])
    return rental


def accrue_locked(rental):
    """Caller holds the rental row lock; all fee writers follow this order."""
    days = max(0, ((rental.return_date or timezone.localdate()) - rental.due_date).days)
    fee = LateFee.objects.filter(rental=rental).first()
    if not days:
        return fee
    if fee is None:
        fee = LateFee(rental=rental, late_rate=settings.LATE_RATE, amount_paid=Decimal("0"))
    # Clock rollback must not erase already assessed charges/payments.
    fee.days_late = max(fee.days_late or 0, days)
    fee.amount_due = fee.days_late * fee.late_rate
    if fee.balance > 0:
        fee.paid_date = None
    fee.save()
    return fee


@transaction.atomic
def accrue_fee(rental_id):
    return accrue_locked(Rental.objects.select_for_update().get(pk=rental_id))


def refresh_fees(member_id=None):
    rentals = Rental.objects.filter(due_date__lt=timezone.localdate())
    if member_id is not None:
        rentals = rentals.filter(member_id=member_id)
    for rental_id in rentals.values_list("pk", flat=True).iterator():
        accrue_fee(rental_id)


@transaction.atomic
def return_movie(member_id, rental_id):
    lock_member(member_id)
    rental = Rental.objects.select_for_update().get(pk=rental_id, member_id=member_id)
    if rental.return_date is None:
        movie = Movie.objects.select_for_update().get(pk=rental.movie_id)
        rental.return_date = timezone.localdate()
        rental.save(update_fields=["return_date"])
        movie.copies_available += 1
        movie.save(update_fields=["copies_available"])
    accrue_locked(rental)
    return rental


@transaction.atomic
def pay_fee(member_id, fee_id, amount):
    lock_member(member_id)
    original = LateFee.objects.get(pk=fee_id, rental__member_id=member_id)
    rental = Rental.objects.select_for_update().get(pk=original.rental_id)
    fee = accrue_locked(rental)
    if amount <= 0 or amount > fee.balance:
        raise APIError("Payment must be positive and cannot exceed the outstanding balance.")
    fee.amount_paid += amount
    fee.paid_date = timezone.localdate() if fee.balance == 0 else None
    fee.save(update_fields=["amount_paid", "paid_date"])
    return fee


@transaction.atomic
def rate_movie(member_id, movie_id, rating, review_text=""):
    lock_member(member_id)
    movie = Movie.objects.get(pk=movie_id)
    review, _ = Review.objects.update_or_create(member_id=member_id, movie=movie,
                                                defaults={"review_text": review_text, "rating": rating, "review_date": timezone.localdate()})
    return review


@transaction.atomic
def remove_member(member_id):
    member = lock_member(member_id)
    if member.rentals.filter(return_date=None).exists():
        raise APIError("Return all active rentals before removing this member.", 409)
    refresh_fees(member_id)
    if any(fee.balance > 0 for fee in LateFee.objects.filter(rental__member=member)):
        raise APIError("Pay outstanding late fees before removing this member.", 409)
    member.is_active = False
    member.save(update_fields=["is_active"])
