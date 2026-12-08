-- Read-only MySQL reporting examples. Set session variables to real IDs as needed.
-- CURDATE uses the SQL session timezone; the application uses America/Los_Angeles.
SET @member_id = 1;
SET @movie_id = 1;

-- Catalog and average rating (change DESC to ASC for ascending order).
SELECT m.movie_id, m.movie_title, m.copies_available, m.rental_price, m.rental_days,
       ROUND(AVG(v.rating), 1) AS average_rating, COUNT(v.review_id) AS reviews
FROM movies m LEFT JOIN reviews v ON v.movie_id = m.movie_id
GROUP BY m.movie_id
ORDER BY average_rating IS NULL, average_rating DESC, m.movie_title;

-- Inventory and earliest due-back date, including overdue copies still out.
SELECT m.movie_id, m.movie_title, m.copies_available, COUNT(r.rental_id) AS copies_rented,
       MIN(r.due_date) AS next_due_date
FROM movies m LEFT JOIN rentals r ON r.movie_id = m.movie_id AND r.return_date IS NULL
GROUP BY m.movie_id;

-- Member rental history, including calculated overdue days.
SELECT r.*, m.movie_title,
       GREATEST(DATEDIFF(COALESCE(r.return_date, CURDATE()), r.due_date), 0) AS days_late
FROM rentals r JOIN movies m ON m.movie_id = r.movie_id
WHERE r.member_id = @member_id ORDER BY r.rent_date DESC;

-- Active overdue rentals.
SELECT r.rental_id, m.movie_title, r.due_date
FROM rentals r JOIN movies m ON m.movie_id = r.movie_id
WHERE r.member_id = @member_id AND r.return_date IS NULL AND r.due_date < CURDATE();

-- Movie reviews (exclude private account information).
SELECT v.review_id, u.first_name, v.rating, v.review_text, v.review_date
FROM reviews v JOIN members u ON u.member_id = v.member_id
WHERE v.movie_id = @movie_id ORDER BY v.review_date DESC;

-- Run manage.py accrue_fees first to refresh assessed balances.
SELECT COALESCE(SUM(f.amount_due - f.amount_paid), 0) AS total_owed
FROM late_fees f JOIN rentals r ON r.rental_id = f.rental_id
WHERE r.member_id = @member_id;

-- Fee status is derived, not stored. Balances reflect the last fee refresh.
SELECT f.fee_id, f.rental_id, m.movie_title, f.days_late, f.late_rate,
       f.amount_due, f.amount_paid, f.amount_due - f.amount_paid AS balance,
       f.paid_date,
       CASE WHEN f.amount_due = f.amount_paid THEN 'paid'
            WHEN f.amount_paid > 0 THEN 'partial' ELSE 'unpaid' END AS status
FROM late_fees f JOIN rentals r ON r.rental_id = f.rental_id
JOIN movies m ON m.movie_id = r.movie_id
WHERE r.member_id = @member_id;

SELECT member_id, first_name, last_name, email, join_date, created_by_id, is_active FROM members;
SELECT staff_id, first_name, last_name, email, role, is_active FROM staff;
