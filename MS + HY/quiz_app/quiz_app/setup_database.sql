-- Quick Database Setup Script for Quiz Attempt Service
-- Run this script in MySQL to create the database and verify connection

-- Step 1: Create the database
CREATE DATABASE IF NOT EXISTS quiz_attempt_violation_db 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

-- Step 2: Verify database was created
SHOW DATABASES LIKE 'quiz_attempt_violation_db';

-- Step 3: Use the database
USE quiz_attempt_violation_db;

-- Step 4: Verify you can access it
SELECT DATABASE();

-- Note: Flyway will automatically create all tables when the service starts
-- If you want to manually verify, check if tables exist after service startup:
-- SHOW TABLES;

