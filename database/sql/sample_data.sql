-- Sample data for movie_rental_sql: at least 15 rows in every table.
-- Run schema.sql first. Dates are relative to today, so overdue rentals stay overdue.
-- Sample accounts use an unusable password hash ('!'): they cannot sign in.

USE movie_rental_sql;

INSERT INTO staff (staff_id, first_name, last_name, email, password_hash) VALUES
(1, 'Ava', 'Nguyen', 'sample.staff01@example.test', '!'),
(2, 'Ben', 'Patel', 'sample.staff02@example.test', '!'),
(3, 'Chloe', 'Garcia', 'sample.staff03@example.test', '!'),
(4, 'Dev', 'Kim', 'sample.staff04@example.test', '!'),
(5, 'Elena', 'Lopez', 'sample.staff05@example.test', '!'),
(6, 'Felix', 'Chen', 'sample.staff06@example.test', '!'),
(7, 'Grace', 'Singh', 'sample.staff07@example.test', '!'),
(8, 'Hugo', 'Brown', 'sample.staff08@example.test', '!'),
(9, 'Isla', 'Lee', 'sample.staff09@example.test', '!'),
(10, 'Jon', 'Rivera', 'sample.staff10@example.test', '!'),
(11, 'Kira', 'Wong', 'sample.staff11@example.test', '!'),
(12, 'Leo', 'Davis', 'sample.staff12@example.test', '!'),
(13, 'Maya', 'Park', 'sample.staff13@example.test', '!'),
(14, 'Noah', 'Silva', 'sample.staff14@example.test', '!'),
(15, 'Olive', 'Tran', 'sample.staff15@example.test', '!');

INSERT INTO members (member_id, first_name, last_name, email, password_hash, join_date, created_by_id) VALUES
(1, 'Felix', 'Kim', 'sample.member01@example.test', '!', DATE_SUB(CURDATE(), INTERVAL 60 DAY), 1),
(2, 'Grace', 'Lopez', 'sample.member02@example.test', '!', DATE_SUB(CURDATE(), INTERVAL 59 DAY), 2),
(3, 'Hugo', 'Chen', 'sample.member03@example.test', '!', DATE_SUB(CURDATE(), INTERVAL 58 DAY), 3),
(4, 'Isla', 'Singh', 'sample.member04@example.test', '!', DATE_SUB(CURDATE(), INTERVAL 57 DAY), 1),
(5, 'Jon', 'Brown', 'sample.member05@example.test', '!', DATE_SUB(CURDATE(), INTERVAL 56 DAY), 2),
(6, 'Kira', 'Lee', 'sample.member06@example.test', '!', DATE_SUB(CURDATE(), INTERVAL 55 DAY), 3),
(7, 'Leo', 'Rivera', 'sample.member07@example.test', '!', DATE_SUB(CURDATE(), INTERVAL 54 DAY), 1),
(8, 'Maya', 'Wong', 'sample.member08@example.test', '!', DATE_SUB(CURDATE(), INTERVAL 53 DAY), 2),
(9, 'Noah', 'Davis', 'sample.member09@example.test', '!', DATE_SUB(CURDATE(), INTERVAL 52 DAY), 3),
(10, 'Olive', 'Park', 'sample.member10@example.test', '!', DATE_SUB(CURDATE(), INTERVAL 51 DAY), 1),
(11, 'Ava', 'Silva', 'sample.member11@example.test', '!', DATE_SUB(CURDATE(), INTERVAL 50 DAY), 2),
(12, 'Ben', 'Tran', 'sample.member12@example.test', '!', DATE_SUB(CURDATE(), INTERVAL 49 DAY), 3),
(13, 'Chloe', 'Nguyen', 'sample.member13@example.test', '!', DATE_SUB(CURDATE(), INTERVAL 48 DAY), 1),
(14, 'Dev', 'Patel', 'sample.member14@example.test', '!', DATE_SUB(CURDATE(), INTERVAL 47 DAY), 2),
(15, 'Elena', 'Garcia', 'sample.member15@example.test', '!', DATE_SUB(CURDATE(), INTERVAL 46 DAY), 3);

