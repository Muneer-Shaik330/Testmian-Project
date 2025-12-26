-- =====================================================
-- Simple Truncate Script (No Verification)
-- Quick script to delete all data from non-master tables
-- =====================================================

USE auth_question_bank_db;

SET FOREIGN_KEY_CHECKS = 0;

TRUNCATE TABLE `sessions`;
TRUNCATE TABLE `magic_links`;
TRUNCATE TABLE `question_options`;
TRUNCATE TABLE `questions`;
TRUNCATE TABLE `question_categories`;
TRUNCATE TABLE `users`;

SET FOREIGN_KEY_CHECKS = 1;

-- Done! All non-master tables are now empty and AUTO_INCREMENT reset to 1

