# Schema and implementation decisions

The supplied proposal and ER slide are the requirements; the old Java scaffold is superseded by Django, MySQL, React, JavaScript and Tailwind CSS.

Six business tables preserve the ER entities: `members`, `staff`, `movies`, `rentals`, `reviews`, `late_fees`. Django also owns session and migration bookkeeping tables. Members and staff remain separate accounts. Passwords are Django PBKDF2 hashes, never plaintext; authentication uses server-side Django sessions and CSRF protection.

| Relationship | Implementation |
| --- | --- |
| Staff → members | One-to-many `created_by`; null for self-registration |
| Members ↔ movies | Many-to-many through rentals, with repeat rentals allowed |
| Members → reviews ← movies | One-to-many on each side; unique member/movie pair |
| Rentals → late fees | One-to-zero-or-one, enforced by a unique foreign key |

The proposal fills in fields omitted from the slide: `join_date`, `created_by`, staff `role`, `due_date`, `return_date`, `late_rate`, and `amount_paid`. `rental_charge` snapshots the agreed price. `is_active` permits account removal without destroying rental or payment history. `status` is derived from amounts instead of stored redundantly.

Policy: per-movie rental durations (1 to 365 days, default seven), $1 per overdue calendar day in America/Los_Angeles; no fine on the due date. Due dates and prices are captured when renting. The late rate is captured when the first fee accrues. Paid active rentals can accrue additional fees on subsequent days. Returns freeze accrual. `amount_due` is the total assessed charge; the outstanding balance is `amount_due - amount_paid`. Fee payments record money received for this class project; they do not process bank/card payments. Rental charges are displayed and recorded, not charged through a gateway.

The management layer uses Django ORM parameterized SQL and database transactions rather than duplicating CRUD in stored procedures. MySQL row locks serialize member changes, inventory checkout/return, and fee payments. A member may hold one active rental of a given movie; different members may rent separate copies. Repeated returns never add extra copies. Reviews can be updated or removed by their author. Member removal is blocked while rentals or unpaid fees remain, then disables login and retains history.

Migrations are the schema source of truth. `database/schema.sql` is a generated MySQL reference; use `migrate`, not both schema import and migrations, to initialize an application database. Portable SQLite tests exercise behavior; MySQL tests additionally verify real row locking.