INSERT INTO movies (movie_id, movie_title, description, director, lead_actor, release_year, rental_price, rental_days, copies_available) VALUES
(1, 'Inception', 'A thief enters dreams to plant an idea.', 'Christopher Nolan', 'Leonardo DiCaprio', 2010, 3.99, 7, 5),
(2, 'Parasite', 'Two families from different classes become entangled.', 'Bong Joon-ho', 'Song Kang-ho', 2019, 3.99, 7, 5),
(3, 'Whiplash', 'A drummer is pushed to the edge by his teacher.', 'Damien Chazelle', 'Miles Teller', 2014, 3.99, 7, 5),
(4, 'The Matrix', 'A hacker learns that reality is a simulation.', 'Lana and Lilly Wachowski', 'Keanu Reeves', 1999, 3.99, 7, 5),
(5, 'Coco', 'A boy travels to the Land of the Dead to find his family''s past.', 'Lee Unkrich', 'Anthony Gonzalez', 2017, 3.99, 7, 5),
(6, 'Interstellar', 'Explorers travel through a wormhole to save humanity.', 'Christopher Nolan', 'Matthew McConaughey', 2014, 3.99, 7, 5),
(7, 'Amelie', 'A shy waitress quietly improves the lives of those around her.', 'Jean-Pierre Jeunet', 'Audrey Tautou', 2001, 3.99, 7, 5),
(8, 'Mad Max: Fury Road', 'A road warrior and a rebel flee a tyrant across the desert.', 'George Miller', 'Tom Hardy', 2015, 3.99, 7, 5),
(9, 'Moonlight', 'A young man grows up across three chapters of his life.', 'Barry Jenkins', 'Trevante Rhodes', 2016, 3.99, 7, 3),
(10, 'Knives Out', 'A detective investigates the death of a wealthy novelist.', 'Rian Johnson', 'Daniel Craig', 2019, 3.99, 7, 3),
(11, 'Your Name', 'Two strangers mysteriously swap bodies.', 'Makoto Shinkai', 'Ryunosuke Kamiki', 2016, 3.99, 7, 4),
(12, 'Get Out', 'A visit to his girlfriend''s family turns sinister.', 'Jordan Peele', 'Daniel Kaluuya', 2017, 3.99, 7, 4),
(13, 'La La Land', 'A pianist and an actress chase their dreams in Los Angeles.', 'Damien Chazelle', 'Ryan Gosling', 2016, 3.99, 7, 4),
(14, 'Paddington 2', 'A bear is wrongly jailed and sets out to clear his name.', 'Paul King', 'Ben Whishaw', 2017, 3.99, 7, 4),
(15, 'Soul', 'A music teacher searches for his purpose after an accident.', 'Pete Docter', 'Jamie Foxx', 2020, 3.99, 7, 4);

INSERT INTO rentals (rental_id, member_id, movie_id, rent_date, due_date, return_date, rental_charge) VALUES
(1, 1, 1, DATE_SUB(CURDATE(), INTERVAL 14 DAY), DATE_SUB(CURDATE(), INTERVAL 7 DAY), DATE_SUB(CURDATE(), INTERVAL 6 DAY), 3.99),
(2, 2, 2, DATE_SUB(CURDATE(), INTERVAL 15 DAY), DATE_SUB(CURDATE(), INTERVAL 8 DAY), DATE_SUB(CURDATE(), INTERVAL 6 DAY), 3.99),
(3, 3, 3, DATE_SUB(CURDATE(), INTERVAL 16 DAY), DATE_SUB(CURDATE(), INTERVAL 9 DAY), DATE_SUB(CURDATE(), INTERVAL 6 DAY), 3.99),
(4, 4, 4, DATE_SUB(CURDATE(), INTERVAL 17 DAY), DATE_SUB(CURDATE(), INTERVAL 10 DAY), DATE_SUB(CURDATE(), INTERVAL 6 DAY), 3.99),
(5, 5, 5, DATE_SUB(CURDATE(), INTERVAL 18 DAY), DATE_SUB(CURDATE(), INTERVAL 11 DAY), DATE_SUB(CURDATE(), INTERVAL 10 DAY), 3.99),
(6, 6, 6, DATE_SUB(CURDATE(), INTERVAL 19 DAY), DATE_SUB(CURDATE(), INTERVAL 12 DAY), DATE_SUB(CURDATE(), INTERVAL 10 DAY), 3.99),
(7, 7, 7, DATE_SUB(CURDATE(), INTERVAL 20 DAY), DATE_SUB(CURDATE(), INTERVAL 13 DAY), DATE_SUB(CURDATE(), INTERVAL 10 DAY), 3.99),
(8, 8, 8, DATE_SUB(CURDATE(), INTERVAL 21 DAY), DATE_SUB(CURDATE(), INTERVAL 14 DAY), DATE_SUB(CURDATE(), INTERVAL 10 DAY), 3.99),
(9, 9, 9, DATE_SUB(CURDATE(), INTERVAL 18 DAY), DATE_SUB(CURDATE(), INTERVAL 11 DAY), NULL, 3.99),
(10, 10, 10, DATE_SUB(CURDATE(), INTERVAL 19 DAY), DATE_SUB(CURDATE(), INTERVAL 12 DAY), NULL, 3.99),
(11, 11, 11, DATE_SUB(CURDATE(), INTERVAL 20 DAY), DATE_SUB(CURDATE(), INTERVAL 13 DAY), NULL, 3.99),
(12, 12, 12, DATE_SUB(CURDATE(), INTERVAL 21 DAY), DATE_SUB(CURDATE(), INTERVAL 14 DAY), NULL, 3.99),
(13, 13, 13, DATE_SUB(CURDATE(), INTERVAL 22 DAY), DATE_SUB(CURDATE(), INTERVAL 15 DAY), NULL, 3.99),
(14, 14, 14, DATE_SUB(CURDATE(), INTERVAL 23 DAY), DATE_SUB(CURDATE(), INTERVAL 16 DAY), NULL, 3.99),
(15, 15, 15, DATE_SUB(CURDATE(), INTERVAL 24 DAY), DATE_SUB(CURDATE(), INTERVAL 17 DAY), NULL, 3.99),
(16, 1, 6, DATE_SUB(CURDATE(), INTERVAL 10 DAY), DATE_SUB(CURDATE(), INTERVAL 3 DAY), DATE_SUB(CURDATE(), INTERVAL 5 DAY), 3.99),
(17, 2, 7, DATE_SUB(CURDATE(), INTERVAL 9 DAY), DATE_SUB(CURDATE(), INTERVAL 2 DAY), DATE_SUB(CURDATE(), INTERVAL 4 DAY), 3.99),
(18, 3, 8, DATE_SUB(CURDATE(), INTERVAL 8 DAY), DATE_SUB(CURDATE(), INTERVAL 1 DAY), DATE_SUB(CURDATE(), INTERVAL 3 DAY), 3.99),
(19, 4, 9, DATE_SUB(CURDATE(), INTERVAL 2 DAY), DATE_ADD(CURDATE(), INTERVAL 5 DAY), NULL, 3.99),
(20, 5, 10, DATE_SUB(CURDATE(), INTERVAL 1 DAY), DATE_ADD(CURDATE(), INTERVAL 6 DAY), NULL, 3.99);

