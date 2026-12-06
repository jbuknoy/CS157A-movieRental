from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.db.models import F, Q
from django.utils import timezone


class Account(models.Model):
    first_name = models.CharField(max_length=80)
    last_name = models.CharField(max_length=80)
    email = models.EmailField(unique=True)
    password_hash = models.CharField(max_length=128)
    is_active = models.BooleanField(default=True)

    class Meta:
        abstract = True


class Staff(Account):
    staff_id = models.BigAutoField(primary_key=True)
    role = models.CharField(max_length=30, default="staff")

    class Meta:
        db_table = "staff"


class Member(Account):
    member_id = models.BigAutoField(primary_key=True)
    join_date = models.DateField(default=timezone.localdate)
    created_by = models.ForeignKey(Staff, on_delete=models.PROTECT, null=True, related_name="members")

    class Meta:
        db_table = "members"


class Movie(models.Model):
    movie_id = models.BigAutoField(primary_key=True)
    movie_title = models.CharField(max_length=255)
    description = models.TextField()
    director = models.CharField(max_length=255)
    lead_actor = models.CharField(max_length=255)
    release_year = models.PositiveSmallIntegerField(validators=[MinValueValidator(1888), MaxValueValidator(2100)])
    rental_price = models.DecimalField(max_digits=8, decimal_places=2, validators=[MinValueValidator(0)])
    rental_days = models.PositiveSmallIntegerField(default=7, validators=[MinValueValidator(1), MaxValueValidator(365)])
    copies_available = models.PositiveIntegerField(default=1)

    class Meta:
        db_table = "movies"
        constraints = [
            models.CheckConstraint(condition=Q(rental_days__gte=1, rental_days__lte=365), name="movie_rental_days_range"),
            models.CheckConstraint(condition=Q(rental_price__gte=0), name="movie_price_nonnegative"),
            models.CheckConstraint(condition=Q(release_year__gte=1888, release_year__lte=2100), name="movie_year_range"),
        ]


class Rental(models.Model):
    rental_id = models.BigAutoField(primary_key=True)
    member = models.ForeignKey(Member, on_delete=models.PROTECT, related_name="rentals")
    movie = models.ForeignKey(Movie, on_delete=models.PROTECT, related_name="rentals")
    rent_date = models.DateField(default=timezone.localdate)
    due_date = models.DateField()
    return_date = models.DateField(null=True, blank=True)
    rental_charge = models.DecimalField(max_digits=8, decimal_places=2)

    class Meta:
        db_table = "rentals"
        indexes = [models.Index(fields=["member", "return_date"], name="member_active_rentals")]
        constraints = [
            models.CheckConstraint(condition=Q(due_date__gte=F("rent_date")), name="rental_due_after_start"),
            models.CheckConstraint(condition=Q(return_date__isnull=True) | Q(return_date__gte=F("rent_date")), name="rental_return_after_start"),
            models.CheckConstraint(condition=Q(rental_charge__gte=0), name="rental_charge_nonnegative"),
        ]


class Review(models.Model):
    review_id = models.BigAutoField(primary_key=True)
    member = models.ForeignKey(Member, on_delete=models.PROTECT, related_name="reviews")
    movie = models.ForeignKey(Movie, on_delete=models.CASCADE, related_name="reviews")
    rating = models.DecimalField(max_digits=3, decimal_places=1, validators=[MinValueValidator(1), MaxValueValidator(10)])
    review_text = models.TextField(blank=True, default="", max_length=2000)
    review_date = models.DateField(default=timezone.localdate)

    class Meta:
        db_table = "reviews"
        constraints = [
            models.UniqueConstraint(fields=["member", "movie"], name="one_review_per_member_movie"),
            models.CheckConstraint(condition=Q(rating__gte=1, rating__lte=10), name="review_rating_range"),
        ]


class LateFee(models.Model):
    fee_id = models.BigAutoField(primary_key=True)
    rental = models.OneToOneField(Rental, on_delete=models.PROTECT, related_name="late_fee")
    days_late = models.PositiveIntegerField()
    late_rate = models.DecimalField(max_digits=8, decimal_places=2)
    amount_due = models.DecimalField(max_digits=10, decimal_places=2)
    amount_paid = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    paid_date = models.DateField(null=True, blank=True)

    @property
    def balance(self):
        return self.amount_due - self.amount_paid

    @property
    def status(self):
        return "paid" if self.balance == 0 else "partial" if self.amount_paid else "unpaid"

    class Meta:
        db_table = "late_fees"
        constraints = [
            models.CheckConstraint(condition=Q(amount_paid__gte=0, amount_due__gte=F("amount_paid")), name="fee_payment_bounds"),
            models.CheckConstraint(condition=Q(late_rate__gte=0), name="fee_rate_nonnegative"),
        ]
