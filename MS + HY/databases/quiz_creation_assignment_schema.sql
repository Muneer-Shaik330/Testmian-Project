-- Quiz Creation and Assignment Service Database Schema
-- Database: quiz_creation_assignment_db

DROP DATABASE IF EXISTS quiz_creation_assignment_db;
CREATE DATABASE quiz_creation_assignment_db;
USE quiz_creation_assignment_db;

-- Master data tables (reference to external user IDs only)
DROP TABLE IF EXISTS difficulty_levels;
CREATE TABLE difficulty_levels (
  difficulty_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  difficulty_key VARCHAR(50) UNIQUE NOT NULL,
  display_name VARCHAR(50) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT NULL
);

DROP TABLE IF EXISTS assignment_statuses;
CREATE TABLE assignment_statuses (
  assignment_status_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  status_key VARCHAR(50) UNIQUE NOT NULL,
  display_name VARCHAR(100),
  description TEXT
);

DROP TABLE IF EXISTS delivery_statuses;
CREATE TABLE delivery_statuses (
  delivery_status_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  status_key VARCHAR(50) UNIQUE NOT NULL,
  display_name VARCHAR(100)
);

DROP TABLE IF EXISTS notification_types;
CREATE TABLE notification_types (
  notification_type_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  type_key VARCHAR(50) UNIQUE NOT NULL,
  display_name VARCHAR(100)
);

-- Quiz management tables (with user_id as foreign key reference to auth service)
DROP TABLE IF EXISTS quizzes;
CREATE TABLE quizzes (
  quiz_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  description TEXT,
  duration_minutes INT,
  difficulty_id BIGINT, -- Reference to difficulty_levels.difficulty_id
  created_by BIGINT NOT NULL, -- Reference to auth_question_bank_db.users.user_id
  is_active TINYINT(1) DEFAULT '1',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME,
  deleted_at DATETIME,
  updated_by BIGINT, -- Reference to auth_question_bank_db.users.user_id
  deleted_by BIGINT, -- Reference to auth_question_bank_db.users.user_id
  end_time DATETIME,
  start_time DATETIME,
  FOREIGN KEY (difficulty_id) REFERENCES difficulty_levels(difficulty_id)
);

-- Quiz questions table (references question_id from auth service)
DROP TABLE IF EXISTS quiz_questions;
CREATE TABLE quiz_questions (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  quiz_id BIGINT NOT NULL,
  question_id BIGINT NOT NULL, -- Reference to auth_question_bank_db.questions.question_id
  marks FLOAT DEFAULT '1',
  question_order INT,
  deleted_at DATETIME,
  deleted_by BIGINT, -- Reference to auth_question_bank_db.users.user_id
  FOREIGN KEY (quiz_id) REFERENCES quizzes(quiz_id)
  -- Note: No foreign key to questions table to maintain service independence
);

-- Quiz assignment tables (references candidate_id from auth service)
DROP TABLE IF EXISTS quiz_assignments;
CREATE TABLE quiz_assignments (
  assignment_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  quiz_id BIGINT NOT NULL,
  candidate_id BIGINT NOT NULL, -- Reference to auth_question_bank_db.users.user_id
  unique_link VARCHAR(255) UNIQUE NOT NULL,
  expires_at DATETIME,
  assignment_status_id BIGINT DEFAULT '1',
  assigned_by BIGINT, -- Reference to auth_question_bank_db.users.user_id
  assigned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME,
  deleted_at DATETIME,
  updated_by BIGINT, -- Reference to auth_question_bank_db.users.user_id
  deleted_by BIGINT, -- Reference to auth_question_bank_db.users.user_id
  status ENUM('Assigned','Started','Completed','Auto-Submitted','Expired') DEFAULT 'Assigned',
  FOREIGN KEY (quiz_id) REFERENCES quizzes(quiz_id),
  FOREIGN KEY (assignment_status_id) REFERENCES assignment_statuses(assignment_status_id)
);

-- Common audit and notification tables
DROP TABLE IF EXISTS notifications;
CREATE TABLE notifications (
  notification_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  recipient_id BIGINT NOT NULL, -- Reference to auth_question_bank_db.users.user_id (no foreign key for microservices independence)
  notification_type_id BIGINT NOT NULL,
  message TEXT,
  delivery_status_id BIGINT DEFAULT '1',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (notification_type_id) REFERENCES notification_types(notification_type_id),
  FOREIGN KEY (delivery_status_id) REFERENCES delivery_statuses(delivery_status_id)
);

DROP TABLE IF EXISTS audit_logs;
CREATE TABLE audit_logs (
  log_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT, -- Reference to auth_question_bank_db.users.user_id
  role VARCHAR(50) NOT NULL,
  action_type VARCHAR(100) NOT NULL,
  entity_type VARCHAR(100),
  entity_id BIGINT,
  description TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  ip_address VARCHAR(50),
  device_info VARCHAR(255),
  module_name VARCHAR(255),
  new_value VARCHAR(255),
  old_value VARCHAR(255),
  session_id VARCHAR(255),
  severity VARCHAR(255)
);

-- Insert master data
INSERT INTO difficulty_levels (difficulty_key, display_name) VALUES
('EASY', 'Easy'),
('MEDIUM', 'Medium'),
('HARD', 'Hard'),
('VERY_EASY', 'Very Easy'),
('VERY_HARD', 'Very Hard');

INSERT INTO assignment_statuses (status_key, display_name, description) VALUES
('ASSIGNED', 'Quiz Assigned', 'Quiz assigned to candidate'),
('STARTED', 'Quiz Started', 'Candidate has started the quiz'),
('COMPLETED', 'Quiz Completed', 'Quiz completed successfully'),
('AUTO_SUBMITTED', 'Auto Submitted', 'Quiz auto-submitted due to timeout/violations'),
('EXPIRED', 'Assignment Expired', 'Quiz link has expired');

INSERT INTO delivery_statuses (status_key, display_name) VALUES
('PENDING', 'Delivery Pending'),
('SENT', 'Delivered Successfully'),
('DELIVERED', 'Delivered Successfully'),
('FAILED', 'Delivery Failed');

INSERT INTO notification_types (type_key, display_name) VALUES
('QUIZ_ASSIGNED', 'Quiz Assignment Notification'),
('QUIZ_STARTED', 'Quiz Started Notification'),
('QUIZ_COMPLETED', 'Quiz Completion Notification');