INSERT INTO reviews (review_id, member_id, movie_id, rating, review_text, review_date) VALUES
(1, 1, 1, 8.8, 'Great story.', DATE_SUB(CURDATE(), INTERVAL 5 DAY)),
(2, 2, 2, 9.1, 'Loved the acting.', DATE_SUB(CURDATE(), INTERVAL 5 DAY)),
(3, 3, 3, 8.5, 'Beautiful to watch.', DATE_SUB(CURDATE(), INTERVAL 5 DAY)),
(4, 4, 4, 8.7, 'Worth a second viewing.', DATE_SUB(CURDATE(), INTERVAL 5 DAY)),
(5, 5, 5, 8.4, '', DATE_SUB(CURDATE(), INTERVAL 5 DAY)),
(6, 6, 6, 9.0, 'Tense and clever.', DATE_SUB(CURDATE(), INTERVAL 5 DAY)),
(7, 7, 7, 8.3, 'Heartfelt.', DATE_SUB(CURDATE(), INTERVAL 5 DAY)),
(8, 8, 8, 8.1, 'Fast and fun.', DATE_SUB(CURDATE(), INTERVAL 5 DAY)),
(9, 9, 9, 7.9, 'Moving.', DATE_SUB(CURDATE(), INTERVAL 5 DAY)),
(10, 10, 10, 8.0, 'Smart and funny.', DATE_SUB(CURDATE(), INTERVAL 5 DAY)),
(11, 11, 11, 8.6, '', DATE_SUB(CURDATE(), INTERVAL 5 DAY)),
(12, 12, 12, 7.8, 'Gripping.', DATE_SUB(CURDATE(), INTERVAL 5 DAY)),
(13, 13, 13, 8.2, 'Charming.', DATE_SUB(CURDATE(), INTERVAL 5 DAY)),
(14, 14, 14, 8.9, 'Wholesome.', DATE_SUB(CURDATE(), INTERVAL 5 DAY)),
(15, 15, 15, 8.4, 'Thoughtful.', DATE_SUB(CURDATE(), INTERVAL 5 DAY));

-- Fees: 15 late rentals. Rentals 1-3 are paid in full, 4-5 half paid, the rest unpaid.
INSERT INTO late_fees (fee_id, rental_id, days_late, late_rate, amount_due, amount_paid, paid_date) VALUES
(1, 1, 1, 1.00, 1.00, 1.00, CURDATE()),
(2, 2, 2, 1.00, 2.00, 2.00, CURDATE()),
(3, 3, 3, 1.00, 3.00, 3.00, CURDATE()),
(4, 4, 4, 1.00, 4.00, 2.00, NULL),
(5, 5, 1, 1.00, 1.00, 0.50, NULL),
(6, 6, 2, 1.00, 2.00, 0.00, NULL),
(7, 7, 3, 1.00, 3.00, 0.00, NULL),
(8, 8, 4, 1.00, 4.00, 0.00, NULL),
(9, 9, 11, 1.00, 11.00, 0.00, NULL),
(10, 10, 12, 1.00, 12.00, 0.00, NULL),
(11, 11, 13, 1.00, 13.00, 0.00, NULL),
(12, 12, 14, 1.00, 14.00, 0.00, NULL),
(13, 13, 15, 1.00, 15.00, 0.00, NULL),
(14, 14, 16, 1.00, 16.00, 0.00, NULL),
(15, 15, 17, 1.00, 17.00, 0.00, NULL);
