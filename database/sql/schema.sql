-- Movie Rental System: MySQL 8.4 schema (six tables, BCNF)
-- CS157A. Run as a MySQL admin user (for example root).
--
-- This file builds a separate database named movie_rental_sql, so it never
-- touches the database that Django's migrations manage (movie_rental).
-- Run it first, then sample_data.sql, then try queries.sql.

DROP DATABASE IF EXISTS movie_rental_sql;
CREATE DATABASE movie_rental_sql CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE movie_rental_sql;

-- 1. Staff: employees who manage members and movies.
CREATE TABLE staff (
    staff_id      BIGINT       NOT NULL AUTO_INCREMENT,
    first_name    VARCHAR(80)  NOT NULL,
    last_name     VARCHAR(80)  NOT NULL,
    email         VARCHAR(254) NOT NULL,
    password_hash VARCHAR(128) NOT NULL,
    is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
    role          VARCHAR(30)  NOT NULL DEFAULT 'staff',
    PRIMARY KEY (staff_id),
    UNIQUE KEY uq_staff_email (email)
) ENGINE=InnoDB;

-- 2. Members: customers who rent movies. created_by is the staff member who
--    added the account (NULL when the member signed up on their own).
CREATE TABLE members (
    member_id     BIGINT       NOT NULL AUTO_INCREMENT,
    first_name    VARCHAR(80)  NOT NULL,
    last_name     VARCHAR(80)  NOT NULL,
    email         VARCHAR(254) NOT NULL,
    password_hash VARCHAR(128) NOT NULL,
    is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
    join_date     DATE         NOT NULL DEFAULT (CURRENT_DATE),
    created_by_id BIGINT       NULL,
    PRIMARY KEY (member_id),
    UNIQUE KEY uq_members_email (email),
    CONSTRAINT fk_members_created_by FOREIGN KEY (created_by_id) REFERENCES staff (staff_id)
) ENGINE=InnoDB;

-- 3. Movies: the catalog, with copies currently on the shelf.
CREATE TABLE movies (
    movie_id         BIGINT            NOT NULL AUTO_INCREMENT,
    movie_title      VARCHAR(255)      NOT NULL,
    description      TEXT              NOT NULL,
    director         VARCHAR(255)      NOT NULL,
    lead_actor       VARCHAR(255)      NOT NULL,
    release_year     SMALLINT UNSIGNED NOT NULL,
    rental_price     DECIMAL(8,2)      NOT NULL,
    rental_days      SMALLINT UNSIGNED NOT NULL DEFAULT 7,
    copies_available INT UNSIGNED      NOT NULL DEFAULT 1,
    PRIMARY KEY (movie_id),
    CONSTRAINT movie_price_nonnegative   CHECK (rental_price >= 0),
    CONSTRAINT movie_year_range          CHECK (release_year BETWEEN 1888 AND 2100),
    CONSTRAINT movie_rental_days_range   CHECK (rental_days BETWEEN 1 AND 365)
) ENGINE=InnoDB;

-- 4. Rentals: one row per rental. Resolves the many-to-many relationship
--    between members and movies and allows repeat rentals. The price is
--    copied into rental_charge at checkout.
CREATE TABLE rentals (
    rental_id     BIGINT       NOT NULL AUTO_INCREMENT,
    member_id     BIGINT       NOT NULL,
    movie_id      BIGINT       NOT NULL,
    rent_date     DATE         NOT NULL DEFAULT (CURRENT_DATE),
    due_date      DATE         NOT NULL,
    return_date   DATE         NULL,
    rental_charge DECIMAL(8,2) NOT NULL,
    PRIMARY KEY (rental_id),
    KEY member_active_rentals (member_id, return_date),
    CONSTRAINT fk_rentals_member FOREIGN KEY (member_id) REFERENCES members (member_id),
    CONSTRAINT fk_rentals_movie  FOREIGN KEY (movie_id)  REFERENCES movies (movie_id),
    CONSTRAINT rental_due_after_start    CHECK (due_date >= rent_date),
    CONSTRAINT rental_return_after_start CHECK (return_date IS NULL OR return_date >= rent_date),
    CONSTRAINT rental_charge_nonnegative CHECK (rental_charge >= 0)
) ENGINE=InnoDB;

-- 5. Reviews: a member's rating of a movie, one per member and movie.
CREATE TABLE reviews (
    review_id   BIGINT       NOT NULL AUTO_INCREMENT,
    member_id   BIGINT       NOT NULL,
    movie_id    BIGINT       NOT NULL,
    rating      DECIMAL(3,1) NOT NULL,
    review_text TEXT         NOT NULL DEFAULT (''),
    review_date DATE         NOT NULL DEFAULT (CURRENT_DATE),
    PRIMARY KEY (review_id),
    CONSTRAINT one_review_per_member_movie UNIQUE (member_id, movie_id),
    CONSTRAINT fk_reviews_member FOREIGN KEY (member_id) REFERENCES members (member_id),
    CONSTRAINT fk_reviews_movie  FOREIGN KEY (movie_id)  REFERENCES movies (movie_id) ON DELETE CASCADE,
    CONSTRAINT review_rating_range CHECK (rating BETWEEN 1 AND 10)
) ENGINE=InnoDB;

-- 6. Late fees: the fee assessed for a late rental, at most one per rental.
--    amount_due is the total assessed fee (days_late x late_rate) and
--    amount_paid records payments, so the balance is amount_due - amount_paid.
CREATE TABLE late_fees (
    fee_id      BIGINT        NOT NULL AUTO_INCREMENT,
    rental_id   BIGINT        NOT NULL,
    days_late   INT UNSIGNED  NOT NULL,
    late_rate   DECIMAL(8,2)  NOT NULL,
    amount_due  DECIMAL(10,2) NOT NULL,
    amount_paid DECIMAL(10,2) NOT NULL DEFAULT 0,
    paid_date   DATE          NULL,
    PRIMARY KEY (fee_id),
    UNIQUE KEY uq_late_fees_rental (rental_id),
    CONSTRAINT fk_late_fees_rental FOREIGN KEY (rental_id) REFERENCES rentals (rental_id),
    CONSTRAINT fee_payment_bounds     CHECK (amount_paid >= 0 AND amount_due >= amount_paid),
    CONSTRAINT fee_rate_nonnegative   CHECK (late_rate >= 0)
) ENGINE=InnoDB;
