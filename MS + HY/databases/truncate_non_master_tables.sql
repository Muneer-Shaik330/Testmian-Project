-- =====================================================
-- Truncate All Non-Master Tables Script
-- This script deletes all data from non-master tables
-- and resets AUTO_INCREMENT to start from 1
-- =====================================================

USE auth_question_bank_db;

-- Disable foreign key checks to allow truncation
SET FOREIGN_KEY_CHECKS = 0;

-- =====================================================
-- Truncate tables in order (child tables first)
-- =====================================================

-- 1. Sessions (references users)
TRUNCATE TABLE `sessions`;

-- 2. Magic Links (references users, magic_link_purposes, delivery_statuses)
TRUNCATE TABLE `magic_links`;

-- 3. Question Options (references questions, users)
TRUNCATE TABLE `question_options`;

-- 4. Questions (references question_categories, question_types, difficulty_levels, users)
TRUNCATE TABLE `questions`;

-- 5. Question Categories (references users)
TRUNCATE TABLE `question_categories`;

-- 6. Users (references roles, auth_methods, invite_statuses, user_statuses, users)
TRUNCATE TABLE `users`;

-- Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- Verification Queries (Optional - uncomment to verify)
-- =====================================================

-- SELECT 'sessions' as table_name, COUNT(*) as count FROM sessions
-- UNION ALL
-- SELECT 'magic_links', COUNT(*) FROM magic_links
-- UNION ALL
-- SELECT 'question_options', COUNT(*) FROM question_options
-- UNION ALL
-- SELECT 'questions', COUNT(*) FROM questions
-- UNION ALL
-- SELECT 'question_categories', COUNT(*) FROM question_categories
-- UNION ALL
-- SELECT 'users', COUNT(*) FROM users;

-- =====================================================
-- Script completed successfully!
-- All non-master tables have been truncated and AUTO_INCREMENT reset to 1
-- =====================================================

