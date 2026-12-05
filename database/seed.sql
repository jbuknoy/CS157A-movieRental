
-- Movie Rental System - Test rows
-- Run after schema.sql.
--
-- Every test account's password is: password123
-- (stored as Django pbkdf2_sha256 hashes, so Django's
--  check_password() will accept it)
--
-- Dates are relative to today so the "late" rentals are
-- always late, no matter when you run this.

USE movie_rental;


-- ---------- Staff ----------
INSERT INTO staff (first_name, last_name, email, password_hash, role) VALUES
('Alice', 'Morgan', 'alice.staff@movierental.test',
 'pbkdf2_sha256$600000$baddd7c3ba2a6e58$ii5UKCGqjNJGCTZYuhx004xmgUaPtmdDKue5BHZDSOI=', 'manager'),
('Ben',   'Carter', 'ben.staff@movierental.test',
 'pbkdf2_sha256$600000$9d8c4fd61a40b311$tROHqYldJ3KTaKQw5ES+TxJpP+VqqtRfFSECuuyaMYo=', 'clerk');


-- ---------- Members ----------
INSERT INTO members (first_name, last_name, email, password_hash, join_date, created_by) VALUES
('Carla', 'Diaz',  'carla@movierental.test',
 'pbkdf2_sha256$600000$93376aa0fbb00fe3$szYx+2wa/Qs1zfre+3qCNVUmtVUMJerZTVIPvrCHRyk=',
 DATE_SUB(CURDATE(), INTERVAL 60 DAY), 1),
('David', 'Nguyen', 'david@movierental.test',
 'pbkdf2_sha256$600000$47151389b05b66d3$w4O9Jq81ifkDipBJehTAKinzWp3yqBCQeLlXPAb352Y=',
 DATE_SUB(CURDATE(), INTERVAL 45 DAY), 1),
('Emma',  'Patel',  'emma@movierental.test',
 'pbkdf2_sha256$600000$a333eaadee9f0f60$YB2hmGJgKFPLxw+cbDZbQQj9oidBPzfcQE1ud2oD7PA=',
 DATE_SUB(CURDATE(), INTERVAL 30 DAY), 2),
('Frank', 'Kim',    'frank@movierental.test',
 'pbkdf2_sha256$600000$1e5ccdd0cc310366$le4sHG6xzUeqQIceZF7NhCs0WJ1zjwed7Ru4Zh/8Pn8=',
 DATE_SUB(CURDATE(), INTERVAL 10 DAY), 2);


-- ---------- Movies ----------
-- copies_available already accounts for the rentals still out below
INSERT INTO movies (movie_title, description, director, lead_actor, release_year, rental_price, copies_available) VALUES
('The Shawshank Redemption', 'Two imprisoned men bond over a number of years.',
 'Frank Darabont', 'Tim Robbins', 1994, 3.99, 2),
('Inception', 'A thief who steals secrets through dreams takes on one last job.',
 'Christopher Nolan', 'Leonardo DiCaprio', 2010, 4.99, 3),
('Spirited Away', 'A girl wanders into a world of spirits and must find her way home.',
 'Hayao Miyazaki', 'Rumi Hiiragi', 2001, 3.49, 1),
('The Dark Knight', 'Batman faces the Joker in Gotham City.',
 'Christopher Nolan', 'Christian Bale', 2008, 4.49, 1),
('Parasite', 'A poor family schemes its way into working for a wealthy one.',
 'Bong Joon-ho', 'Song Kang-ho', 2019, 4.99, 2),
('Pulp Fiction', 'Several crime stories in Los Angeles intertwine.',
 'Quentin Tarantino', 'John Travolta', 1994, 3.99, 2),
('Toy Story', 'A cowboy doll feels threatened by a new space ranger toy.',
 'John Lasseter', 'Tom Hanks', 1995, 2.99, 4),
('Mad Max: Fury Road', 'A drifter and a rebel warrior flee across the desert.',
 'George Miller', 'Tom Hardy', 2015, 3.99, 0);


-- ---------- Rentals ----------
-- 1: returned on time
-- 2: returned 3 days late (fee paid)
-- 3: still out, 8 days late (fee partly paid)
-- 4: still out, not late yet
-- 5: still out, not late yet
-- 6: returned 1 day late (no fee row yet; charge_late_fees will add it)
INSERT INTO rentals (member_id, movie_id, rent_date, return_date) VALUES
(1, 1, DATE_SUB(CURDATE(), INTERVAL 30 DAY), DATE_SUB(CURDATE(), INTERVAL 25 DAY)),
(1, 2, DATE_SUB(CURDATE(), INTERVAL 20 DAY), DATE_SUB(CURDATE(), INTERVAL 10 DAY)),
(2, 3, DATE_SUB(CURDATE(), INTERVAL 15 DAY), NULL),
(3, 4, DATE_SUB(CURDATE(), INTERVAL 3 DAY),  NULL),
(4, 1, DATE_SUB(CURDATE(), INTERVAL 1 DAY),  NULL),
(2, 5, DATE_SUB(CURDATE(), INTERVAL 10 DAY), DATE_SUB(CURDATE(), INTERVAL 2 DAY));


-- ---------- Reviews ----------
INSERT INTO reviews (member_id, movie_id, rating, review_date) VALUES
(1, 1, 9.5, DATE_SUB(CURDATE(), INTERVAL 24 DAY)),
(1, 2, 8.0, DATE_SUB(CURDATE(), INTERVAL 9 DAY)),
(2, 5, 9.0, DATE_SUB(CURDATE(), INTERVAL 1 DAY)),
(2, 1, 8.5, DATE_SUB(CURDATE(), INTERVAL 40 DAY)),
(3, 2, 7.5, DATE_SUB(CURDATE(), INTERVAL 20 DAY)),
(4, 7, 6.0, DATE_SUB(CURDATE(), INTERVAL 5 DAY));


-- ---------- Late fees ----------
INSERT INTO late_fees (rental_id, days_late, amount_due, amount_paid, paid_date, status) VALUES
(2, 3, 3.00, 3.00, DATE_SUB(CURDATE(), INTERVAL 9 DAY), 'paid'),
(3, 8, 8.00, 2.00, DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'unpaid');
