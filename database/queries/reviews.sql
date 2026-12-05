-- Review queries
-- Parameters look like %(movie_id)s and are passed in a dict.


-- name: get_reviews_for_movie
-- Shows the reviewer's first name and last initial only
SELECT r.review_id, r.rating, r.review_date,
       m.first_name, LEFT(m.last_name, 1) AS last_initial
FROM reviews r
JOIN members m ON m.member_id = r.member_id
WHERE r.movie_id = %(movie_id)s
ORDER BY r.review_date DESC;


-- name: get_average_rating
SELECT ROUND(AVG(rating), 1) AS avg_rating,
       COUNT(*)              AS review_count
FROM reviews
WHERE movie_id = %(movie_id)s;


-- name: get_reviews_by_member
SELECT r.review_id, r.movie_id, mv.movie_title, r.rating, r.review_date
FROM reviews r
JOIN movies mv ON mv.movie_id = r.movie_id
WHERE r.member_id = %(member_id)s
ORDER BY r.review_date DESC;


-- name: get_member_review_for_movie
-- Has this member already reviewed this movie?
SELECT review_id, rating, review_date
FROM reviews
WHERE member_id = %(member_id)s
  AND movie_id  = %(movie_id)s;


-- name: create_review
-- Fails with a duplicate key error if the member already
-- reviewed this movie. Use update_review instead
INSERT INTO reviews (member_id, movie_id, rating)
VALUES (%(member_id)s, %(movie_id)s, %(rating)s);


-- name: update_review
-- member_id is in the WHERE so members can only edit their own review
UPDATE reviews
SET rating      = %(rating)s,
    review_date = CURDATE()
WHERE review_id = %(review_id)s
  AND member_id = %(member_id)s;


-- name: delete_review
DELETE FROM reviews
WHERE review_id = %(review_id)s
  AND member_id = %(member_id)s;
