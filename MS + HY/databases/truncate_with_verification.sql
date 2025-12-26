-- =====================================================
-- Truncate All Non-Master Tables Script (With Verification)
-- This script deletes all data from non-master tables,
-- resets AUTO_INCREMENT to start from 1, and verifies the results
-- =====================================================

USE auth_question_bank_db;

-- =====================================================
-- Step 1: Show current record counts (before truncation)
-- =====================================================
SELECT '=== BEFORE TRUNCATION ===' as status;
SELECT 'sessions' as table_name, COUNT(*) as record_count FROM sessions
UNION ALL
SELECT 'magic_links', COUNT(*) FROM magic_links
UNION ALL
SELECT 'question_options', COUNT(*) FROM question_options
UNION ALL
SELECT 'questions', COUNT(*) FROM questions
UNION ALL
SELECT 'question_categories', COUNT(*) FROM question_categories
UNION ALL
SELECT 'users', COUNT(*) FROM users;

-- =====================================================
-- Step 2: Disable foreign key checks
-- =====================================================
SET FOREIGN_KEY_CHECKS = 0;

-- =====================================================
-- Step 3: Truncate tables in order (child tables first)
-- =====================================================

-- 1. Sessions (references users)
TRUNCATE TABLE `sessions`;
SELECT 'Truncated: sessions' as status;

-- 2. Magic Links (references users, magic_link_purposes, delivery_statuses)
TRUNCATE TABLE `magic_links`;
SELECT 'Truncated: magic_links' as status;

-- 3. Question Options (references questions, users)
TRUNCATE TABLE `question_options`;
SELECT 'Truncated: question_options' as status;

-- 4. Questions (references question_categories, question_types, difficulty_levels, users)
TRUNCATE TABLE `questions`;
SELECT 'Truncated: questions' as status;

-- 5. Question Categories (references users)
TRUNCATE TABLE `question_categories`;
SELECT 'Truncated: question_categories' as status;

-- 6. Users (references roles, auth_methods, invite_statuses, user_statuses, users)
TRUNCATE TABLE `users`;
SELECT 'Truncated: users' as status;

-- =====================================================
-- Step 4: Re-enable foreign key checks
-- =====================================================
SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- Step 5: Verify truncation and AUTO_INCREMENT reset
-- =====================================================
SELECT '=== AFTER TRUNCATION ===' as status;
SELECT 'sessions' as table_name, COUNT(*) as record_count, 
       (SELECT AUTO_INCREMENT FROM information_schema.TABLES 
        WHERE TABLE_SCHEMA = 'auth_question_bank_db' AND TABLE_NAME = 'sessions') as next_auto_increment
FROM sessions
UNION ALL
SELECT 'magic_links', COUNT(*), 
       (SELECT AUTO_INCREMENT FROM information_schema.TABLES 
        WHERE TABLE_SCHEMA = 'auth_question_bank_db' AND TABLE_NAME = 'magic_links')
FROM magic_links
UNION ALL
SELECT 'question_options', COUNT(*),
       (SELECT AUTO_INCREMENT FROM information_schema.TABLES 
        WHERE TABLE_SCHEMA = 'auth_question_bank_db' AND TABLE_NAME = 'question_options')
FROM question_options
UNION ALL
SELECT 'questions', COUNT(*),
       (SELECT AUTO_INCREMENT FROM information_schema.TABLES 
        WHERE TABLE_SCHEMA = 'auth_question_bank_db' AND TABLE_NAME = 'questions')
FROM questions
UNION ALL
SELECT 'question_categories', COUNT(*),
       (SELECT AUTO_INCREMENT FROM information_schema.TABLES 
        WHERE TABLE_SCHEMA = 'auth_question_bank_db' AND TABLE_NAME = 'question_categories')
FROM question_categories
UNION ALL
SELECT 'users', COUNT(*),
       (SELECT AUTO_INCREMENT FROM information_schema.TABLES 
        WHERE TABLE_SCHEMA = 'auth_question_bank_db' AND TABLE_NAME = 'users')
FROM users;

-- =====================================================
-- Step 6: Verify master tables are intact
-- =====================================================
SELECT '=== MASTER TABLES (Should remain intact) ===' as status;
SELECT 'auth_methods' as table_name, COUNT(*) as record_count FROM auth_methods
UNION ALL
SELECT 'delivery_statuses', COUNT(*) FROM delivery_statuses
UNION ALL
SELECT 'difficulty_levels', COUNT(*) FROM difficulty_levels
UNION ALL
SELECT 'invite_statuses', COUNT(*) FROM invite_statuses
UNION ALL
SELECT 'magic_link_purposes', COUNT(*) FROM magic_link_purposes
UNION ALL
SELECT 'question_types', COUNT(*) FROM question_types
UNION ALL
SELECT 'roles', COUNT(*) FROM roles
UNION ALL
SELECT 'user_statuses', COUNT(*) FROM user_statuses;

-- =====================================================
-- Script completed successfully!
-- All non-master tables have been truncated and AUTO_INCREMENT reset to 1
-- Master tables remain intact
-- =====================================================

