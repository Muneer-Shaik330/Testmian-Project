-- Migration: Refactor Score and Violation System
-- This migration implements all the changes required for the refactoring

USE quiz_attempt_violation_db;

-- ============================================
-- PART 2: Refactor Scores Table
-- ============================================

-- Remove category_id column from scores table
ALTER TABLE scores DROP COLUMN IF EXISTS category_id;

-- Ensure scores table has correct structure (only overall scores)
-- Note: candidate_email can stay for reporting purposes, but we'll focus on the core fields

-- ============================================
-- PART 3: Add New Violation Types
-- ============================================

-- Add FULL_SCREEN_EXIT violation type (CRITICAL severity)
INSERT INTO policy_violation_types (display_name, violation_key, description, severity_id)
SELECT 
    'Full Screen Exit',
    'FULL_SCREEN_EXIT',
    'Candidate exited full screen mode',
    severity_id
FROM violation_severities
WHERE severity_key = 'CRITICAL'
LIMIT 1
ON DUPLICATE KEY UPDATE display_name = 'Full Screen Exit';

-- Add ALT_TAB violation type
INSERT INTO policy_violation_types (display_name, violation_key, description, severity_id)
SELECT 
    'Alt + Tab Detected',
    'ALT_TAB',
    'Candidate pressed Alt + Tab to switch windows',
    severity_id
FROM violation_severities
WHERE severity_key = 'MEDIUM'
LIMIT 1
ON DUPLICATE KEY UPDATE display_name = 'Alt + Tab Detected';

-- ============================================
-- PART 5: Remove Unused Fields from quiz_violations
-- ============================================

-- Remove handled_action_id column
ALTER TABLE quiz_violations DROP FOREIGN KEY IF EXISTS quiz_violations_ibfk_2;
ALTER TABLE quiz_violations DROP COLUMN IF EXISTS handled_action_id;

-- Remove image_url column
ALTER TABLE quiz_violations DROP COLUMN IF EXISTS image_url;

-- ============================================
-- PART 5: Remove violation_actions table
-- ============================================

-- Drop foreign key constraints first
ALTER TABLE quiz_violations DROP FOREIGN KEY IF EXISTS quiz_violations_ibfk_3;

-- Drop the violation_actions table
DROP TABLE IF EXISTS violation_actions;

-- ============================================
-- PART 6: Add IP Address to quiz_warnings
-- ============================================

-- Add ip_address column to quiz_warnings if it doesn't exist
ALTER TABLE quiz_warnings 
ADD COLUMN IF NOT EXISTS ip_address VARCHAR(50) COMMENT 'IP address when warning was issued';

-- Ensure quiz_violations has ip_address (it should already exist, but verify)
ALTER TABLE quiz_violations 
ADD COLUMN IF NOT EXISTS ip_address VARCHAR(50) COMMENT 'IP address when violation occurred';

-- ============================================
-- Verification Queries
-- ============================================

-- Verify scores table structure
SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = 'quiz_attempt_violation_db' 
  AND TABLE_NAME = 'scores'
ORDER BY ORDINAL_POSITION;

-- Verify new violation types
SELECT violation_type_id, display_name, violation_key, description
FROM policy_violation_types
WHERE violation_key IN ('FULL_SCREEN_EXIT', 'ALT_TAB');

-- Verify quiz_violations structure
SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = 'quiz_attempt_violation_db' 
  AND TABLE_NAME = 'quiz_violations'
ORDER BY ORDINAL_POSITION;

-- Verify quiz_warnings has ip_address
SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = 'quiz_attempt_violation_db' 
  AND TABLE_NAME = 'quiz_warnings'
  AND COLUMN_NAME = 'ip_address';

-- Verify violation_actions table is removed
SELECT COUNT(*) as table_exists
FROM INFORMATION_SCHEMA.TABLES
WHERE TABLE_SCHEMA = 'quiz_attempt_violation_db' 
  AND TABLE_NAME = 'violation_actions';

-- ============================================
-- PART 2 (Additional): Modify Warning Table - Replace violation_id with violation_type_id
-- ============================================

-- Step 1: Drop foreign key constraint on violation_id if it exists
ALTER TABLE quiz_warnings 
DROP FOREIGN KEY IF EXISTS quiz_warnings_ibfk_2;

-- Step 2: Remove the violation_id column
ALTER TABLE quiz_warnings 
DROP COLUMN IF EXISTS violation_id;

-- Step 3: Add violation_type_id column
ALTER TABLE quiz_warnings 
ADD COLUMN IF NOT EXISTS violation_type_id BIGINT COMMENT 'Reference to policy_violation_types.violation_type_id';

-- Step 4: Add index for better query performance
CREATE INDEX IF NOT EXISTS idx_warning_violation_type_id ON quiz_warnings(violation_type_id);

