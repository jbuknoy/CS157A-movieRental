from concurrent.futures import ThreadPoolExecutor
from datetime import timedelta
from decimal import Decimal
from threading import Barrier

from django.db import close_old_connections
from django.test import TransactionTestCase, skipUnlessDBFeature
from django.utils import timezone

from rental.api import APIError
from rental.models import Member, Movie, Rental
from rental.services import accrue_fee, pay_fee, rent_movie, return_movie


@skipUnlessDBFeature("has_select_for_update")
class ConcurrencyTests(TransactionTestCase):
    def setUp(self):
        self.members = [Member.objects.create(first_name="Test", last_name=str(i), email=f"user{i}@test.com", password_hash="unused") for i in range(2)]
        self.movie = Movie.objects.create(movie_title="Last copy", description="Test", director="Test", lead_actor="Test", release_year=2020, rental_price="3.99", copies_available=1)

    def race(self, jobs):
        barrier = Barrier(len(jobs))

        def worker(job):
            close_old_connections()
            try:
                barrier.wait(timeout=10)
                job()
                return "ok"
            except APIError:
                return "rejected"
            finally:
                close_old_connections()

        with ThreadPoolExecutor(max_workers=len(jobs)) as executor:
            return list(executor.map(worker, jobs))

    def test_last_copy_cannot_be_rented_twice(self):
        results = self.race([lambda: rent_movie(self.members[0].pk, self.movie.pk), lambda: rent_movie(self.members[1].pk, self.movie.pk)])
        self.assertCountEqual(results, ["ok", "rejected"])
        self.assertEqual(Rental.objects.count(), 1)
        self.movie.refresh_from_db()
        self.assertEqual(self.movie.copies_available, 0)

    def test_simultaneous_returns_restore_one_copy(self):
        rental = rent_movie(self.members[0].pk, self.movie.pk)
        self.assertEqual(self.race([lambda: return_movie(self.members[0].pk, rental.pk)] * 2), ["ok", "ok"])
        self.movie.refresh_from_db()
        self.assertEqual(self.movie.copies_available, 1)

    def test_simultaneous_payments_cannot_overpay(self):
        rental = rent_movie(self.members[0].pk, self.movie.pk)
        Rental.objects.filter(pk=rental.pk).update(rent_date=timezone.localdate()-timedelta(days=10), due_date=timezone.localdate()-timedelta(days=3))
        fee = accrue_fee(rental.pk)
        results = self.race([lambda: pay_fee(self.members[0].pk, fee.pk, Decimal("3.00"))] * 2)
        self.assertCountEqual(results, ["ok", "rejected"])
        fee.refresh_from_db()
        self.assertEqual(fee.amount_paid, fee.amount_due)
