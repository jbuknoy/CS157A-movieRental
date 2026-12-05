-- Staff queries


-- name: get_all_staff
-- Staff list for the staff dashboard (no password hashes)
SELECT staff_id, first_name, last_name, email, role
FROM staff
ORDER BY last_name, first_name;


-- name: get_staff_by_id
SELECT staff_id, first_name, last_name, email, role
FROM staff
WHERE staff_id = %(staff_id)s;


-- name: get_staff_login
-- Check login: find the account by email, then the backend
-- compares the typed password against password_hash
SELECT staff_id, first_name, last_name, role, password_hash
FROM staff
WHERE email = %(email)s;


-- name: create_staff
INSERT INTO staff (first_name, last_name, email, password_hash, role)
VALUES (%(first_name)s, %(last_name)s, %(email)s, %(password_hash)s, %(role)s);


-- name: update_staff
UPDATE staff
SET first_name = %(first_name)s,
    last_name  = %(last_name)s,
    email      = %(email)s,
    role       = %(role)s
WHERE staff_id = %(staff_id)s;


-- name: update_staff_password
UPDATE staff
SET password_hash = %(password_hash)s
WHERE staff_id = %(staff_id)s;


-- name: delete_staff
-- Members this staff member created keep their accounts
-- (created_by becomes NULL)
DELETE FROM staff
WHERE staff_id = %(staff_id)s;
