# CS157A Movie Rental

## Project overview

A digital movie rental system where registered members can browse movies, rent
them for a defined period, and review them. Staff can create member accounts
and view which movies are available or rented. The system tracks rental charges
and calculates fines for overdue rentals.

## Core requirements

- Show each movie's title, description, director, lead actor or actress, and
  release year.
- Let members rent available movies for a defined rental period and price.
- Let members rate movies from 1.0 to 10.0.
- Let staff create member accounts and view current inventory availability.
- Track rental due dates, amounts due, and overdue days; calculate late fines.
- Require an account for rentals and reviews.

## Suggested architecture

- **Java**: application logic, domain objects, JDBC repositories, and web
  request handling.
- **MySQL**: persistent storage for movies, users, rentals, and reviews.
- **HTML**: pages for browsing movies, account workflows, rentals, reviews,
  and staff tools.

The web framework / Java server and build tool have not been selected. Keep
request-handling classes separate from business logic so they can be connected
to the chosen Java web framework later.

### Suggested project layout

```text
src/
  main/
    java/
      movierental/
        model/          Movie, User, Rental, Review
        dao/            JDBC repositories
        service/        Rental, inventory, member, review, and fine logic
        controller/     Web request handlers (framework integration TODO)
        config/         Database connection configuration
    resources/
      schema.sql
    webapp/
      *.html            HTML pages
```

## Proposed MySQL data model

Use InnoDB tables with primary keys, foreign keys, and appropriate constraints.
The SQL type choices below are a starting point.

### `Movies`

- `movie_id` - `INT` primary key, auto-increment
- `movie_title` - `VARCHAR(255)`, required
- `description` - `TEXT`
- `director` - `VARCHAR(255)`
- `lead_actor` - `VARCHAR(255)`
- `release_year` - `YEAR`
- `rental_price` - `DECIMAL(10,2)`, non-negative
- `rent_length_days` - `INT`, positive

### `Users`

- `user_id` - `INT` primary key, auto-increment
- `name` - `VARCHAR(255)`, required
- `email` - `VARCHAR(255)`, required and unique
- `password_hash` - `VARCHAR(255)`, required
- `role` - `VARCHAR(20)`, member or staff
- `created_at` - `DATETIME`

### `Rentals` (the `MoviesRented` relationship)

- `rental_id` - `INT` primary key, auto-increment
- `user_id` - `INT`, foreign key to `Users`
- `movie_id` - `INT`, foreign key to `Movies`
- `rented_at` - `DATETIME`
- `due_at` - `DATETIME`
- `returned_at` - nullable `DATETIME` until returned
- `amount_due` - `DECIMAL(10,2)`, rental charge recorded for this rental

An unreturned rental is current. A movie is available when it has no current
rental. This avoids keeping an availability flag that could disagree with the
rental records. Enforce one active rental per movie in a transaction: lock the
movie row, check for an unreturned rental, then insert the rental before
committing. This avoids relying on a partial unique index.

### `Reviews`

- `review_id` - `INT` primary key, auto-increment
- `user_id` - `INT`, foreign key to `Users`
- `movie_id` - `INT`, foreign key to `Movies`
- `rating` - `DECIMAL(3,1)`, constrained to 1.0 through 10.0
- `review_text` - optional `TEXT`
- `created_at` - `DATETIME`

Store individual reviews; calculate a movie's displayed rating from its
reviews rather than storing a separately maintained rating value.

### Fine calculation

Keep the late rate in application configuration or a separate policy record;
it is not a movie or user attribute. For a returned rental, overdue days are
the number of calendar days after `due_at` and before `returned_at`. For an
active overdue rental, use the current date. The fine is
`overdue_days * late_rate`. The project should decide whether a partial day
counts as a full day before implementing this rule.

## Java classes to implement

### Domain classes

- **`model.Movie`**
  - TODO: Represent movie details, rental price, and rental period.
  - TODO: Validate required details and non-negative price / positive rental
    period.
- **`model.User`**
  - TODO: Represent account identity and role (`member` or `staff`).
  - TODO: Keep password handling limited to stored password hashes.
- **`model.Rental`**
  - TODO: Represent the member, movie, rental date, due date, return date, and
    amount charged.
  - TODO: Determine whether the rental is active or overdue.
- **`model.Review`**
  - TODO: Represent the author, movie, rating, optional text, and creation
    date.
  - TODO: Enforce the 1.0-10.0 rating range.

### JDBC persistence classes

- **`dao.MovieRepository`**
  - TODO: Create, find, and list movies.
  - TODO: Query movies with their current availability.
- **`dao.UserRepository`**
  - TODO: Create and find users; look up accounts by unique email.
- **`dao.RentalRepository`**
  - TODO: Create rentals, find active rentals, record returns, and list rental
    history.
  - TODO: Prevent a movie from having more than one active rental.
- **`dao.ReviewRepository`**
  - TODO: Create and list reviews; calculate a movie's average rating.

### Business logic classes

- **`service.RentalService`**
  - TODO: Rent an available movie to an existing member.
  - TODO: Set the due date and record the rental charge.
  - TODO: Return a movie and calculate any overdue fine.
- **`service.InventoryService`**
  - TODO: List movies and their current available/rented status for staff.
- **`service.MemberService`**
  - TODO: Create member accounts for staff and retrieve member details.
- **`service.ReviewService`**
  - TODO: Submit and retrieve movie reviews for authenticated members.
  - TODO: Return the calculated average rating.
- **`service.FineCalculator`**
  - TODO: Calculate overdue days and fine using the agreed late-rate policy.
  - TODO: Handle active overdue rentals and returned rentals consistently.

### Web layer and pages

- **`controller.MovieController`**
  - TODO: Handle movie-list and movie-detail requests.
- **`controller.RentalController`**
  - TODO: Handle rent and return requests for the signed-in member.
- **`controller.ReviewController`**
  - TODO: Handle review submission and display.
- **`controller.StaffController`**
  - TODO: Handle staff-only inventory and member-creation requests.
- **HTML pages**
  - TODO: Create movie list/detail, sign-in, member rental history, review,
    and staff inventory/member pages.
  - TODO: Connect HTML forms to the chosen Java web request-handling approach.

## Implementation TODOs

1. Select the Java web framework/server and build tool; configure the MySQL
   database and JDBC driver.
2. Create `schema.sql` with the tables, constraints, and indexes above.
3. Implement the Java domain classes and JDBC repositories using
   `PreparedStatement` and try-with-resources.
4. Implement rental, inventory, member, review, and fine-calculation services.
5. Add authentication and role-based authorization for members and staff;
   store only password hashes.
6. Connect the HTML pages to Java request handlers for browsing, renting,
   returning, reviews, and staff inventory/member management.
7. Test rating validation, duplicate active rentals, account permissions,
   availability, rental dates, and fine calculations.