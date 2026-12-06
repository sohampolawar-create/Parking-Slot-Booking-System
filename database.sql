CREATE DATABASE IF NOT EXISTS parking_booking
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE parking_booking;

CREATE TABLE IF NOT EXISTS bookings (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    slot_name VARCHAR(10) NOT NULL,
    customer_name VARCHAR(100) NOT NULL,
    car_number VARCHAR(30) NOT NULL,
    hours TINYINT UNSIGNED NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY unique_slot_name (slot_name)
);
