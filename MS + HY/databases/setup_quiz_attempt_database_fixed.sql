-- Quiz Attempt Service Database Setup Script - FIXED VERSION
-- This script sets up the complete database environment for the Quiz Attempt Service

-- 1. Create the database
DROP DATABASE IF EXISTS quiz_attempt_violation_db;
CREATE DATABASE quiz_attempt_violation_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE quiz_attempt_violation_db;

-- 2. Source the FIXED complete schema
SOURCE quiz_attempt_service_fixed_schema.sql;

-- 3. Verify the setup
SELECT 'Database setup completed successfully!' as status;

-- 4. Show table structure for verification
SHOW TABLES;

-- 5. Show record counts in master data tables
SELECT 'Master Data Summary:' as section;
SELECT 'auto_submit_reasons' as table_name, COUNT(*) as record_count FROM auto_submit_reasons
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

-- 6. Verify core tables
SELECT 'Core Tables Summary:' as section;
SELECT 'quiz_attempts' as table_name, 0 as current_records FROM quiz_attempts WHERE 1=0
UNION ALL
SELECT 'attempt_answers', 0 FROM attempt_answers WHERE 1=0;