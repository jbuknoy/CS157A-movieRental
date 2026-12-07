import os
from datetime import timedelta
from decimal import Decimal
from unittest.mock import patch

from django.contrib.auth.hashers import check_password, make_password
from django.core.cache import cache
from django.core.management import call_command
from django.db import IntegrityError, transaction
from django.test import Client, TestCase, override_settings
from django.utils import timezone

from rental.models import LateFee, Member, Movie, Rental, Review, Staff
from rental.services import accrue_fee, rent_movie


class WorkflowTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.password = "Example!Secure123"
        cls.staff = Staff.objects.create(first_name="Pat", last_name="Staff", email="staff@test.com", password_hash=make_password(cls.password))
        cls.member = Member.objects.create(first_name="Sam", last_name="Member", email="member@test.com", password_hash=make_password(cls.password), created_by=cls.staff)
        cls.other = Member.objects.create(first_name="Other", last_name="Member", email="other@test.com", password_hash=make_password(cls.password))
        cls.movie = Movie.objects.create(movie_title="Test Movie", description="A story", director="Director", lead_actor="Actor", release_year=2020, rental_price="3.99", copies_available=1)

    def setUp(self):
        cache.clear()

    def send(self, method, path, data=None, client=None):
        return getattr(client or self.client, method)("/api/" + path, data=data or {}, content_type="application/json")

    def login(self, account=None, role="member", client=None):
        account = account or self.member
        result = self.send("post", "auth/login/", {"email": account.email, "password": self.password, "role": role}, client)
        self.assertEqual(result.status_code, 200, result.content)
        return result

    def overdue(self, days=3):
        rental = rent_movie(self.member.pk, self.movie.pk)
        Rental.objects.filter(pk=rental.pk).update(rent_date=timezone.localdate()-timedelta(days=days+7), due_date=timezone.localdate()-timedelta(days=days))
        rental.refresh_from_db()
        return rental

    def test_registration_hashes_password_and_cannot_create_staff(self):
        result = self.send("post", "auth/register/", {"first_name": "New", "last_name": "User", "email": "NEW@TEST.COM", "password": self.password, "role": "staff", "created_by": self.staff.pk})
        self.assertEqual(result.status_code, 201, result.content)
        account = Member.objects.get(email="new@test.com")
        self.assertTrue(check_password(self.password, account.password_hash))
        self.assertIsNone(account.created_by)
        self.assertEqual(result.json()["user"]["role"], "member")
        self.assertNotIn("password_hash", result.content.decode())

    def test_invalid_registration_duplicate_email_and_password(self):
        data = {"first_name": "New", "last_name": "User", "email": self.member.email.upper(), "password": self.password}
        self.assertEqual(self.send("post", "auth/register/", data).status_code, 400)
        data.update(email="fresh@test.com", password="password")
        self.assertEqual(self.send("post", "auth/register/", data).status_code, 400)

    def test_login_logout_and_role_permissions(self):
        self.assertEqual(self.send("get", "rentals/").status_code, 401)
        self.login()
        for path in ["staff/members/", "staff/accounts/", "staff/rentals/"]:
            self.assertEqual(self.send("get", path).status_code, 403)
        self.assertEqual(self.send("post", "movies/", {}).status_code, 403)
        self.send("post", "auth/logout/")
        self.assertIsNone(self.send("get", "auth/session/").json()["user"])
        self.login(self.staff, "staff")
        self.assertEqual(self.send("post", "rentals/", {"movie_id": self.movie.pk}).status_code, 403)

    def test_login_throttle_and_inactive_account(self):
        data = {"email": self.member.email, "password": "bad", "role": "member"}
        for _ in range(10):
            self.assertEqual(self.send("post", "auth/login/", data).status_code, 401)
        self.assertEqual(self.send("post", "auth/login/", data).status_code, 429)
        cache.clear()
        self.member.is_active = False
        self.member.save()
        data["password"] = self.password
        self.assertEqual(self.send("post", "auth/login/", data).status_code, 401)

    def test_csrf_on_login_and_authenticated_mutations(self):
        client = Client(enforce_csrf_checks=True)
        data = {"email": self.member.email, "password": self.password, "role": "member"}
        self.assertEqual(self.send("post", "auth/login/", data, client).status_code, 403)
        token = client.get("/api/auth/session/").json()["csrfToken"]
        result = client.post("/api/auth/login/", data=data, content_type="application/json", HTTP_X_CSRFTOKEN=token)
        self.assertEqual(result.status_code, 200)
        self.assertEqual(self.send("post", "rentals/", {"movie_id": self.movie.pk}, client).status_code, 403)
        result = client.post("/api/rentals/", data={"movie_id": self.movie.pk}, content_type="application/json", HTTP_X_CSRFTOKEN=result.json()["csrfToken"])
        self.assertEqual(result.status_code, 201)

    def test_rent_return_inventory_and_price_snapshot(self):
        self.login()
        result = self.send("post", "rentals/", {"movie_id": self.movie.pk})
        self.assertEqual(result.status_code, 201, result.content)
        rental = Rental.objects.get()
        self.assertEqual((rental.due_date-rental.rent_date).days, 7)
        self.assertEqual(rental.rental_charge, Decimal("3.99"))
        self.assertEqual(self.send("post", "rentals/", {"movie_id": self.movie.pk}).status_code, 409)
        for _ in range(2):
            self.assertEqual(self.send("post", f"rentals/{rental.pk}/return/").status_code, 200)
        self.movie.refresh_from_db()
        self.assertEqual(self.movie.copies_available, 1)
        self.assertEqual(LateFee.objects.count(), 0)

    def test_inventory_exhaustion_and_duplicate_rental_with_extra_copies(self):
        rent_movie(self.member.pk, self.movie.pk)
        self.login(self.other)
        self.assertEqual(self.send("post", "rentals/", {"movie_id": self.movie.pk}).status_code, 409)
        Movie.objects.filter(pk=self.movie.pk).update(copies_available=2)
        self.login()
        self.assertEqual(self.send("post", "rentals/", {"movie_id": self.movie.pk}).status_code, 409)
        self.assertEqual(Rental.objects.count(), 1)

    def test_ownership_of_rentals_fees_and_reviews(self):
        rental = self.overdue()
        fee = accrue_fee(rental.pk)
        Review.objects.create(member=self.member, movie=self.movie, rating="8")
        self.login(self.other)
        self.assertEqual(self.send("get", "rentals/").json(), [])
        self.assertEqual(self.send("get", "fees/").json()["fees"], [])
        self.assertEqual(self.send("post", f"rentals/{rental.pk}/return/").status_code, 404)
        self.assertEqual(self.send("post", f"fees/{fee.pk}/pay/", {"amount": "1"}).status_code, 404)
        self.send("delete", f"movies/{self.movie.pk}/reviews/")
        self.assertEqual(Review.objects.count(), 1)

    def test_fee_accrual_partial_payment_overpayment_and_return_freezes(self):
        rental = self.overdue()
        self.login()
        fee = self.send("get", "fees/").json()["fees"][0]
        self.assertEqual(fee["balance"], "3.00")
        path = f"fees/{fee['fee_id']}/pay/"
        for amount in ["0", "-1", "4", "NaN", "Infinity", "0.001", "invalid"]:
            self.assertEqual(self.send("post", path, {"amount": amount}).status_code, 400)
        result = self.send("post", path, {"amount": "1.25"})
        self.assertEqual(result.json()["status"], "partial")
        self.assertEqual(result.json()["balance"], "1.75")
        self.assertEqual(self.send("get", "fees/").json()["total_owed"], "1.75")
        self.send("post", path, {"amount": "1.75"})
        self.assertEqual(self.send("post", path, {"amount": "0.01"}).status_code, 400)
        self.send("post", f"rentals/{rental.pk}/return/")
        with patch("rental.services.timezone.localdate", return_value=timezone.localdate()+timedelta(days=4)):
            fee = accrue_fee(rental.pk)
        self.assertEqual(fee.amount_due, Decimal("3"))
        self.assertEqual(fee.status, "paid")
        self.assertEqual(LateFee.objects.count(), 1)

    def test_due_date_boundary_and_paid_active_rental_accrues_again(self):
        rental = self.overdue(days=0)
        self.assertIsNone(accrue_fee(rental.pk))
        tomorrow = timezone.localdate()+timedelta(days=1)
        with patch("rental.services.timezone.localdate", return_value=tomorrow):
            fee = accrue_fee(rental.pk)
            self.assertEqual(fee.amount_due, Decimal("1"))
            fee.amount_paid = fee.amount_due
            fee.paid_date = tomorrow
            fee.save()
        with patch("rental.services.timezone.localdate", return_value=tomorrow+timedelta(days=1)):
            fee = accrue_fee(rental.pk)
        self.assertEqual(fee.balance, Decimal("1"))
        self.assertIsNone(fee.paid_date)

    def test_rating_validation_upsert_delete_and_average(self):
        self.login()
        path = f"movies/{self.movie.pk}/reviews/"
        for rating in ["0.9", "10.1", "8.25", "NaN", "Infinity"]:
            self.assertEqual(self.send("put", path, {"rating": rating}).status_code, 400)
        for rating in ["1.0", "10.0"]:
            self.assertEqual(self.send("put", path, {"rating": rating}).status_code, 200)
        self.assertEqual(Review.objects.count(), 1)
        Review.objects.create(member=self.other, movie=self.movie, rating="8.0")
        self.assertEqual(self.send("get", "movies/").json()[0]["average_rating"], 9.0)
        self.send("delete", path)
        self.assertEqual(Review.objects.count(), 1)

    def test_staff_member_lifecycle_and_password_change_invalidates_session(self):
        member_client = Client()
        self.login(client=member_client)
        self.login(self.staff, "staff")
        data = {"first_name": "New", "last_name": "Account", "email": "new@test.com", "password": self.password}
        result = self.send("post", "staff/members/", data)
        self.assertEqual(result.status_code, 201, result.content)
        self.assertEqual(Member.objects.get(pk=result.json()["id"]).created_by, self.staff)
        data.update(email=self.member.email, password="Changed!Password123")
        self.assertEqual(self.send("put", f"staff/members/{self.member.pk}/", data).status_code, 200)
        self.assertEqual(self.send("get", "rentals/", client=member_client).status_code, 401)
        self.assertEqual(self.send("delete", f"staff/members/{self.member.pk}/").status_code, 200)
        self.member.refresh_from_db()
        self.assertFalse(self.member.is_active)

    def test_member_removal_blocks_active_rentals_and_outstanding_fees(self):
        rental = self.overdue()
        self.login(self.staff, "staff")
        path = f"staff/members/{self.member.pk}/"
        self.assertEqual(self.send("delete", path).status_code, 409)
        Rental.objects.filter(pk=rental.pk).update(return_date=timezone.localdate())
        self.assertEqual(self.send("delete", path).status_code, 409)

    def test_staff_movie_crud_and_protected_history(self):
        self.login(self.staff, "staff")
        data = {"movie_title": "New Movie", "description": "Description", "director": "Director", "lead_actor": "Actor", "release_year": 2025, "rental_price": "4.99", "copies_available": 2}
        result = self.send("post", "movies/", data)
        self.assertEqual(result.status_code, 201, result.content)
        path = f"movies/{result.json()['movie_id']}/"
        data["copies_available"] = -1
        self.assertEqual(self.send("put", path, data).status_code, 400)
        data["copies_available"] = 4
        self.assertEqual(self.send("put", path, data).status_code, 200)
        self.assertEqual(self.send("delete", path).status_code, 200)
        rent_movie(self.member.pk, self.movie.pk)
        self.assertEqual(self.send("delete", f"movies/{self.movie.pk}/").status_code, 409)

    def test_database_constraints(self):
        Review.objects.create(member=self.member, movie=self.movie, rating="7")
        with self.assertRaises(IntegrityError), transaction.atomic():
            Review.objects.create(member=self.member, movie=self.movie, rating="8")
        with self.assertRaises(IntegrityError), transaction.atomic():
            Review.objects.create(member=self.other, movie=self.movie, rating="11")
        rental = self.overdue()
        fee = accrue_fee(rental.pk)
        with self.assertRaises(IntegrityError), transaction.atomic():
            LateFee.objects.filter(pk=fee.pk).update(amount_paid=100)

    def test_malformed_requests_and_method_restrictions(self):
        self.assertEqual(self.client.post("/api/auth/login/", data="[", content_type="application/json").status_code, 400)
        self.assertEqual(self.client.post("/api/auth/login/", data="[]", content_type="application/json").status_code, 400)
        self.assertEqual(self.client.post("/api/auth/login/", data={}).status_code, 415)
        self.assertEqual(self.send("get", "auth/logout/").status_code, 405)
        self.assertEqual(self.send("get", "movies/99999/").status_code, 404)

    def test_catalog_search_availability_and_rating_sorts(self):
        unrated = Movie.objects.create(movie_title="Unrated", description="Test", director="Test", lead_actor="Test", release_year=2020, rental_price="1", copies_available=0)
        Review.objects.create(member=self.member, movie=self.movie, rating="7")
        for order in ["rating-asc", "rating-desc"]:
            self.assertEqual(self.send("get", f"movies/?sort={order}").json()[-1]["movie_id"], unrated.pk)
        self.assertEqual(len(self.send("get", "movies/?available=true").json()), 1)
        self.assertEqual(len(self.send("get", "movies/?search=director").json()), 1)
        self.assertEqual(self.send("get", "movies/?search=' OR 1=1 --").json(), [])

    @override_settings(DEBUG=True)
    @patch.dict(os.environ, {
        "DEMO_STAFF_EMAIL": "seed-staff@test.com", "DEMO_STAFF_PASSWORD": "fixture-staff-password",
        "DEMO_MEMBER_EMAIL": "seed-member@test.com", "DEMO_MEMBER_PASSWORD": "fixture-member-password",
    })
    def test_demo_seed_is_repeatable_and_preserves_passwords_and_inventory(self):
        from io import StringIO
        call_command("seed_demo", stdout=StringIO())
        demo = Member.objects.get(email="seed-member@test.com")
        demo.password_hash = make_password("Changed!Password123")
        demo.save()
        before = list(Movie.objects.values_list("pk", "copies_available"))
        counts = (Member.objects.count(), Rental.objects.count(), Review.objects.count(), LateFee.objects.count())
        call_command("seed_demo", stdout=StringIO())
        demo.refresh_from_db()
        self.assertTrue(check_password("Changed!Password123", demo.password_hash))
        self.assertEqual(before, list(Movie.objects.values_list("pk", "copies_available")))
        self.assertEqual(counts, (Member.objects.count(), Rental.objects.count(), Review.objects.count(), LateFee.objects.count()))

    def test_custom_duration_snapshots_due_date(self):
        self.movie.rental_days = 3
        self.movie.save()
        rental = rent_movie(self.member.pk, self.movie.pk)
        self.assertEqual((rental.due_date - rental.rent_date).days, 3)
        self.movie.rental_days = 14
        self.movie.save()
        rental.refresh_from_db()
        self.assertEqual((rental.due_date - rental.rent_date).days, 3)
        self.assertEqual(self.send("get", "movies/").json()[0]["rental_days"], 14)

    def test_optional_comment_persists_updates_and_validates_length(self):
        self.login()
        path = f"movies/{self.movie.pk}/reviews/"
        response = self.send("put", path, {"rating": "8.5", "review_text": "A thoughtful story."})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()[0]["review_text"], "A thoughtful story.")
        self.assertEqual(self.send("put", path, {"rating": "8", "review_text": "x" * 2001}).status_code, 400)
        self.send("put", path, {"rating": "9", "review_text": ""})
        self.assertEqual(Review.objects.get().review_text, "")
        self.assertEqual(Review.objects.count(), 1)
