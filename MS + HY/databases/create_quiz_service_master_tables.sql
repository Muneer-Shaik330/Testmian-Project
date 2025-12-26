-- =====================================================
-- Quiz Service - Master Tables Setup
-- Database: quiz_service_db (or your quiz service database name)
-- =====================================================

-- Replace 'quiz_service_db' with your actual quiz service database name
CREATE DATABASE IF NOT EXISTS quiz_service_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE quiz_service_db;

-- =====================================================
-- Note: Quiz Service typically doesn't need all master tables
-- Only include tables that are referenced by quiz service entities
-- =====================================================

-- If quiz service needs any master tables, add them here
-- For example, if quiz service has its own status/enum tables:

-- Example: Quiz Status Types (if needed)
-- DROP TABLE IF EXISTS `quiz_statuses`;
-- CREATE TABLE `quiz_statuses` (
--   `status_id` bigint NOT NULL AUTO_INCREMENT,
--   `status_key` varchar(50) NOT NULL,
--   `display_name` varchar(100) DEFAULT NULL,
--   PRIMARY KEY (`status_id`),
--   UNIQUE KEY `status_key` (`status_key`)
-- ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
-- 
-- INSERT INTO `quiz_statuses` (`status_key`, `display_name`) VALUES
-- ('ACTIVE', 'Quiz Active'),
-- ('INACTIVE', 'Quiz Inactive'),
-- ('DRAFT', 'Quiz Draft');

-- =====================================================
-- Script completed!
-- Add any quiz-service-specific master tables above
-- =====================================================

