--
-- Create model Member
--
CREATE TABLE `members` (`first_name` varchar(80) NOT NULL, `last_name` varchar(80) NOT NULL, `email` varchar(254) NOT NULL UNIQUE, `password_hash` varchar(128) NOT NULL, `is_active` bool NOT NULL, `member_id` bigint AUTO_INCREMENT NOT NULL PRIMARY KEY, `join_date` date NOT NULL);
--
-- Create model Staff
--
CREATE TABLE `staff` (`first_name` varchar(80) NOT NULL, `last_name` varchar(80) NOT NULL, `email` varchar(254) NOT NULL UNIQUE, `password_hash` varchar(128) NOT NULL, `is_active` bool NOT NULL, `staff_id` bigint AUTO_INCREMENT NOT NULL PRIMARY KEY, `role` varchar(30) NOT NULL);
--
-- Create model Movie
--
CREATE TABLE `movies` (`movie_id` bigint AUTO_INCREMENT NOT NULL PRIMARY KEY, `movie_title` varchar(255) NOT NULL, `description` longtext NOT NULL, `director` varchar(255) NOT NULL, `lead_actor` varchar(255) NOT NULL, `release_year` smallint UNSIGNED NOT NULL CHECK (`release_year` >= 0), `rental_price` numeric(8, 2) NOT NULL, `copies_available` integer UNSIGNED NOT NULL CHECK (`copies_available` >= 0), CONSTRAINT `movie_price_nonnegative` CHECK (`rental_price` >= 0), CONSTRAINT `movie_year_range` CHECK ((`release_year` >= 1888 AND `release_year` <= 2100)));
--
-- Create model Rental
--
CREATE TABLE `rentals` (`rental_id` bigint AUTO_INCREMENT NOT NULL PRIMARY KEY, `rent_date` date NOT NULL, `due_date` date NOT NULL, `return_date` date NULL, `rental_charge` numeric(8, 2) NOT NULL, `member_id` bigint NOT NULL, `movie_id` bigint NOT NULL);
--
-- Create model LateFee
--
CREATE TABLE `late_fees` (`fee_id` bigint AUTO_INCREMENT NOT NULL PRIMARY KEY, `days_late` integer UNSIGNED NOT NULL CHECK (`days_late` >= 0), `late_rate` numeric(8, 2) NOT NULL, `amount_due` numeric(10, 2) NOT NULL, `amount_paid` numeric(10, 2) NOT NULL, `paid_date` date NULL, `rental_id` bigint NOT NULL UNIQUE);
--
-- Create model Review
--
CREATE TABLE `reviews` (`review_id` bigint AUTO_INCREMENT NOT NULL PRIMARY KEY, `rating` numeric(3, 1) NOT NULL, `review_date` date NOT NULL, `member_id` bigint NOT NULL, `movie_id` bigint NOT NULL);
--
-- Add field created_by to member
--
ALTER TABLE `members` ADD COLUMN `created_by_id` bigint NULL , ADD CONSTRAINT `members_created_by_id_37bdb37a_fk_staff_staff_id` FOREIGN KEY (`created_by_id`) REFERENCES `staff`(`staff_id`);
--
-- Create index member_active_rentals on field(s) member, return_date of model rental
--
CREATE INDEX `member_active_rentals` ON `rentals` (`member_id`, `return_date`);
--
-- Create constraint rental_due_after_start on model rental
--
ALTER TABLE `rentals` ADD CONSTRAINT `rental_due_after_start` CHECK (`due_date` >= (`rent_date`));
--
-- Create constraint rental_return_after_start on model rental
--
ALTER TABLE `rentals` ADD CONSTRAINT `rental_return_after_start` CHECK ((`return_date` IS NULL OR `return_date` >= (`rent_date`)));
--
-- Create constraint rental_charge_nonnegative on model rental
--
ALTER TABLE `rentals` ADD CONSTRAINT `rental_charge_nonnegative` CHECK (`rental_charge` >= 0);
--
-- Create constraint fee_payment_bounds on model latefee
--
ALTER TABLE `late_fees` ADD CONSTRAINT `fee_payment_bounds` CHECK ((`amount_due` >= (`amount_paid`) AND `amount_paid` >= 0));
--
-- Create constraint fee_rate_nonnegative on model latefee
--
ALTER TABLE `late_fees` ADD CONSTRAINT `fee_rate_nonnegative` CHECK (`late_rate` >= 0);
--
-- Create constraint one_review_per_member_movie on model review
--
ALTER TABLE `reviews` ADD CONSTRAINT `one_review_per_member_movie` UNIQUE (`member_id`, `movie_id`);
--
-- Create constraint review_rating_range on model review
--
ALTER TABLE `reviews` ADD CONSTRAINT `review_rating_range` CHECK ((`rating` >= 1 AND `rating` <= 10));
ALTER TABLE `rentals` ADD CONSTRAINT `rentals_member_id_f47fac91_fk_members_member_id` FOREIGN KEY (`member_id`) REFERENCES `members` (`member_id`);
ALTER TABLE `rentals` ADD CONSTRAINT `rentals_movie_id_94666b39_fk_movies_movie_id` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`movie_id`);
ALTER TABLE `late_fees` ADD CONSTRAINT `late_fees_rental_id_5b908bbc_fk_rentals_rental_id` FOREIGN KEY (`rental_id`) REFERENCES `rentals` (`rental_id`);
ALTER TABLE `reviews` ADD CONSTRAINT `reviews_member_id_c80edce5_fk_members_member_id` FOREIGN KEY (`member_id`) REFERENCES `members` (`member_id`);
ALTER TABLE `reviews` ADD CONSTRAINT `reviews_movie_id_838b3811_fk_movies_movie_id` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`movie_id`);
--
-- Add field rental_days to movie
--
ALTER TABLE `movies` ADD COLUMN `rental_days` smallint UNSIGNED DEFAULT 7 NOT NULL CHECK (`rental_days` >= 0);
ALTER TABLE `movies` ALTER COLUMN `rental_days` DROP DEFAULT;
--
-- Add field review_text to review
--
ALTER TABLE `reviews` ADD COLUMN `review_text` longtext NOT NULL;
UPDATE `reviews` SET `review_text` = '';
--
-- Create constraint movie_rental_days_range on model movie
--
ALTER TABLE `movies` ADD CONSTRAINT `movie_rental_days_range` CHECK ((`rental_days` >= 1 AND `rental_days` <= 365));
