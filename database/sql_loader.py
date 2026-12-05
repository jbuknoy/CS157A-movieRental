"""
Runs the named queries in database/queries/*.sql through Django's
database connection.

Each file in database/queries/ holds every query for one table. A query
starts with a comment line like

    -- name: get_member_by_id

and runs until the next "-- name:" line. Parameters are written as
%(member_id)s in the SQL and passed in as a dict, so the driver always
escapes the values (never build SQL by pasting strings together).

Usage from a Django view:

    from database.sql_loader import fetch_all, fetch_one, execute, insert, run_script

    movies = fetch_all("movies", "get_available_movies")
    member = fetch_one("members", "get_member_by_id", {"member_id": 3})
    new_id = insert("reviews", "create_review",
                    {"member_id": 3, "movie_id": 2, "rating": 8.5})
    changed = execute("members", "update_member", {...})

    # Queries marked SCRIPT have several statements. run_script() runs them
    # inside Django's transaction.atomic() and returns the total rows
    # changed, so 0 means the database refused (out of stock, overpaying...).
    if run_script("rentals", "rent_movie", {"member_id": 3, "movie_id": 2}) == 0:
        ...  # out of stock

Notes:
  * A literal percent sign inside a query must be written as %%.
  * The START TRANSACTION / COMMIT lines in the .sql files show where each
    transaction begins and ends (and let you run the file by hand in MySQL).
    run_script() skips those lines and uses transaction.atomic() instead,
    so it is safe inside your own atomic() blocks and Django's TestCase.
"""

import re
from functools import lru_cache
from pathlib import Path

from django.db import connection, transaction

QUERY_DIR = Path(__file__).resolve().parent / "queries"

NAME_LINE = re.compile(r"^--\s*name:\s*(\w+)\s*$", re.MULTILINE)
STATEMENT_END = re.compile(r";\s*$", re.MULTILINE)
TRANSACTION_LINES = {"START TRANSACTION", "BEGIN", "COMMIT", "ROLLBACK"}


def split_statements(sql):
    """
    Split SQL text into statements at semicolons that end a line.
    Comment-only lines are dropped. Also used by the init_db command.
    """
    statements = []
    for piece in STATEMENT_END.split(sql):
        lines = [line for line in piece.splitlines()
                 if line.strip() and not line.strip().startswith("--")]
        if lines:
            statements.append("\n".join(lines))
    return statements


@lru_cache(maxsize=None)
def load_queries(table):
    """Read queries/<table>.sql once and return {query_name: [statements]}."""
    text = (QUERY_DIR / f"{table}.sql").read_text(encoding="utf-8")
    # split() gives [file_header, name1, body1, name2, body2, ...]
    parts = NAME_LINE.split(text)
    return {name: split_statements(body) for name, body in zip(parts[1::2], parts[2::2])}


def get_statements(table, name):
    queries = load_queries(table)
    if name not in queries:
        raise KeyError(f"No query named '{name}' in queries/{table}.sql")
    return queries[name]


def get_query(table, name):
    """The SQL of a single-statement query."""
    statements = get_statements(table, name)
    if len(statements) != 1:
        raise ValueError(f"'{name}' in {table}.sql is a SCRIPT; use run_script()")
    return statements[0]


def fetch_all(table, name, params=None):
    """Run a SELECT and return a list of dicts (column name -> value)."""
    with connection.cursor() as cursor:
        cursor.execute(get_query(table, name), params or {})
        columns = [col[0] for col in cursor.description]
        return [dict(zip(columns, row)) for row in cursor.fetchall()]


def fetch_one(table, name, params=None):
    """Run a SELECT and return the first row as a dict, or None."""
    rows = fetch_all(table, name, params)
    return rows[0] if rows else None


def execute(table, name, params=None):
    """Run an UPDATE or DELETE and return how many rows changed."""
    with connection.cursor() as cursor:
        cursor.execute(get_query(table, name), params or {})
        return cursor.rowcount


def insert(table, name, params=None):
    """Run an INSERT and return the new row's AUTO_INCREMENT id."""
    with connection.cursor() as cursor:
        cursor.execute(get_query(table, name), params or {})
        return cursor.lastrowid


def run_script(table, name, params=None):
    """
    Run every statement of a SCRIPT query as one transaction and return
    the total rows changed. If any statement fails, everything is rolled
    back and the error is raised.
    """
    statements = [s for s in get_statements(table, name)
                  if s.strip().upper() not in TRANSACTION_LINES]
    total = 0
    with transaction.atomic():
        with connection.cursor() as cursor:
            for statement in statements:
                cursor.execute(statement, params or {})
                total += max(cursor.rowcount, 0)
    return total
