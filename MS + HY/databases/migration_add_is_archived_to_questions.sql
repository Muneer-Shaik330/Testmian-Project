-- Migration: Add is_archived column to questions table
-- This allows questions to be marked as archived while still being usable in existing quiz assignments

-- Add is_archived column to questions table (if it doesn't exist)
ALTER TABLE questions 
ADD COLUMN IF NOT EXISTS is_archived TINYINT(1) DEFAULT 0;

-- Update existing soft-deleted questions to be marked as archived
UPDATE questions 
SET is_archived = 1 
WHERE deleted_at IS NOT NULL AND is_archived = 0;

-- Add index for better query performance
CREATE INDEX IF NOT EXISTS idx_questions_is_archived ON questions(is_archived);

