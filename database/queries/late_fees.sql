-- Late fee queries
-- Parameters look like %(member_id)s and are passed in a dict.
-- Rules: due date = rent_date + 7 days, fee = 1.00 per day late
-- Amount still owed on a fee = amount_due - amount_paid
-- Queries marked "SCRIPT" hold several statements wrapped in a
-- transaction


-- name: get_fees_for_member
SELECT f.fee_id, f.rental_id, mv.movie_title, f.days_late,
       f.amount_due, f.amount_paid,
       f.amount_due - f.amount_paid AS balance,
       f.paid_date, f.status
FROM late_fees f
JOIN rentals r  ON r.rental_id = f.rental_id
JOIN movies  mv ON mv.movie_id = r.movie_id
WHERE r.member_id = %(member_id)s
-- Unpaid first: an ENUM sorts in the order its values were declared
ORDER BY f.status, f.fee_id;


-- name: get_amount_owed_by_member
-- Total the member still owes across all fees (0.00 if nothing)
SELECT COALESCE(SUM(f.amount_due - f.amount_paid), 0.00) AS amount_owed
FROM late_fees f
JOIN rentals r ON r.rental_id = f.rental_id
WHERE r.member_id = %(member_id)s;


-- name: get_all_unpaid_fees
-- Staff view: every fee with money still owed
SELECT f.fee_id, f.rental_id, f.days_late, f.amount_due, f.amount_paid,
       f.amount_due - f.amount_paid AS balance,
       m.member_id, m.first_name, m.last_name, m.email,
       mv.movie_title
FROM late_fees f
JOIN rentals r  ON r.rental_id = f.rental_id
JOIN members m  ON m.member_id = r.member_id
JOIN movies  mv ON mv.movie_id = r.movie_id
WHERE f.status = 'unpaid'
ORDER BY balance DESC;


-- name: get_fee_by_id
SELECT fee_id, rental_id, days_late, amount_due, amount_paid,
       amount_due - amount_paid AS balance,
       paid_date, status
FROM late_fees
WHERE fee_id = %(fee_id)s;


-- name: charge_late_fees
-- SCRIPT. Go through every rental and bring late fees up to date.
-- Meant to be run once a day (or before showing fees).
--   Step 1: create a fee for late rentals that don't have one yet.
--   Step 2: raise the fee on rentals that are still out, if they
--           have gotten later since the fee was last updated.
--           Since the amount went up, the fee is unpaid again.
START TRANSACTION;

INSERT INTO late_fees (rental_id, days_late, amount_due)
SELECT r.rental_id,
       DATEDIFF(COALESCE(r.return_date, CURDATE()),
                DATE_ADD(r.rent_date, INTERVAL 7 DAY)),
       DATEDIFF(COALESCE(r.return_date, CURDATE()),
                DATE_ADD(r.rent_date, INTERVAL 7 DAY)) * 1.00
FROM rentals r
LEFT JOIN late_fees f ON f.rental_id = r.rental_id
WHERE f.fee_id IS NULL
  AND COALESCE(r.return_date, CURDATE()) > DATE_ADD(r.rent_date, INTERVAL 7 DAY);

UPDATE late_fees f
JOIN rentals r ON r.rental_id = f.rental_id
SET f.days_late  = DATEDIFF(CURDATE(), DATE_ADD(r.rent_date, INTERVAL 7 DAY)),
    f.amount_due = DATEDIFF(CURDATE(), DATE_ADD(r.rent_date, INTERVAL 7 DAY)) * 1.00,
    f.status     = 'unpaid'
WHERE r.return_date IS NULL
  AND f.days_late < DATEDIFF(CURDATE(), DATE_ADD(r.rent_date, INTERVAL 7 DAY));

COMMIT;


-- name: pay_fee
-- SCRIPT. Member pays some or all of one fee.
-- The WHERE clause makes sure the payment is more than 0 and
-- not more than what is still owed. If it isn't, no row changes
-- and the script returns 0, so the backend can show an error.
-- status is set before amount_paid, so it compares against the
-- old amount_paid plus this payment.
START TRANSACTION;

UPDATE late_fees
SET status      = CASE
                      WHEN amount_paid + %(amount)s >= amount_due THEN 'paid'
                      ELSE 'unpaid'
                  END,
    amount_paid = amount_paid + %(amount)s,
    paid_date   = CURDATE()
WHERE fee_id = %(fee_id)s
  AND status = 'unpaid'
  AND %(amount)s > 0
  AND amount_paid + %(amount)s <= amount_due;

COMMIT;
