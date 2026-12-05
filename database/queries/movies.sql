-- Movie queries


-- name: get_all_movies
-- Every movie with its average rating (NULL if no reviews yet)
SELECT m.movie_id, m.movie_title, m.director, m.lead_actor, m.release_year,
       m.rental_price, m.copies_available,
       ROUND(AVG(r.rating), 1) AS avg_rating,
       COUNT(r.review_id)      AS review_count
FROM movies m
LEFT JOIN reviews r ON r.movie_id = m.movie_id
GROUP BY m.movie_id
ORDER BY m.movie_title;


-- name: get_movies_by_rating_desc
-- Highest rated first. 
-- Movies with no reviews go last
SELECT m.movie_id, m.movie_title, m.release_year, m.rental_price,
       m.copies_available,
       ROUND(AVG(r.rating), 1) AS avg_rating
FROM movies m
LEFT JOIN reviews r ON r.movie_id = m.movie_id
GROUP BY m.movie_id
ORDER BY AVG(r.rating) IS NULL, avg_rating DESC, m.movie_title;


-- name: get_movies_by_rating_asc
-- Lowest rated first. 
-- Movies with no reviews go last
SELECT m.movie_id, m.movie_title, m.release_year, m.rental_price,
       m.copies_available,
       ROUND(AVG(r.rating), 1) AS avg_rating
FROM movies m
LEFT JOIN reviews r ON r.movie_id = m.movie_id
GROUP BY m.movie_id
ORDER BY AVG(r.rating) IS NULL, avg_rating ASC, m.movie_title;


-- name: get_available_movies
-- Movies with at least one copy on the shelf
SELECT movie_id, movie_title, release_year, rental_price, copies_available
FROM movies
WHERE copies_available > 0
ORDER BY movie_title;


-- name: get_rented_out_movies
-- Staff view: movies that currently have copies checked out and how many
SELECT m.movie_id, m.movie_title, m.copies_available,
       COUNT(r.rental_id) AS copies_rented_out
FROM movies m
JOIN rentals r ON r.movie_id = m.movie_id
WHERE r.return_date IS NULL
GROUP BY m.movie_id
ORDER BY m.movie_title;


-- name: get_movie_by_id
-- Full details for the movie info page, with average rating
SELECT m.movie_id, m.movie_title, m.description, m.director, m.lead_actor,
       m.release_year, m.rental_price, m.copies_available,
       ROUND(AVG(r.rating), 1) AS avg_rating,
       COUNT(r.review_id)      AS review_count
FROM movies m
LEFT JOIN reviews r ON r.movie_id = m.movie_id
WHERE m.movie_id = %(movie_id)s
GROUP BY m.movie_id;


-- name: create_movie
INSERT INTO movies (movie_title, description, director, lead_actor,
                    release_year, rental_price, copies_available)
VALUES (%(movie_title)s, %(description)s, %(director)s, %(lead_actor)s,
        %(release_year)s, %(rental_price)s, %(copies_available)s);


-- name: update_movie
UPDATE movies
SET movie_title      = %(movie_title)s,
    description      = %(description)s,
    director         = %(director)s,
    lead_actor       = %(lead_actor)s,
    release_year     = %(release_year)s,
    rental_price     = %(rental_price)s,
    copies_available = %(copies_available)s
WHERE movie_id = %(movie_id)s;


-- name: delete_movie
-- Fails with a foreign key error if the movie has any rentals, so rental history is never lost. Its reviews are deleted (CASCADE).
DELETE FROM movies
WHERE movie_id = %(movie_id)s;
