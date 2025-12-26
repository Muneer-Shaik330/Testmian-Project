-- =====================================================
-- Quiz Attempt Service - Master Tables Setup
-- Database: quiz_attempt_violation_db
-- =====================================================

CREATE DATABASE IF NOT EXISTS quiz_attempt_violation_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE quiz_attempt_violation_db;

-- =====================================================
-- 1. AUTO SUBMIT REASONS
-- =====================================================
DROP TABLE IF EXISTS `auto_submit_reasons`;
CREATE TABLE `auto_submit_reasons` (
  `reason_id` bigint NOT NULL AUTO_INCREMENT,
  `display_name` varchar(255) NOT NULL COMMENT 'Human-readable reason name',
  `reason_key` varchar(100) UNIQUE NOT NULL COMMENT 'System key for the reason',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`reason_id`),
  UNIQUE KEY `reason_key` (`reason_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Reasons for auto-submitting quizzes';

INSERT INTO `auto_submit_reasons` (`reason_key`, `display_name`, `created_at`) VALUES
('TIME_EXPIRED', 'Quiz time expired', NOW()),
('MAX_VIOLATIONS', 'Maximum violations reached', NOW()),
('FULLSCREEN_EXIT', 'Fullscreen mode exited', NOW()),
('TAB_SWITCH', 'Tab switch detected', NOW());

-- =====================================================
-- 2. POLICY STATUSES
-- =====================================================
DROP TABLE IF EXISTS `policy_statuses`;
CREATE TABLE `policy_statuses` (
  `policy_status_id` bigint NOT NULL AUTO_INCREMENT,
  `display_name` varchar(255) NOT NULL COMMENT 'Human-readable status name',
  `status_key` varchar(100) UNIQUE NOT NULL COMMENT 'System key for the status',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`policy_status_id`),
  UNIQUE KEY `status_key` (`status_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Quiz policy compliance statuses';

INSERT INTO `policy_statuses` (`status_key`, `display_name`, `created_at`) VALUES
('ACTIVE', 'Policy Active', NOW()),
('INACTIVE', 'Policy Inactive', NOW()),
('SUSPENDED', 'Policy Suspended', NOW());

-- =====================================================
-- 3. VIOLATION SEVERITIES
-- =====================================================
DROP TABLE IF EXISTS `violation_severities`;
CREATE TABLE `violation_severities` (
  `severity_id` bigint NOT NULL AUTO_INCREMENT,
  `display_name` varchar(255) NOT NULL COMMENT 'Human-readable severity name',
  `severity_key` varchar(100) UNIQUE NOT NULL COMMENT 'System key for severity level',
  `description` TEXT COMMENT 'Description of this severity level',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`severity_id`),
  UNIQUE KEY `severity_key` (`severity_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Severity levels for policy violations';

INSERT INTO `violation_severities` (`severity_key`, `display_name`, `description`, `created_at`) VALUES
('LOW', 'Low Severity', 'Minor violation that requires attention', NOW()),
('MEDIUM', 'Medium Severity', 'Moderate violation that may affect quiz integrity', NOW()),
('HIGH', 'High Severity', 'Serious violation that significantly affects quiz integrity', NOW()),
('CRITICAL', 'Critical Severity', 'Critical violation that requires immediate action and may result in auto-submit', NOW());

-- =====================================================
-- 4. POLICY VIOLATION TYPES
-- =====================================================
DROP TABLE IF EXISTS `policy_violation_types`;
CREATE TABLE `policy_violation_types` (
  `violation_type_id` bigint NOT NULL AUTO_INCREMENT,
  `violation_key` varchar(100) UNIQUE NOT NULL COMMENT 'System key for violation type',
  `display_name` varchar(255) NOT NULL COMMENT 'Human-readable violation name',
  `description` TEXT COMMENT 'Description of this violation type',
  `severity_id` bigint NOT NULL COMMENT 'Reference to violation_severities',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`violation_type_id`),
  UNIQUE KEY `violation_key` (`violation_key`),
  KEY `severity_id` (`severity_id`),
  CONSTRAINT `policy_violation_types_ibfk_1` FOREIGN KEY (`severity_id`) REFERENCES `violation_severities` (`severity_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Types of policy violations that can occur during quiz attempts';

INSERT INTO `policy_violation_types` (`violation_key`, `display_name`, `description`, `severity_id`, `created_at`) VALUES
('FULL_SCREEN_EXIT', 'Full Screen Exit', 'Candidate exited full screen mode', 
 (SELECT severity_id FROM violation_severities WHERE severity_key = 'CRITICAL'), NOW()),
('ALT_TAB', 'Alt+Tab Detected', 'Candidate switched tabs using Alt+Tab', 
 (SELECT severity_id FROM violation_severities WHERE severity_key = 'MEDIUM'), NOW()),
('TAB_SWITCH', 'Tab Switch', 'Candidate switched to another browser tab', 
 (SELECT severity_id FROM violation_severities WHERE severity_key = 'HIGH'), NOW()),
('CAMERA_DISCONNECTED', 'Camera Disconnected', 'Camera was disconnected during quiz', 
 (SELECT severity_id FROM violation_severities WHERE severity_key = 'HIGH'), NOW()),
('MULTIPLE_FACES', 'Multiple Faces Detected', 'Multiple faces detected in camera feed', 
 (SELECT severity_id FROM violation_severities WHERE severity_key = 'CRITICAL'), NOW()),
('NO_FACE', 'No Face Detected', 'No face detected in camera feed', 
 (SELECT severity_id FROM violation_severities WHERE severity_key = 'MEDIUM'), NOW());

-- =====================================================
-- Script completed successfully!
-- =====================================================

