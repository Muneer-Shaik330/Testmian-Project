-- Manual Flyway Repair Script
-- Run this in MySQL if automatic repair doesn't work

USE quiz_attempt_violation_db;

-- Check current Flyway schema history
SELECT * FROM flyway_schema_history ORDER BY installed_rank;

-- Delete the failed migration record for V2
DELETE FROM flyway_schema_history WHERE version = '2' AND success = 0;

-- If the column already exists, mark V2 as successful manually
-- First check if image_url column exists
SELECT COUNT(*) as column_exists 
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_SCHEMA = 'quiz_attempt_violation_db' 
  AND TABLE_NAME = 'quiz_violations' 
  AND COLUMN_NAME = 'image_url';

-- If column exists, insert a success record for V2
-- (Adjust the checksum and other values based on your actual migration)
INSERT INTO flyway_schema_history 
(installed_rank, version, description, type, script, checksum, installed_by, installed_on, execution_time, success)
SELECT 
  COALESCE(MAX(installed_rank), 0) + 1,
  '2',
  'add image url to violations',
  'SQL',
  'V2__add_image_url_to_violations.sql',
  0, -- Set to 0 or actual checksum
  USER(),
  NOW(),
  0,
  1
FROM flyway_schema_history
WHERE NOT EXISTS (
  SELECT 1 FROM flyway_schema_history WHERE version = '2' AND success = 1
);

