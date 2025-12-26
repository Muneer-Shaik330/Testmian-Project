-- =====================================================
-- Master Tables Setup Script
-- This script creates a new database and populates
-- all master/reference tables with initial data
-- =====================================================

-- Replace 'NEW_DATABASE_NAME' with your desired database name
-- Example: CREATE DATABASE IF NOT EXISTS quiz_app_new_db;
CREATE DATABASE IF NOT EXISTS NEW_DATABASE_NAME CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE NEW_DATABASE_NAME;

-- =====================================================
-- 1. AUTH METHODS
-- =====================================================
DROP TABLE IF EXISTS `auth_methods`;
CREATE TABLE `auth_methods` (
  `auth_method_id` bigint NOT NULL AUTO_INCREMENT,
  `method_key` varchar(50) NOT NULL,
  `display_name` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`auth_method_id`),
  UNIQUE KEY `method_key` (`method_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `auth_methods` (`method_key`, `display_name`) VALUES
('PASSWORD', 'Password Authentication'),
('MAGIC_LINK', 'Magic Link Authentication'),
('OAUTH', 'OAuth Authentication');

-- =====================================================
-- 2. DELIVERY STATUSES
-- =====================================================
DROP TABLE IF EXISTS `delivery_statuses`;
CREATE TABLE `delivery_statuses` (
  `delivery_status_id` bigint NOT NULL AUTO_INCREMENT,
  `status_key` varchar(50) NOT NULL,
  `display_name` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`delivery_status_id`),
  UNIQUE KEY `status_key` (`status_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `delivery_statuses` (`status_key`, `display_name`) VALUES
('PENDING', 'Delivery Pending'),
('SENT', 'Delivered Successfully'),
('DELIVERED', 'Delivered Successfully'),
('FAILED', 'Delivery Failed');

-- =====================================================
-- 3. DIFFICULTY LEVELS
-- =====================================================
DROP TABLE IF EXISTS `difficulty_levels`;
CREATE TABLE `difficulty_levels` (
  `difficulty_id` bigint NOT NULL AUTO_INCREMENT,
  `difficulty_key` varchar(50) NOT NULL,
  `display_name` varchar(50) NOT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`difficulty_id`),
  UNIQUE KEY `difficulty_key` (`difficulty_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `difficulty_levels` (`difficulty_key`, `display_name`, `created_at`) VALUES
('EASY', 'Easy', NOW()),
('MEDIUM', 'Medium', NOW()),
('HARD', 'Hard', NOW()),
('Hardest', 'Complex', NOW()),
('Very Easy', 'Easiest', NOW());

-- =====================================================
-- 4. INVITE STATUSES
-- =====================================================
DROP TABLE IF EXISTS `invite_statuses`;
CREATE TABLE `invite_statuses` (
  `invite_status_id` bigint NOT NULL AUTO_INCREMENT,
  `status_key` varchar(50) NOT NULL,
  `display_name` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`invite_status_id`),
  UNIQUE KEY `status_key` (`status_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `invite_statuses` (`status_key`, `display_name`) VALUES
('PENDING', 'Invitation Pending'),
('ACTIVATED', 'Invitation Activated'),
('EXPIRED', 'Invitation Expired');

-- =====================================================
-- 5. MAGIC LINK PURPOSES
-- =====================================================
DROP TABLE IF EXISTS `magic_link_purposes`;
CREATE TABLE `magic_link_purposes` (
  `purpose_id` bigint NOT NULL AUTO_INCREMENT,
  `purpose_key` varchar(50) NOT NULL,
  `description` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`purpose_id`),
  UNIQUE KEY `purpose_key` (`purpose_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `magic_link_purposes` (`purpose_key`, `description`) VALUES
('ACTIVATE_ADMIN', 'Admin activation'),
('LOGIN', 'User login'),
('REGISTRATION', 'User registration'),
('RESET_PASSWORD', 'Password reset'),
('INVITE', 'Admin invitation'),
('PASSWORD_RESET_REQUEST', 'Password reset request from admin'),
('QUIZ_ASSIGNMENT', 'Quiz Assignment');

-- =====================================================
-- 6. QUESTION TYPES
-- =====================================================
DROP TABLE IF EXISTS `question_types`;
CREATE TABLE `question_types` (
  `question_type_id` bigint NOT NULL AUTO_INCREMENT,
  `type_key` varchar(50) NOT NULL,
  `display_name` varchar(100) NOT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`question_type_id`),
  UNIQUE KEY `type_key` (`type_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `question_types` (`type_key`, `display_name`, `created_at`) VALUES
('MULTIPLE_CHOICE', 'Multiple Choice', NOW()),
('TRUE_FALSE', 'True/False', NOW()),
('SHORT_ANSWER', 'Short Answer', NOW()),
('ESSAY', 'Essay', NOW()),
('Fill in the blank', 'Fill in the blank', NOW()),
('mcq', 'MCQ', NOW());

-- =====================================================
-- 7. ROLES
-- =====================================================
DROP TABLE IF EXISTS `roles`;
CREATE TABLE `roles` (
  `role_id` bigint NOT NULL AUTO_INCREMENT,
  `role_name` varchar(50) NOT NULL,
  `description` text,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `created_by` bigint DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  `updated_by` bigint DEFAULT NULL,
  PRIMARY KEY (`role_id`),
  UNIQUE KEY `role_name` (`role_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `roles` (`role_name`, `description`, `created_at`) VALUES
('SUPERADMIN', 'Super Administrator with full access', NOW()),
('ADMIN', 'Administrator with management access', NOW()),
('CANDIDATE', 'Quiz candidate', NOW());

-- =====================================================
-- 8. USER STATUSES
-- =====================================================
DROP TABLE IF EXISTS `user_statuses`;
CREATE TABLE `user_statuses` (
  `status_id` bigint NOT NULL AUTO_INCREMENT,
  `status_key` varchar(50) NOT NULL,
  `display_name` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`status_id`),
  UNIQUE KEY `status_key` (`status_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `user_statuses` (`status_key`, `display_name`) VALUES
('INACTIVE', 'User Inactive'),
('ACTIVE', 'User Active'),
('SUSPENDED', 'User Suspended');

-- =====================================================
-- Script completed successfully!
-- =====================================================

