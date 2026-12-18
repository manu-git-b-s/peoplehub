CREATE DATABASE IF NOT EXISTS peoplehub_dev CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS peoplehub_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'peoplehub'@'127.0.0.1' IDENTIFIED BY 'peoplehub_dev';
CREATE USER IF NOT EXISTS 'peoplehub'@'localhost' IDENTIFIED BY 'peoplehub_dev';
GRANT ALL PRIVILEGES ON peoplehub_dev.* TO 'peoplehub'@'127.0.0.1';
GRANT ALL PRIVILEGES ON peoplehub_dev.* TO 'peoplehub'@'localhost';
GRANT ALL PRIVILEGES ON peoplehub_test.* TO 'peoplehub'@'127.0.0.1';
GRANT ALL PRIVILEGES ON peoplehub_test.* TO 'peoplehub'@'localhost';
FLUSH PRIVILEGES;
