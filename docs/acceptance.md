# Acceptance and progress mapping

| Milestone from proposal/reports | Delivered implementation |
| --- | --- |
| Report 1: six entities, ER cardinalities, three layers | Models + constraints + migration; React UI → JSON views → transactional services/ORM → MySQL |
| Report 2: initialization and test rows | Compose MySQL, init_db, seed_demo, generated schema.sql |
| Report 2: CRUD and richer queries | Catalog/member endpoints, rentals/returns, reviews, fees; SQL reporting examples |
| Report 3: login and endpoint security | Session login, member/staff authorization, CSRF, hashed passwords, password validation, failed-login throttle |
| Report 3: connect movie component | Existing card/list/detail layout loads live catalog; search and both rating sorts |
| Report 3: rental and payment transactions | Row-locked inventory, idempotent returns, fee accrual, partial payment, overpayment rejection |
| Report 3: staff functionality | Create/edit/remove members, inventory management, rental history, staff directory |
| Report 3: test scripts and UAT accounts | Django tests, real MySQL race tests, Playwright browser workflow, demo member/staff accounts |

## Run the demo

1. Follow the README setup. Sign in as the demo member; the catalog shows six movies and live ratings.
2. Search by director/actor, sort lowest/highest rating, and filter available copies.
3. Open a movie, rent it, and check the due date and price in My rentals. Repeating the same active rental must fail.
4. Save a rating, update it, and remove it. There is at most one review per member/movie.
5. Return a rental; availability increases exactly once. Use the seeded overdue rental to view fees.
6. Pay part of a fee, inspect the reduced balance, then pay the remainder. Zero, negative and excessive amounts must fail.
7. Sign out, choose Staff, and sign in. Inspect rentals, add/edit a member, and remove a settled member. Active rentals or unpaid fees block removal.
8. Add/edit a movie and inspect its available copies. A movie with rental history cannot be deleted.
9. Reload the page to confirm session persistence; sign out to clear access.

The browser test creates a unique member, backdates only that member's newly created rental to test fees, settles it and deactivates the member. These UAT records remain in the local demo DB as history. It never resets existing demo records. Run it against a development database with demo movies and the seeded staff account.

Portable tests run with SQLite; three concurrency tests skip there because SQLite does not support row locking. Run the standard suite against MySQL to validate all tests. Browser screenshots and failure traces live in ignored `frontend/test-results/`.

Slides/video creation listed as a later report deliverable is separate from implementing this application; this acceptance script provides a demonstration sequence.
