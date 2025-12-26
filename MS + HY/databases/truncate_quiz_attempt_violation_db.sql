-- =====================================================
-- Truncate All Non-Master Tables Script
-- Database: quiz_attempt_violation_db
-- This script deletes all data from non-master tables
-- and resets AUTO_INCREMENT to start from 1
-- =====================================================

USE quiz_attempt_violation_db;

-- Disable foreign key checks to allow truncation
SET FOREIGN_KEY_CHECKS = 0;

-- =====================================================
-- Truncate tables in order (child tables first)
-- =====================================================

-- 1. Attempt Answers (references quiz_attempts)
TRUNCATE TABLE `attempt_answers`;

-- 2. Quiz Violations (references quiz_attempts, policy_violation_types)
TRUNCATE TABLE `quiz_violations`;

-- 3. Quiz Warnings (references quiz_attempts, policy_violation_types)
TRUNCATE TABLE `quiz_warnings`;

-- 4. Scores (references quiz_attempts)
TRUNCATE TABLE `scores`;

-- 5. Quiz Attempts (parent table)
TRUNCATE TABLE `quiz_attempts`;

-- 6. Quiz Policies (no FK constraints to other tables in this DB)
TRUNCATE TABLE `quiz_policies`;

-- 7. Audit Logs (no FK constraints to other tables in this DB)
TRUNCATE TABLE `audit_logs`;

-- Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- Script completed successfully!
-- All non-master tables have been truncated and AUTO_INCREMENT reset to 1
-- Master tables preserved:
--   - auto_submit_reasons
--   - delivery_statuses
--   - policy_statuses
--   - policy_violation_types
--   - violation_severities
-- =====================================================

