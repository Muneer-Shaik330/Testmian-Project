-- Quiz Policy Duplicate Prevention Migration
-- This script addresses the issue of multiple quiz policies per quiz_id
-- Migration Date: 2025-11-15
-- Application: quiz-attempt-service

-- Step 1: Identify duplicate policies (if any exist)
-- This helps us understand the scope of the problem
SELECT quiz_id, COUNT(*) as policy_count
FROM quiz_policies 
GROUP BY quiz_id 
HAVING COUNT(*) > 1;

-- Step 2: Clean up existing duplicates
-- Keep only the most recently created policy for each quiz_id
-- Delete the older ones to prevent data loss

-- Create a temporary table with the policies we want to keep
CREATE TEMPORARY TABLE policies_to_keep AS
SELECT MAX(policy_id) as keep_policy_id
FROM quiz_policies 
GROUP BY quiz_id;

-- Delete all policies not in the keep list
DELETE FROM quiz_policies 
WHERE policy_id NOT IN (SELECT keep_policy_id FROM policies_to_keep);

-- Step 3: Add unique constraint to prevent future duplicates
-- This ensures data integrity at the database level
ALTER TABLE quiz_policies 
ADD CONSTRAINT unique_quiz_policy 
UNIQUE KEY uk_quiz_id (quiz_id);

-- Step 4: Verify the fix
SELECT 
    quiz_id, 
    COUNT(*) as policy_count
FROM quiz_policies 
GROUP BY quiz_id 
HAVING COUNT(*) > 1;

-- Expected result: Empty result set (no duplicates)

-- Step 5: Add helpful comments for future reference
ALTER TABLE quiz_policies 
COMMENT = 'One policy per quiz_id constraint enforced by uk_quiz_id unique key';

-- Migration complete - quiz policies now have 1:1 relationship with quizzes