-- Member queries
-- Each query starts with a "-- name:" line. The backend picks a query by that name


-- name: get_all_members
-- Staff view: every member and which staff member created them
SELECT m.member_id, m.first_name, m.last_name, m.email, m.join_date,
       s.first_name AS created_by_first_name,
       s.last_name  AS created_by_last_name
FROM members m
LEFT JOIN staff s ON s.staff_id = m.created_by
ORDER BY m.last_name, m.first_name;


-- name: get_member_by_id
SELECT member_id, first_name, last_name, email, join_date, created_by
FROM members
WHERE member_id = %(member_id)s;


-- name: get_member_login
-- Check login: find the account by email, then the backend
-- compares the typed password against password_hash.
SELECT member_id, first_name, last_name, password_hash
FROM members
WHERE email = %(email)s;


-- name: create_member
-- Staff adds a new member. join_date defaults to today.
INSERT INTO members (first_name, last_name, email, password_hash, created_by)
VALUES (%(first_name)s, %(last_name)s, %(email)s, %(password_hash)s, %(staff_id)s);


-- name: update_member
UPDATE members
SET first_name = %(first_name)s,
    last_name  = %(last_name)s,
    email      = %(email)s
WHERE member_id = %(member_id)s;


-- name: update_member_password
UPDATE members
SET password_hash = %(password_hash)s
WHERE member_id = %(member_id)s;


-- name: delete_member
-- Staff removes a member. Refused (0 rows deleted) while the member
-- still has a movie checked out or an unpaid late fee.
-- Their rentals, reviews and paid fees are deleted with them (CASCADE).
DELETE FROM members
WHERE member_id = %(member_id)s
  AND NOT EXISTS (
      SELECT 1 FROM rentals r
      WHERE r.member_id = members.member_id
        AND r.return_date IS NULL
  )
  AND NOT EXISTS (
      SELECT 1 FROM late_fees f
      JOIN rentals r ON r.rental_id = f.rental_id
      WHERE r.member_id = members.member_id
        AND f.status = 'unpaid'
  );
