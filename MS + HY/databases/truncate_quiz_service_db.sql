-- =====================================================
-- Truncate All Non-Master Tables Script
-- Database: quiz_service_db
-- This script deletes all data from non-master tables
-- and resets AUTO_INCREMENT to start from 1
-- =====================================================

USE quiz_service_db;

-- Disable foreign key checks to allow truncation
SET FOREIGN_KEY_CHECKS = 0;

-- =====================================================
-- Truncate tables in order (child tables first)
-- =====================================================

-- 1. Magic Links (references magic_link_purposes)
TRUNCATE TABLE `magic_links`;

-- 2. Quiz Assignments (references quizzes, assignment_statuses)
TRUNCATE TABLE `quiz_assignments`;

-- 3. Quiz Questions (references quizzes)
TRUNCATE TABLE `quiz_questions`;

-- 4. Quizzes (parent table)
TRUNCATE TABLE `quizzes`;

-- Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- Script completed successfully!
-- All non-master tables have been truncated and AUTO_INCREMENT reset to 1
-- Master tables preserved:
--   - assignment_statuses
--   - delivery_statuses
--   - difficulty_levels
--   - magic_link_purposes
-- =====================================================

