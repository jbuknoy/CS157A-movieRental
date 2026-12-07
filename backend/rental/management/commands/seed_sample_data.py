from datetime import timedelta
from decimal import Decimal

from django.conf import settings
from django.contrib.auth.hashers import make_password
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone

from rental.models import LateFee, Member, Movie, Rental, Review, Staff
from rental.services import accrue_fee, pay_fee, rate_movie

FIRST = ["Ava", "Ben", "Chloe", "Dev", "Elena", "Felix", "Grace", "Hugo", "Isla", "Jon", "Kira", "Leo", "Maya", "Noah", "Olive"]
LAST = ["Nguyen", "Patel", "Garcia", "Kim", "Lopez", "Chen", "Singh", "Brown", "Lee", "Rivera", "Wong", "Davis", "Park", "Silva", "Tran"]

MOVIES = [
    ("Inception", "A thief enters dreams to plant an idea.", "Christopher Nolan", "Leonardo DiCaprio", 2010),
    ("Parasite", "Two families from different classes become entangled.", "Bong Joon-ho", "Song Kang-ho", 2019),
    ("Whiplash", "A drummer is pushed to the edge by his teacher.", "Damien Chazelle", "Miles Teller", 2014),
    ("The Matrix", "A hacker learns that reality is a simulation.", "Lana and Lilly Wachowski", "Keanu Reeves", 1999),
    ("Coco", "A boy travels to the Land of the Dead to find his family's past.", "Lee Unkrich", "Anthony Gonzalez", 2017),
    ("Interstellar", "Explorers travel through a wormhole to save humanity.", "Christopher Nolan", "Matthew McConaughey", 2014),
    ("Amelie", "A shy waitress quietly improves the lives of those around her.", "Jean-Pierre Jeunet", "Audrey Tautou", 2001),
    ("Mad Max: Fury Road", "A road warrior and a rebel flee a tyrant across the desert.", "George Miller", "Tom Hardy", 2015),
    ("Moonlight", "A young man grows up across three chapters of his life.", "Barry Jenkins", "Trevante Rhodes", 2016),
    ("Knives Out", "A detective investigates the death of a wealthy novelist.", "Rian Johnson", "Daniel Craig", 2019),
    ("Your Name", "Two strangers mysteriously swap bodies.", "Makoto Shinkai", "Ryunosuke Kamiki", 2016),
    ("Get Out", "A visit to his girlfriend's family turns sinister.", "Jordan Peele", "Daniel Kaluuya", 2017),
    ("La La Land", "A pianist and an actress chase their dreams in Los Angeles.", "Damien Chazelle", "Ryan Gosling", 2016),
    ("Paddington 2", "A bear is wrongly jailed and sets out to clear his name.", "Paul King", "Ben Whishaw", 2017),
    ("Soul", "A music teacher searches for his purpose after an accident.", "Pete Docter", "Jamie Foxx", 2020),
]

RATINGS = ["8.8", "9.1", "8.5", "8.7", "8.4", "9.0", "8.3", "8.1", "7.9", "8.0", "8.6", "7.8", "8.2", "8.9", "8.4"]
COMMENTS = ["Great story.", "Loved the acting.", "Beautiful to watch.", "Worth a second viewing.", "", "Tense and clever.", "Heartfelt.",
            "Fast and fun.", "Moving.", "Smart and funny.", "", "Gripping.", "Charming.", "Wholesome.", "Thoughtful."]


class Command(BaseCommand):
    help = "Add sample rows so every table has at least 15 records (development only). Safe to run again."

    @transaction.atomic
    def handle(self, **options):
        if not settings.DEBUG:
            raise CommandError("Sample seeding requires DJANGO_DEBUG=1; never seed a production database.")
        today = timezone.localdate()
        unusable = make_password(None)  # sample accounts cannot sign in; use the DEMO_* accounts for the demo

        staff = []
        for i in range(15):
            obj, _ = Staff.objects.get_or_create(email=f"sample.staff{i + 1:02d}@example.test", defaults={
                "first_name": FIRST[i], "last_name": LAST[i], "password_hash": unusable})
            staff.append(obj)

        members = []
        for i in range(15):
            obj, _ = Member.objects.get_or_create(email=f"sample.member{i + 1:02d}@example.test", defaults={
                "first_name": FIRST[(i + 5) % 15], "last_name": LAST[(i + 3) % 15],
                "password_hash": unusable, "created_by": staff[0]})
            members.append(obj)

        movies = []
        for title, description, director, actor, year in MOVIES:
            obj, _ = Movie.objects.get_or_create(movie_title=title, release_year=year, defaults={
                "description": description, "director": director, "lead_actor": actor,
                "rental_price": Decimal("3.99"), "copies_available": 5})
            movies.append(obj)

        for i in range(15):
            rate_movie(members[i].pk, movies[i].pk, Decimal(RATINGS[i]), COMMENTS[i])

        # Rentals: 8 returned late, 7 still overdue, then 5 on-time rentals.
        plan = []
        for i in range(15):
            if i < 8:
                rent = today - timedelta(days=14 + i)
                due = rent + timedelta(days=7)
                plan.append((i, i, rent, due, due + timedelta(days=1 + i % 4)))
            else:
                rent = today - timedelta(days=10 + i)
                plan.append((i, i, rent, rent + timedelta(days=7), None))
        plan += [
            (0, 5, today - timedelta(days=10), today - timedelta(days=3), today - timedelta(days=5)),
            (1, 6, today - timedelta(days=9), today - timedelta(days=2), today - timedelta(days=4)),
            (2, 7, today - timedelta(days=8), today - timedelta(days=1), today - timedelta(days=3)),
            (3, 8, today - timedelta(days=2), today + timedelta(days=5), None),
            (4, 9, today - timedelta(days=1), today + timedelta(days=6), None),
        ]
        late_rentals = []
        for m, v, rent, due, returned in plan:
            member, movie = members[m], movies[v]
            if Rental.objects.filter(member=member, movie=movie, rent_date=rent).exists():
                continue
            rental = Rental.objects.create(member=member, movie=movie, rent_date=rent, due_date=due,
                                           return_date=returned, rental_charge=movie.rental_price)
            if returned is None:
                movie = Movie.objects.select_for_update().get(pk=movie.pk)
                movie.copies_available -= 1
                movie.save(update_fields=["copies_available"])
            if due < today:
                late_rentals.append((member, rental))

        for index, (member, rental) in enumerate(late_rentals):
            fee = accrue_fee(rental.pk)
            if fee is None:
                continue
            if index < 3:
                pay_fee(member.pk, fee.pk, fee.balance)
            elif index < 5:
                pay_fee(member.pk, fee.pk, (fee.balance / 2).quantize(Decimal("0.01")))

        self.stdout.write(self.style.SUCCESS(
            f"Sample data ready: {Staff.objects.count()} staff, {Member.objects.count()} members, {Movie.objects.count()} movies, "
            f"{Rental.objects.count()} rentals, {Review.objects.count()} reviews, {LateFee.objects.count()} late fees."))
