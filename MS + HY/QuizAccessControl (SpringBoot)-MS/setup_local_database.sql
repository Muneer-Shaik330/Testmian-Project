-- Local Database Setup Script
-- Run this in your local MySQL to create the required database and tables

-- Create the database
CREATE DATABASE IF NOT EXISTS auth_question_bank_db;
USE auth_question_bank_db;

-- Import the schema
SOURCE databases/auth_question_bank_schema.sql;

-- ✅ FIXED: Database schema now matches JPA entities (created_by, updated_by are BIGINT)
-- This resolves the "wrong column type encountered" error

-- Verify tables were created
SHOW TABLES;

-- Show first few rows from each table to confirm data insertion
SELECT 'roles' as table_name, COUNT(*) as row_count FROM roles
UNION ALL
SELECT 'auth_methods', COUNT(*) FROM auth_methods
UNION ALL
SELECT 'users', COUNT(*) FROM users
UNION ALL
SELECT 'questions', COUNT(*) FROM questions
UNION ALL
SELECT 'question_categories', COUNT(*) FROM question_categories;