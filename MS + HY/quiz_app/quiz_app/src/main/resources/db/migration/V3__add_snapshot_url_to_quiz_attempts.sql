-- Migration: Add snapshot_url column to quiz_attempts table
-- This allows storing the initial verification snapshot captured before quiz start

-- Check if column exists before adding (idempotent migration)
SET @dbname = DATABASE();
SET @tablename = 'quiz_attempts';
SET @columnname = 'snapshot_url';
SET @preparedStatement = (SELECT IF(
  (
    SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
    WHERE
      (TABLE_SCHEMA = @dbname)
      AND (TABLE_NAME = @tablename)
      AND (COLUMN_NAME = @columnname)
  ) > 0,
  'SELECT 1',
  CONCAT('ALTER TABLE ', @tablename, ' ADD COLUMN ', @columnname, ' VARCHAR(500) NULL AFTER warning_count')
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

