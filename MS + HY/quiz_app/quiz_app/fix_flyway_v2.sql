-- Fix Flyway Failed Migration V2
-- Run this in MySQL to repair the failed migration

USE quiz_attempt_violation_db;

-- Step 1: Check current Flyway schema history
SELECT * FROM flyway_schema_history ORDER BY installed_rank;

-- Step 2: Check if image_url column already exists in quiz_violations table
SELECT COUNT(*) as column_exists 
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_SCHEMA = 'quiz_attempt_violation_db' 
  AND TABLE_NAME = 'quiz_violations' 
  AND COLUMN_NAME = 'image_url';

-- Step 3: Delete the failed migration record for V2
DELETE FROM flyway_schema_history WHERE version = '2' AND success = 0;

-- Step 4: If the column already exists, we can skip the migration
-- If the column doesn't exist, the migration will run again on next startup

-- Verify the fix
SELECT * FROM flyway_schema_history ORDER BY installed_rank;

