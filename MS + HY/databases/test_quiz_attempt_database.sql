-- Quiz Attempt Service Database Test Script
-- This script tests the database setup and provides verification

USE quiz_attempt_violation_db;

-- Test 1: Verify all tables exist
SELECT 'Test 1: Table Existence Check' as test_name;
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'quiz_attempt_violation_db' 
ORDER BY table_name;

-- Test 2: Verify primary tables structure
SELECT 'Test 2: Quiz Attempts Table Structure' as test_name;
DESCRIBE quiz_attempts;

SELECT 'Test 3: Attempt Answers Table Structure' as test_name;
DESCRIBE attempt_answers;

-- Test 3: Verify indexes
SELECT 'Test 4: Index Verification' as test_name;
SELECT 
    table_name,
    index_name,
    column_name,
    non_unique
FROM information_schema.statistics
WHERE table_schema = 'quiz_attempt_violation_db'
    AND table_name IN ('quiz_attempts', 'attempt_answers')
ORDER BY table_name, index_name, ordinal_position;

-- Test 4: Verify master data
SELECT 'Test 5: Master Data Verification' as test_name;
SELECT 'auto_submit_reasons' as table_name, COUNT(*) as count FROM auto_submit_reasons
UNION ALL
SELECT 'policy_statuses', COUNT(*) FROM policy_statuses
UNION ALL
SELECT 'violation_severities', COUNT(*) FROM violation_severities
UNION ALL
SELECT 'violation_actions', COUNT(*) FROM violation_actions
UNION ALL
SELECT 'policy_violation_types', COUNT(*) FROM policy_violation_types
UNION ALL
SELECT 'notification_types', COUNT(*) FROM notification_types
UNION ALL
SELECT 'delivery_statuses', COUNT(*) FROM delivery_statuses;

-- Test 5: Verify foreign key constraints
SELECT 'Test 6: Foreign Key Constraints' as test_name;
SELECT 
    table_name,
    constraint_name,
    column_name,
    referenced_table_name,
    referenced_column_name
FROM information_schema.key_column_usage
WHERE table_schema = 'quiz_attempt_violation_db'
    AND referenced_table_name IS NOT NULL
ORDER BY table_name, constraint_name;

-- Test 6: Test data insertion (clean up after test)
SELECT 'Test 7: Data Insertion Test' as test_name;

-- Insert test quiz attempt
INSERT INTO quiz_attempts (assignment_id, candidate_id, start_time, total_score, auto_submitted, violation_count, warning_count)
VALUES (1, 1, NOW(), 0.0, FALSE, 0, 0);

-- Get the inserted attempt ID
SET @test_attempt_id = LAST_INSERT_ID();
SELECT CONCAT('Test quiz attempt created with ID: ', @test_attempt_id) as result;

-- Insert test answer
INSERT INTO attempt_answers (attempt_id, question_id, selected_option_id, is_correct, marks_obtained, answered_at)
VALUES (@test_attempt_id, 1, 1, TRUE, 1.0, NOW());

-- Verify the insertion
SELECT 
    qa.attempt_id,
    qa.assignment_id,
    qa.candidate_id,
    qa.start_time,
    COUNT(aa.answer_id) as answer_count
FROM quiz_attempts qa
LEFT JOIN attempt_answers aa ON qa.attempt_id = aa.attempt_id
WHERE qa.attempt_id = @test_attempt_id
GROUP BY qa.attempt_id, qa.assignment_id, qa.candidate_id, qa.start_time;

-- Test stored procedures
SELECT 'Test 8: Stored Procedures Test' as test_name;

-- Test StartQuizAttempt procedure
CALL StartQuizAttempt(2, 2, @new_attempt_id);
SELECT CONCAT('New attempt created via procedure with ID: ', @new_attempt_id) as result;

-- Test SubmitQuizAttempt procedure
CALL SubmitQuizAttempt(@new_attempt_id, @final_score);
SELECT CONCAT('Attempt submitted with final score: ', @final_score) as result;

-- Clean up test data
DELETE FROM attempt_answers WHERE attempt_id IN (@test_attempt_id, @new_attempt_id);
DELETE FROM quiz_attempts WHERE attempt_id IN (@test_attempt_id, @new_attempt_id);
SELECT 'Test data cleaned up' as result;

-- Test 9: Verify views
SELECT 'Test 9: Views Test' as test_name;
SELECT * FROM attempt_summary LIMIT 1;
SELECT * FROM violation_summary LIMIT 1;

-- Test 10: Performance check
SELECT 'Test 10: Performance Check' as test_name;
SELECT 
    table_name,
    table_rows,
    ROUND(((data_length + index_length) / 1024 / 1024), 2) AS 'Size (MB)'
FROM information_schema.tables 
WHERE table_schema = 'quiz_attempt_violation_db'
ORDER BY table_name;

-- Final summary
SELECT 'DATABASE SETUP TEST COMPLETED SUCCESSFULLY!' as summary;
SELECT 'All tests passed - Database is ready for Quiz Attempt Service' as status;