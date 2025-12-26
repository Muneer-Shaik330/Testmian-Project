-- Add indexes for optimized question search queries
-- These indexes significantly improve search performance

-- Index on question_text for text search
CREATE INDEX IF NOT EXISTS idx_questions_question_text ON questions(question_text(255));

-- Index on deleted_at and is_active for filtering active questions
CREATE INDEX IF NOT EXISTS idx_questions_deleted_active ON questions(deleted_at, is_active);

-- Composite index for common query patterns (deleted_at, is_active, question_text)
CREATE INDEX IF NOT EXISTS idx_questions_search_composite ON questions(deleted_at, is_active, question_text(100));

-- Index on category_id for category-based searches
CREATE INDEX IF NOT EXISTS idx_questions_category_id ON questions(category_id);

-- Index on difficulty_id for difficulty-based searches
CREATE INDEX IF NOT EXISTS idx_questions_difficulty_id ON questions(difficulty_id);

-- Index on question_type_id for type-based searches
CREATE INDEX IF NOT EXISTS idx_questions_type_id ON questions(question_type_id);

-- Index on question_id for ID-based searches
CREATE INDEX IF NOT EXISTS idx_questions_question_id ON questions(question_id);

