from getpass import getpass

from django.contrib.auth.hashers import make_password
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.management.base import BaseCommand, CommandError

from rental.models import Staff


class Command(BaseCommand):
    help = "Create a staff account with an interactively entered password."

    def add_arguments(self, parser):
        parser.add_argument("email")
        parser.add_argument("--first-name", required=True)
        parser.add_argument("--last-name", required=True)

    def handle(self, email, first_name, last_name, **options):
        account = Staff(email=email.strip().lower(), first_name=first_name, last_name=last_name)
        password = getpass("Password: ")
        if password != getpass("Confirm password: "):
            raise CommandError("Passwords do not match.")
        try:
            validate_password(password, account)
            account.password_hash = make_password(password)
            account.full_clean()
        except ValidationError as exc:
            raise CommandError(" ".join(exc.messages)) from exc
        account.save()
        self.stdout.write(self.style.SUCCESS("Staff account created."))
