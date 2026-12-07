-- Sample queries for movie_rental_sql (run schema.sql and sample_data.sql first).
-- Every section can be run on its own, in order, and leaves the data as it was.

USE movie_rental_sql;

-- ---------------------------------------------------------------
-- SELECT: view existing data
-- ---------------------------------------------------------------
SELECT movie_id, movie_title, rental_price, rental_days, copies_available
FROM movies
ORDER BY movie_title;

-- SELECT with a join and an aggregate: average rating per movie, best first.
SELECT m.movie_id, m.movie_title, ROUND(AVG(v.rating), 1) AS average_rating, COUNT(v.review_id) AS reviews
FROM movies m
LEFT JOIN reviews v ON v.movie_id = m.movie_id
GROUP BY m.movie_id, m.movie_title
ORDER BY average_rating DESC, m.movie_title;

-- ---------------------------------------------------------------
-- INSERT: add a record
-- ---------------------------------------------------------------
INSERT INTO movies (movie_title, description, director, lead_actor, release_year, rental_price, rental_days, copies_available)
VALUES ('Demo Movie', 'Added during the demo', 'Demo Director', 'Demo Actor', 2024, 3.99, 7, 2);

SELECT movie_id, movie_title, rental_price, copies_available FROM movies WHERE movie_title = 'Demo Movie';

-- ---------------------------------------------------------------
-- UPDATE: change a record
-- ---------------------------------------------------------------
UPDATE movies SET rental_price = 4.99 WHERE movie_title = 'Demo Movie';

SELECT movie_id, movie_title, rental_price FROM movies WHERE movie_title = 'Demo Movie';

-- ---------------------------------------------------------------
-- DELETE: remove a record (a movie with rental history cannot be deleted
-- because rentals.movie_id is a foreign key)
-- ---------------------------------------------------------------
DELETE FROM movies WHERE movie_title = 'Demo Movie';

SELECT movie_id, movie_title FROM movies WHERE movie_title = 'Demo Movie';   -- returns no rows

-- ---------------------------------------------------------------
-- Rent and return a movie as one transaction (INSERT and UPDATE together)
-- ---------------------------------------------------------------
START TRANSACTION;

-- Lock the movie row so two members cannot take the last copy at the same time.
SELECT copies_available FROM movies WHERE movie_id = 1 FOR UPDATE;

INSERT INTO rentals (member_id, movie_id, rent_date, due_date, rental_charge)
SELECT 1, movie_id, CURDATE(), DATE_ADD(CURDATE(), INTERVAL rental_days DAY), rental_price
FROM movies
WHERE movie_id = 1 AND copies_available > 0;
SET @new_rental = LAST_INSERT_ID();

UPDATE movies SET copies_available = copies_available - 1 WHERE movie_id = 1 AND copies_available > 0;
COMMIT;

SELECT r.rental_id, m.movie_title, r.rent_date, r.due_date, r.return_date, m.copies_available
FROM rentals r JOIN movies m ON m.movie_id = r.movie_id
WHERE r.rental_id = @new_rental;

-- Return it: set the return date and put the copy back.
START TRANSACTION;
UPDATE rentals SET return_date = CURDATE() WHERE rental_id = @new_rental AND return_date IS NULL;
UPDATE movies SET copies_available = copies_available + 1 WHERE movie_id = 1;
COMMIT;

-- ---------------------------------------------------------------
-- Custom query 1: overdue rentals that have not been returned, with the
-- member, the days late, and the fee assessed so far.
-- ---------------------------------------------------------------
SELECT m.first_name, m.last_name, mv.movie_title, r.due_date,
       DATEDIFF(CURDATE(), r.due_date) AS days_late_today,
       f.amount_due, f.amount_paid, f.amount_due - f.amount_paid AS balance
FROM rentals r
JOIN members m  ON m.member_id = r.member_id
JOIN movies mv  ON mv.movie_id = r.movie_id
LEFT JOIN late_fees f ON f.rental_id = r.rental_id
WHERE r.return_date IS NULL AND r.due_date < CURDATE()
ORDER BY days_late_today DESC;

-- ---------------------------------------------------------------
-- Custom query 2: members who still owe money, largest balance first.
-- ---------------------------------------------------------------
SELECT m.member_id, m.first_name, m.last_name, SUM(f.amount_due - f.amount_paid) AS total_owed
FROM members m
JOIN rentals r    ON r.member_id = m.member_id
JOIN late_fees f  ON f.rental_id = r.rental_id
GROUP BY m.member_id, m.first_name, m.last_name
HAVING total_owed > 0
ORDER BY total_owed DESC;

-- ---------------------------------------------------------------
-- Custom query 3: movies that have never been rented.
-- ---------------------------------------------------------------
SELECT mv.movie_id, mv.movie_title
FROM movies mv
LEFT JOIN rentals r ON r.movie_id = mv.movie_id
WHERE r.rental_id IS NULL;

-- ---------------------------------------------------------------
-- Pay part of a late fee. The WHERE clause refuses an overpayment, as the
-- fee_payment_bounds check would. Fee 6 starts unpaid, so each run adds $1.00
-- until the balance reaches zero.
-- ---------------------------------------------------------------
UPDATE late_fees
SET amount_paid = amount_paid + 1.00,
    paid_date = CASE WHEN amount_paid + 1.00 = amount_due THEN CURDATE() ELSE NULL END
WHERE fee_id = 6 AND amount_paid + 1.00 <= amount_due;

SELECT fee_id, rental_id, days_late, amount_due, amount_paid, amount_due - amount_paid AS balance
FROM late_fees WHERE fee_id = 6;

-- ---------------------------------------------------------------
-- Constraint checks: each statement below is rejected by MySQL.
-- (Run one at a time; they are commented out so the file runs cleanly.)
-- ---------------------------------------------------------------
-- INSERT INTO reviews (member_id, movie_id, rating) VALUES (1, 1, 5.0);      -- duplicate review for the same member and movie
-- INSERT INTO reviews (member_id, movie_id, rating) VALUES (2, 3, 11.0);     -- rating above 10
-- INSERT INTO members (first_name, last_name, email, password_hash) VALUES ('A', 'B', 'sample.member01@example.test', '!');   -- duplicate email
-- DELETE FROM movies WHERE movie_id = 1;                                      -- movie has rental history
