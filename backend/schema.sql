DROP TABLE IF EXISTS booking;
DROP TABLE IF EXISTS court;
DROP TABLE IF EXISTS facility;
DROP TABLE IF EXISTS user;

CREATE TABLE user (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(20),
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('user', 'owner') NOT NULL DEFAULT 'user',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
);

CREATE TABLE facility (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    owner_id INT UNSIGNED NOT NULL,
    name VARCHAR(200) NOT NULL,
    address VARCHAR(300) NOT NULL,
    city VARCHAR(100) NOT NULL,
    opening_time TIME NOT NULL DEFAULT '08:00:00',
    closing_time TIME NOT NULL DEFAULT '22:00:00',
    PRIMARY KEY (id),
    FOREIGN KEY (owner_id) REFERENCES user(id)
);

CREATE TABLE court (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    facility_id INT UNSIGNED NOT NULL,
    name VARCHAR(200) NOT NULL,
    sport VARCHAR(50) NOT NULL,
    capacity INT UNSIGNED NOT NULL DEFAULT 10,
    price_per_hour DECIMAL(10, 2) NOT NULL,
    is_indoor BOOLEAN NOT NULL DEFAULT FALSE,
    PRIMARY KEY (id),
    FOREIGN KEY (facility_id) REFERENCES facility(id) ON DELETE CASCADE,
    CHECK (capacity > 0),
    CHECK (price_per_hour >= 0)
);

CREATE TABLE booking (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    court_id INT UNSIGNED NOT NULL,
    user_id INT UNSIGNED NOT NULL,
    start_time DATETIME NOT NULL,
    end_time DATETIME NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    status ENUM('confirmed', 'cancelled') NOT NULL DEFAULT 'confirmed',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    FOREIGN KEY (court_id) REFERENCES court(id),
    FOREIGN KEY (user_id) REFERENCES user(id),
    INDEX idx_court_time (court_id, start_time),
    CHECK (end_time > start_time),
    CHECK (total_price >= 0)
);