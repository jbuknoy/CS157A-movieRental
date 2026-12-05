"""
python manage.py init_db            -> rebuild the database and load test rows
python manage.py init_db --no-seed  -> rebuild the database with empty tables

WARNING: schema.sql starts with DROP DATABASE, so this erases all data.

It connects with the USER / PASSWORD / HOST / PORT from
settings.DATABASES["default"] but without a database name, because the
database may not exist yet. schema.sql creates it as movie_rental, so
NAME in settings should be "movie_rental".
"""

from pathlib import Path

import MySQLdb
from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import connections

from database.sql_loader import split_statements

DATABASE_DIR = Path(__file__).resolve().parents[2]


class Command(BaseCommand):
    help = "Drop and recreate the movie_rental database from schema.sql, then load seed.sql."

    def add_arguments(self, parser):
        parser.add_argument("--no-seed", action="store_true",
                            help="Create the tables but skip the test rows.")

    def handle(self, *args, **options):
        db = settings.DATABASES["default"]
        if db.get("NAME") != "movie_rental":
            self.stderr.write(self.style.WARNING(
                f"settings NAME is '{db.get('NAME')}', but schema.sql creates 'movie_rental'."))

        files = ["schema.sql"] if options["no_seed"] else ["schema.sql", "seed.sql"]

        # Django's own connection points at the database we are about to drop.
        connections.close_all()

        try:
            conn = MySQLdb.connect(
                host=db.get("HOST") or "localhost",
                port=int(db.get("PORT") or 3306),
                user=db["USER"],
                password=db["PASSWORD"],
                charset="utf8mb4",
            )
        except MySQLdb.Error as e:
            raise CommandError(f"Could not connect to MySQL: {e}")

        try:
            cursor = conn.cursor()
            for filename in files:
                sql = (DATABASE_DIR / filename).read_text(encoding="utf-8")
                for statement in split_statements(sql):
                    cursor.execute(statement)
                conn.commit()
                self.stdout.write(f"Ran {filename}")
        except MySQLdb.Error as e:
            conn.rollback()
            raise CommandError(f"Failed while running {filename}: {e}")
        finally:
            conn.close()

        self.stdout.write(self.style.SUCCESS("movie_rental database is ready."))
