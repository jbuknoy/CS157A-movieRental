-- Rental queries
-- Due date = rent_date + 7 days (not stored in the table).
--
-- Queries marked "SCRIPT" hold several statements wrapped in a
-- transaction


-- name: get_all_rentals
-- Staff view: every rental, newest first
SELECT r.rental_id, r.rent_date,
       DATE_ADD(r.rent_date, INTERVAL 7 DAY) AS due_date,
       r.return_date,
       m.member_id, m.first_name, m.last_name,
       mv.movie_id, mv.movie_title
FROM rentals r
JOIN members m  ON m.member_id = r.member_id
JOIN movies  mv ON mv.movie_id = r.movie_id
ORDER BY r.rent_date DESC, r.rental_id DESC;


-- name: get_active_rentals
-- Staff view: everything currently checked out, oldest first
SELECT r.rental_id, r.rent_date,
       DATE_ADD(r.rent_date, INTERVAL 7 DAY) AS due_date,
       m.member_id, m.first_name, m.last_name,
       mv.movie_id, mv.movie_title
FROM rentals r
JOIN members m  ON m.member_id = r.member_id
JOIN movies  mv ON mv.movie_id = r.movie_id
WHERE r.return_date IS NULL
ORDER BY r.rent_date;


-- name: get_rentals_for_member
-- Every rental a member has made, newest first
SELECT r.rental_id, r.rent_date,
       DATE_ADD(r.rent_date, INTERVAL 7 DAY) AS due_date,
       r.return_date,
       mv.movie_id, mv.movie_title, mv.rental_price
FROM rentals r
JOIN movies mv ON mv.movie_id = r.movie_id
WHERE r.member_id = %(member_id)s
ORDER BY r.rent_date DESC, r.rental_id DESC;


-- name: get_late_rentals_for_member
-- Rentals that are still out past the due date, or were returned after it
SELECT r.rental_id, r.rent_date,
       DATE_ADD(r.rent_date, INTERVAL 7 DAY) AS due_date,
       r.return_date,
       DATEDIFF(COALESCE(r.return_date, CURDATE()),
                DATE_ADD(r.rent_date, INTERVAL 7 DAY)) AS days_late,
       mv.movie_title
FROM rentals r
JOIN movies mv ON mv.movie_id = r.movie_id
WHERE r.member_id = %(member_id)s
  AND COALESCE(r.return_date, CURDATE()) > DATE_ADD(r.rent_date, INTERVAL 7 DAY)
ORDER BY r.rent_date;


-- name: get_rental_by_id
SELECT rental_id, member_id, movie_id, rent_date,
       DATE_ADD(rent_date, INTERVAL 7 DAY) AS due_date,
       return_date
FROM rentals
WHERE rental_id = %(rental_id)s;


-- name: rent_movie
-- SCRIPT. Member rents a movie: add the rental and take one copy off the shelf, together or not at all
-- Both statements only run if a copy is available, so the total rows changed is 2 on success and 0 if the movie is out of stock
START TRANSACTION;

INSERT INTO rentals (member_id, movie_id, rent_date)
SELECT %(member_id)s, movie_id, CURDATE()
FROM movies
WHERE movie_id = %(movie_id)s
  AND copies_available > 0;

UPDATE movies
SET copies_available = copies_available - 1
WHERE movie_id = %(movie_id)s
  AND copies_available > 0;

COMMIT;


-- name: return_movie
-- SCRIPT. Member returns a movie: put the copy back on the shelf and record the return date, together or not at all.
-- Total rows changed is 2 on success and 0 if the rental was already returned (or does not exist).
START TRANSACTION;

UPDATE movies mv
JOIN rentals r ON r.movie_id = mv.movie_id
SET mv.copies_available = mv.copies_available + 1
WHERE r.rental_id = %(rental_id)s
  AND r.return_date IS NULL;

UPDATE rentals
SET return_date = CURDATE()
WHERE rental_id = %(rental_id)s
  AND return_date IS NULL;

COMMIT;


-- name: delete_rental
-- Staff only, for fixing mistakes
--Only allowed once the movie is back, so copies_available stays correct.
DELETE FROM rentals
WHERE rental_id = %(rental_id)s
  AND return_date IS NOT NULL;
