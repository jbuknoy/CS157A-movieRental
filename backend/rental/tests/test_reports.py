from datetime import timedelta
from decimal import Decimal
from unittest import skipUnless

from django.conf import settings
from django.db import connection
from django.test import TestCase

from rental.models import LateFee, Member, Movie, Rental, Review, Staff


@skipUnless(connection.vendor == "mysql", "Reporting SQL uses MySQL session variables")
class ReportTests(TestCase):
    def test_reports_match_current_schema_and_rental_snapshots(self):
        staff = Staff.objects.create(first_name="Pat", email="staff@reports.test", password_hash="!")
        member = Member.objects.create(member_id=1, first_name="Sam", email="member@reports.test", password_hash="!", created_by=staff)
        movie = Movie.objects.create(movie_id=1, movie_title="Reviewed", release_year=2020, rental_price="9.00", rental_days=30, copies_available=2)
        empty_movie = Movie.objects.create(movie_title="Unrented", release_year=2021, rental_price="2.00")
        with connection.cursor() as cursor:
            cursor.execute("SELECT CURDATE()")
            today = cursor.fetchone()[0]
        due = today - timedelta(days=2)
        rental = Rental.objects.create(member=member, movie=movie, rent_date=due-timedelta(days=3), due_date=due, rental_charge="3.99")
        Rental.objects.create(member=member, movie=movie, rent_date=today-timedelta(days=10), due_date=today-timedelta(days=7), return_date=today-timedelta(days=8), rental_charge="3.99")
        Review.objects.create(member=member, movie=movie, rating="8.5", review_text="Worth watching")
        LateFee.objects.create(rental=rental, days_late=2, late_rate="1.00", amount_due="2.00", amount_paid="0.50")

        sql = (settings.BASE_DIR.parent / "database/reports.sql").read_text(encoding="utf-8")
        sql = "\n".join(line for line in sql.splitlines() if not line.lstrip().startswith("--"))
        results = []
        with connection.cursor() as cursor:
            for statement in sql.split(";"):
                if statement.strip():
                    cursor.execute(statement)
                    if cursor.description:
                        columns = [column[0] for column in cursor.description]
                        results.append([dict(zip(columns, row)) for row in cursor.fetchall()])

        catalog, inventory, history, overdue, reviews, total, fees, members, staff_rows = results
        catalog = {row["movie_id"]: row for row in catalog}
        self.assertEqual(catalog[movie.pk]["rental_days"], 30)
        self.assertEqual(catalog[movie.pk]["average_rating"], Decimal("8.5"))
        self.assertEqual(catalog[movie.pk]["reviews"], 1)
        self.assertIsNone(catalog[empty_movie.pk]["average_rating"])
        self.assertEqual(catalog[empty_movie.pk]["reviews"], 0)
        inventory = {row["movie_id"]: row for row in inventory}
        self.assertEqual(inventory[movie.pk]["copies_available"], 2)
        self.assertEqual(inventory[movie.pk]["copies_rented"], 1)
        self.assertEqual(inventory[movie.pk]["next_due_date"], due)
        self.assertEqual(inventory[empty_movie.pk]["copies_rented"], 0)
        self.assertIsNone(inventory[empty_movie.pk]["next_due_date"])
        active = next(row for row in history if row["rental_id"] == rental.pk)
        self.assertEqual(active["rental_charge"], Decimal("3.99"))
        self.assertEqual(active["days_late"], 2)
        self.assertEqual([row["rental_id"] for row in overdue], [rental.pk])
        self.assertEqual(reviews[0]["review_text"], "Worth watching")
        self.assertEqual(total[0]["total_owed"], Decimal("1.50"))
        self.assertEqual(fees[0]["balance"], Decimal("1.50"))
        self.assertEqual(fees[0]["status"], "partial")
        self.assertEqual(members[0]["created_by_id"], staff.pk)
        for rows in (reviews, members, staff_rows):
            self.assertNotIn("password_hash", rows[0])
