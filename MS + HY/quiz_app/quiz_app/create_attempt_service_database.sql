-- Quiz Attempt and Violation Service Database Schema
-- Database: quiz_attempt_violation_db

-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS quiz_attempt_violation_db;
USE quiz_attempt_violation_db;

-- Quiz Attempts Table
CREATE TABLE IF NOT EXISTS quiz_attempts (
    attempt_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    assignment_id BIGINT NOT NULL,
    candidate_id BIGINT NOT NULL,
    start_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    end_time TIMESTAMP NULL,
    total_score DOUBLE NULL,
    auto_submitted BOOLEAN DEFAULT FALSE,
    violation_count INT DEFAULT 0,
    warning_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_assignment_candidate (assignment_id, candidate_id),
    INDEX idx_candidate_active (candidate_id, end_time),
    INDEX idx_attempt_status (assignment_id, end_time)
);

-- Attempt Answers Table  
CREATE TABLE IF NOT EXISTS attempt_answers (
    answer_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    attempt_id BIGINT NOT NULL,
    question_id BIGINT NOT NULL,
    selected_option_id BIGINT NULL,
    is_correct BOOLEAN DEFAULT FALSE,
    marks_obtained FLOAT NULL,
    answered_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    
    INDEX idx_attempt_question (attempt_id, question_id),
    INDEX idx_question_answered (attempt_id, is_correct),
    INDEX idx_attempt_answers (attempt_id)
);

-- Common Tables (shared with other services for audit and notifications)

-- Audit Logs Table (Common)
CREATE TABLE IF NOT EXISTS audit_logs (
    log_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NULL,
    role VARCHAR(50) NOT NULL,
    action_type VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NULL,
    entity_id BIGINT NULL,
    description TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip_address VARCHAR(50) NULL,
    device_info VARCHAR(255) NULL,
    module_name VARCHAR(255) NULL,
    new_value VARCHAR(255) NULL,
    old_value VARCHAR(255) NULL,
    session_id VARCHAR(255) NULL,
    severity VARCHAR(255) NULL,
    
    INDEX idx_user_logs (user_id),
    INDEX idx_action_logs (action_type),
    INDEX idx_entity_logs (entity_type, entity_id),
    INDEX idx_module_logs (module_name)
);

-- Notifications Table (Common)
CREATE TABLE IF NOT EXISTS notifications (
    notification_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    recipient_id BIGINT NOT NULL,
    notification_type_id BIGINT NOT NULL,
    message TEXT NULL,
    delivery_status_id INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_recipient_notifications (recipient_id),
    INDEX idx_type_notifications (notification_type_id),
    INDEX idx_delivery_status (delivery_status_id)
);

-- Notification Types Table (Common)
CREATE TABLE IF NOT EXISTS notification_types (
    notification_type_id INT AUTO_INCREMENT PRIMARY KEY,
    type_key VARCHAR(50) NOT NULL,
    display_name VARCHAR(100) NULL,
    
    UNIQUE KEY unique_type_key (type_key)
);

-- Delivery Statuses Table (Common)
CREATE TABLE IF NOT EXISTS delivery_statuses (
    delivery_status_id INT AUTO_INCREMENT PRIMARY KEY,
    status_key VARCHAR(50) NOT NULL,
    display_name VARCHAR(100) NULL,
    
    UNIQUE KEY unique_status_key (status_key)
);

-- Insert common reference data

-- Insert notification types
INSERT IGNORE INTO notification_types (type_key, display_name) VALUES
('QUIZ_ASSIGNED', 'Quiz Assignment Notification'),
('QUIZ_COMPLETED', 'Quiz Completion Notification'),
('QUIZ_AUTO_SUBMITTED', 'Quiz Auto-Submitted Notification'),
('VIOLATION_WARNING', 'Violation Warning'),
('QUIZ_STARTED', 'Quiz Started Notification'),
('SYSTEM_ALERT', 'System Alert');

-- Insert delivery statuses
INSERT IGNORE INTO delivery_statuses (status_key, display_name) VALUES
('PENDING', 'Delivery Pending'),
('SENT', 'Delivered Successfully'),
('DELIVERED', 'Delivered Successfully'),
('FAILED', 'Delivery Failed');