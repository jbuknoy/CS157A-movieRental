
-- Movie Rental System - Schema
-- Creates the database and all six tables from scratch.
-- Run this first, then seed.sql for test rows.
--
-- Rules that are NOT stored in columns (see Progress Report 1):
--   * A rental is due 7 days after rent_date.
--   * Late fees are $1.00 per day late.
-- The queries in queries/*.sql use these two numbers directly.


DROP DATABASE IF EXISTS movie_rental;
CREATE DATABASE movie_rental;
USE movie_rental;


CREATE TABLE staff (
    staff_id      INT AUTO_INCREMENT PRIMARY KEY,
    first_name    VARCHAR(50)  NOT NULL,
    last_name     VARCHAR(50)  NOT NULL,
    email         VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role          VARCHAR(30)  NOT NULL DEFAULT 'clerk'
);


-- created_by is the staff member who made the account.
CREATE TABLE members (
    member_id     INT AUTO_INCREMENT PRIMARY KEY,
    first_name    VARCHAR(50)  NOT NULL,
    last_name     VARCHAR(50)  NOT NULL,
    email         VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    join_date     DATE         NOT NULL DEFAULT (CURDATE()),
    created_by    INT          NULL,
    FOREIGN KEY (created_by) REFERENCES staff (staff_id)
        ON DELETE SET NULL
);


CREATE TABLE movies (
    movie_id         INT AUTO_INCREMENT PRIMARY KEY,
    movie_title      VARCHAR(150)  NOT NULL,
    description      TEXT,
    director         VARCHAR(100),
    lead_actor       VARCHAR(100),
    release_year     INT,
    rental_price     DECIMAL(5, 2) NOT NULL,
    copies_available INT           NOT NULL DEFAULT 1,
    CHECK (rental_price >= 0),
    CHECK (copies_available >= 0)
);


-- one row each time a member rents a movie.
-- return_date stays NULL until the movie is returned
-- Due date is not stored, it is rent_date + 7 days
CREATE TABLE rentals (
    rental_id   INT AUTO_INCREMENT PRIMARY KEY,
    member_id   INT  NOT NULL,
    movie_id    INT  NOT NULL,
    rent_date   DATE NOT NULL DEFAULT (CURDATE()),
    return_date DATE NULL,
    FOREIGN KEY (member_id) REFERENCES members (member_id)
        ON DELETE CASCADE,
    FOREIGN KEY (movie_id) REFERENCES movies (movie_id)
);


-- a member may review each movie once, rating 1.0 to 10.0
CREATE TABLE reviews (
    review_id   INT AUTO_INCREMENT PRIMARY KEY,
    member_id   INT          NOT NULL,
    movie_id    INT          NOT NULL,
    rating      DECIMAL(3, 1) NOT NULL,
    review_date DATE         NOT NULL DEFAULT (CURDATE()),
    UNIQUE (member_id, movie_id),
    CHECK (rating BETWEEN 1.0 AND 10.0),
    FOREIGN KEY (member_id) REFERENCES members (member_id)
        ON DELETE CASCADE,
    FOREIGN KEY (movie_id) REFERENCES movies (movie_id)
        ON DELETE CASCADE
);


-- one fee per rental
-- Amount still owed = amount_due - amount_paid
CREATE TABLE late_fees (
    fee_id      INT AUTO_INCREMENT PRIMARY KEY,
    rental_id   INT          NOT NULL UNIQUE,
    days_late   INT          NOT NULL,
    amount_due  DECIMAL(6, 2) NOT NULL,
    amount_paid DECIMAL(6, 2) NOT NULL DEFAULT 0.00,
    paid_date   DATE         NULL,
    status      ENUM('unpaid', 'paid') NOT NULL DEFAULT 'unpaid',
    CHECK (amount_paid <= amount_due),
    FOREIGN KEY (rental_id) REFERENCES rentals (rental_id)
        ON DELETE CASCADE
);
