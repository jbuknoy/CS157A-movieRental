from datetime import timedelta
from decimal import Decimal

from django.conf import settings
from django.contrib.auth.hashers import make_password
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone

from rental.models import Member, Movie, Rental, Review, Staff
from rental.services import accrue_fee

MOVIES = [
    ("The Shawshank Redemption", "Two imprisoned men find friendship and hope over many years.", "Frank Darabont", "Tim Robbins", 1994),
    ("Spirited Away", "A young girl enters a mysterious world and must save her parents.", "Hayao Miyazaki", "Rumi Hiiragi", 2001),
    ("Arrival", "A linguist works to understand visitors from another world.", "Denis Villeneuve", "Amy Adams", 2016),
    ("The Dark Knight", "Gotham's protector faces a criminal who thrives on chaos.", "Christopher Nolan", "Christian Bale", 2008),
    ("The Truman Show", "A man begins to question the perfectly arranged world around him.", "Peter Weir", "Jim Carrey", 1998),
    ("Everything Everywhere All at Once", "A family confronts its conflicts across many possible lives.", "Daniel Kwan and Daniel Scheinert", "Michelle Yeoh", 2022),
]


class Command(BaseCommand):
    help = "Add demo movies, member/staff accounts, reviews and an overdue rental (development only)."

    @transaction.atomic
    def handle(self, **options):
        if not settings.DEBUG:
            raise CommandError("Demo seeding requires DJANGO_DEBUG=1; never seed a production database.")
        staff, _ = Staff.objects.get_or_create(email="staff@example.com", defaults={
            "first_name": "Demo", "last_name": "Staff", "password_hash": make_password("StaffDemo!2026")})
        member, created = Member.objects.get_or_create(email="member@example.com", defaults={
            "first_name": "Demo", "last_name": "Member", "created_by": staff, "password_hash": make_password("MemberDemo!2026")})
        movies = []
        for title, description, director, actor, year in MOVIES:
            movie, _ = Movie.objects.get_or_create(movie_title=title, release_year=year, defaults={
                "description": description, "director": director, "lead_actor": actor,
                "rental_price": Decimal("3.99"), "copies_available": 3})
            movies.append(movie)
        if created:
            for movie, rating in zip(movies, ["9.2", "9.0", "8.3"]):
                Review.objects.create(member=member, movie=movie, rating=rating)
            movie = Movie.objects.select_for_update().get(pk=movies[0].pk)
            if movie.copies_available:
                today = timezone.localdate()
                rental = Rental.objects.create(member=member, movie=movie, rent_date=today-timedelta(days=10),
                                                due_date=today-timedelta(days=3), rental_charge=movie.rental_price)
                movie.copies_available -= 1
                movie.save(update_fields=["copies_available"])
                accrue_fee(rental.pk)
        self.stdout.write(self.style.SUCCESS("Demo data ready. Existing records and passwords were preserved."))
