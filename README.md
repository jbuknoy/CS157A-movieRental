# CS157A Movie Rental System

A working movie rental application using **Django, MySQL, React, JavaScript and Tailwind CSS**. The existing frontend layout is retained and connected to a new backend implementing the six entities in the proposal and ER diagram.

Members can register, sign in, browse/search/sort movies, rent and return copies, manage one rating per movie, see rental history and pay late fees. Staff can manage members and movie inventory and inspect rentals and staff accounts. Authorization is enforced by Django; changing frontend state cannot grant staff permissions.

## Start locally (Windows PowerShell)

Requires Python 3.10+, Node 20.19+ or 22.12+, and Docker Desktop running Linux containers. Run from the repository root:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
.\.venv\Scripts\python.exe scripts/init_db.py
npm --prefix ./frontend ci
```

`init_db.py` copies `.env.example` to `.env` only if absent, starts MySQL 8.4, applies migrations and optionally seeds demo data. Existing records and passwords are preserved. MySQL uses a persistent Docker volume and binds only to localhost. If port 3306 is occupied, change `MYSQL_PORT` in `.env` before starting the container.

Start Django in one terminal:

```powershell
.\.venv\Scripts\python.exe backend/manage.py runserver 127.0.0.1:8000
```

Start React in another:

```powershell
cd frontend
npm run dev
```

Open **http://127.0.0.1:5173**. Vite proxies `/api/` to Django, allowing same-origin session cookies and CSRF protection. Use the displayed Vite URL if it selects another port.

For demo data, set the four `DEMO_*` values in your ignored `.env` using the names in `.env.example`. Generate separate passwords of at least 16 characters or get shared development credentials from the contributors' private password vault. Run `.\.venv\Scripts\python.exe backend/manage.py seed_demo` with `DJANGO_DEBUG=1`. The browser workflow test uses the same private staff credentials.

For accounts seeded with the old public passwords, set the existing account emails and new passwords in `.env`, then run `seed_demo --rotate-passwords` to replace both passwords while preserving the demo records.

For macOS/Linux, use `.venv/bin/python` in place of the Windows executable. Building mysqlclient on Linux may require `pkg-config`, `python3-dev`, `default-libmysqlclient-dev` and a compiler. With an existing MySQL 8.0.16+ server, create a UTF-8 database and an app user, configure `.env`, then run `scripts/init_db.py --no-docker`. MySQL 8.4 is the tested target.

## Test

Fast backend checks without MySQL:

```powershell
.\.venv\Scripts\python.exe backend/manage.py test rental.tests --settings=config.test_settings
```

Full MySQL suite, including simultaneous checkout, return and payment tests:

```powershell
.\.venv\Scripts\python.exe scripts/prepare_mysql_tests.py
.\.venv\Scripts\python.exe backend/manage.py test rental.tests
```

The preparation script grants the local app user access only to `test_<MYSQL_DATABASE>`. Django creates and removes that separate test database. It leaves the application database intact. On an externally managed MySQL server, arrange the equivalent test-database grant with its administrator instead of running the Docker helper.

Frontend checks and the full browser workflow (requires the seeded local MySQL application):

```powershell
cd frontend
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Playwright starts Django and Vite automatically unless they are already running. It exercises signup, session persistence, rentals, returns, ratings, partial/full payments, staff member changes and mobile layout. It leaves its settled, deactivated UAT member in the demo database. GitHub Actions runs backend, MySQL, frontend and browser checks on pushes and pull requests.

## Layout and database

```text
backend/config/           Django settings and URL configuration
backend/rental/models.py  Six business tables and database constraints
backend/rental/views.py   JSON endpoints and permission checks
backend/rental/services.py Transactional rental, member and fee rules
backend/rental/tests/     Endpoint, security and MySQL concurrency tests
frontend/src/             Existing React layout plus connected workflows
frontend/tests/           Sorting and browser acceptance tests
database/                 Generated MySQL schema and reporting queries
scripts/                  Database initialization and test preparation
docs/                     Schema decisions, API and acceptance checklist
```

Django migrations are the schema source of truth. `database/schema.sql` is the corresponding MySQL DDL for inspection; do not import it and then run the initial migration on the same database. The ORM supplies parameterized CRUD queries so the project does not maintain duplicate stored procedures for each table. `database/reports.sql` contains joins, aggregate ratings, inventory, overdue-rental and balance queries for class demonstrations.

Use `scripts/init_db.py` for setup and `backend/manage.py seed_demo` for demo records. The obsolete `database` Django app, SQL loader, seed file and per-table CRUD scripts have been removed because they target a different schema. Application writes go through `backend/rental/services.py` to enforce permissions, validation and transactional rules together with the API layer. Reporting SQL is read-only and is checked against MySQL by the backend test suite.

There are six domain tables plus Django's migration/session bookkeeping. Staff/member passwords are independently hashed, and sessions record the authenticated account type. The schema uses unique reviews and one-to-one fees, foreign keys, decimal money and check constraints. See [schema decisions](docs/design.md), [API reference](docs/api.md), and [report mapping/UAT](docs/acceptance.md).

## Rental and payment policy

- Rental duration is configured per movie (1 to 365 days, default seven). The due date and rental price are captured at checkout.
- Late fees accrue at $1 per overdue calendar day in America/Los_Angeles, stopping at return. No fee applies on the due date.
- `amount_due` is the total assessed fee; outstanding balance is `amount_due - amount_paid`. Partial payments are supported; overpayments are rejected under a database lock.
- Payments record receipt for this course project. There is no card/bank gateway. Rental prices are recorded as charges without processing real money.
- Removing a member disables login and preserves history. Active rentals and outstanding fees must be settled first.

Fees refresh when members view/pay them or return a rental. For a periodic batch refresh:

```powershell
.\.venv\Scripts\python.exe backend/manage.py accrue_fees
```

Create a non-demo staff account with an interactive password prompt:

```powershell
.\.venv\Scripts\python.exe backend/manage.py create_staff person@example.com --first-name Pat --last-name Smith
```

## Configuration and operation

`.env.example` documents the connection settings. `.env`, dependencies, build output and browser artifacts are ignored. Stop the project database with `docker compose stop`; restart with `docker compose up -d --wait`. The named volume preserves data.

This setup runs locally. For deployment, provide a private `DJANGO_SECRET_KEY`, database credentials and allowed hosts, set `DJANGO_DEBUG=0`, serve the built frontend and `/api` under one HTTPS origin, and run `config.wsgi:application` through a WSGI server. Secure cookies are enabled outside debug mode. The login throttle uses a process-local cache; use a shared cache or edge rate limiting when running multiple workers. Do not seed the public demo accounts into a deployment.

The MySQL configuration follows [Django's database documentation](https://docs.djangoproject.com/en/5.2/ref/databases/), using strict mode, UTF-8 and transactional row locks.
