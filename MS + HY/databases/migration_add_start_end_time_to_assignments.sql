-- Migration: Add start_time and end_time to quiz_assignments, remove expired_at and status
-- Date: 2025-11-21
-- Description: Replace expiration logic with start/end time window

-- Step 1: Add new columns
ALTER TABLE quiz_assignments 
ADD COLUMN start_time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN end_time TIMESTAMP NOT NULL DEFAULT DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 7 DAY);

-- Step 2: Migrate existing data (if any)
-- Set start_time to assigned_at and end_time to expires_at if exists, otherwise 7 days from assigned_at
UPDATE quiz_assignments 
SET 
    start_time = COALESCE(assigned_at, CURRENT_TIMESTAMP),
    end_time = COALESCE(expires_at, DATE_ADD(COALESCE(assigned_at, CURRENT_TIMESTAMP), INTERVAL 7 DAY))
WHERE start_time IS NULL OR end_time IS NULL;

-- Step 3: Add constraint to ensure end_time > start_time
ALTER TABLE quiz_assignments 
ADD CONSTRAINT chk_end_after_start CHECK (end_time > start_time);

-- Step 4: Add index for fast filtering
CREATE INDEX idx_quiz_assignments_time_window ON quiz_assignments(start_time, end_time);

-- Step 5: Remove old columns
ALTER TABLE quiz_assignments 
DROP COLUMN expires_at,
DROP COLUMN status;

-- Step 6: Remove assignment_status_id foreign key and column if exists
-- Note: Check if this column exists before running
-- ALTER TABLE quiz_assignments DROP FOREIGN KEY IF EXISTS quiz_assignments_ibfk_2;
-- ALTER TABLE quiz_assignments DROP COLUMN IF EXISTS assignment_status_id;

-- Verification query
-- SELECT assignment_id, quiz_id, candidate_id, start_time, end_time, assigned_at 
-- FROM quiz_assignments LIMIT 10;

