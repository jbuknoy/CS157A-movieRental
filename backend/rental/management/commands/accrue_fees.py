from django.core.management.base import BaseCommand
from rental.services import refresh_fees


class Command(BaseCommand):
    help = "Refresh overdue fees without double charging; safe to run daily."

    def handle(self, **options):
        refresh_fees()
        self.stdout.write(self.style.SUCCESS("Late fees updated."))
