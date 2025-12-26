-- Migration: Add image_url column to quiz_violations table
-- This allows storing snapshot images for proctoring violations

-- Check if column exists before adding (idempotent migration)
SET @dbname = DATABASE();
SET @tablename = 'quiz_violations';
SET @columnname = 'image_url';
SET @preparedStatement = (SELECT IF(
  (
    SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
    WHERE
      (TABLE_SCHEMA = @dbname)
      AND (TABLE_NAME = @tablename)
      AND (COLUMN_NAME = @columnname)
  ) > 0,
  'SELECT 1',
  CONCAT('ALTER TABLE ', @tablename, ' ADD COLUMN ', @columnname, ' VARCHAR(500) NULL AFTER violation_description')
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

-- Add new violation types for proctoring
INSERT IGNORE INTO policy_violation_types (violation_key, display_name, description, severity_id) VALUES
('INITIAL_SNAPSHOT', 'Initial Snapshot', 'Initial webcam snapshot captured before quiz start', 1),
('WEBCAM_SNAPSHOT', 'Webcam Snapshot', 'Periodic webcam snapshot during quiz', 1),
('WEBCAM_DISABLED', 'Webcam Disabled', 'Candidate disabled or blocked webcam during quiz', 3),
('NOISE_DETECTED', 'Noise Detected', 'External noise detected via microphone', 2),
('MIC_DISCONNECTED', 'Microphone Disconnected', 'Microphone disabled or disconnected during quiz', 3);

