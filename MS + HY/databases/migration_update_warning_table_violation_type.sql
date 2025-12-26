-- Migration: Update Warning Table - Replace violation_id with violation_type_id
-- This migration modifies the quiz_warnings table structure

USE quiz_attempt_violation_db;

-- ============================================
-- PART 2: Modify Warning Table Structure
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

-- ============================================
-- Data Migration (Optional - if you have existing data)
-- ============================================

-- If you have existing warnings with violation_id, you can migrate them:
-- This assumes violations table has violation_type_id that we can use
-- UPDATE quiz_warnings w
-- INNER JOIN quiz_violations v ON w.violation_id = v.violation_id
-- SET w.violation_type_id = v.violation_type_id
-- WHERE w.violation_id IS NOT NULL;

-- ============================================
-- Verification Queries
-- ============================================

-- Verify quiz_warnings structure
SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = 'quiz_attempt_violation_db' 
  AND TABLE_NAME = 'quiz_warnings'
ORDER BY ORDINAL_POSITION;

-- Verify violation_type_id column exists
SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = 'quiz_attempt_violation_db' 
  AND TABLE_NAME = 'quiz_warnings'
  AND COLUMN_NAME = 'violation_type_id';

-- Verify violation_id column is removed
SELECT COUNT(*) as column_exists
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = 'quiz_attempt_violation_db' 
  AND TABLE_NAME = 'quiz_warnings'
  AND COLUMN_NAME = 'violation_id';

