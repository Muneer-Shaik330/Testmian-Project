-- Quiz Attempt and Violation Service Database Schema
-- Database: quiz_attempt_violation_db

DROP DATABASE IF EXISTS quiz_attempt_violation_db;
CREATE DATABASE quiz_attempt_violation_db;
USE quiz_attempt_violation_db;

-- Master data tables
DROP TABLE IF EXISTS auto_submit_reasons;
CREATE TABLE auto_submit_reasons (
  reason_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  display_name VARCHAR(255),
  reason_key VARCHAR(255) UNIQUE NOT NULL
);

DROP TABLE IF EXISTS policy_statuses;
CREATE TABLE policy_statuses (
  policy_status_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  display_name VARCHAR(255),
  status_key VARCHAR(255) UNIQUE NOT NULL
);

DROP TABLE IF EXISTS policy_violation_types;
CREATE TABLE policy_violation_types (
  violation_type_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  description TEXT,
  display_name VARCHAR(255),
  violation_key VARCHAR(255) UNIQUE NOT NULL,
  severity_id BIGINT
);

DROP TABLE IF EXISTS violation_actions;
CREATE TABLE violation_actions (
  action_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  action_key VARCHAR(255) UNIQUE NOT NULL,
  display_name VARCHAR(255)
);

DROP TABLE IF EXISTS violation_severities;
CREATE TABLE violation_severities (
  severity_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  display_name VARCHAR(255),
  severity_key VARCHAR(255) UNIQUE NOT NULL,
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

-- Quiz attempts and scoring (references from other services)
DROP TABLE IF EXISTS quiz_attempts;
CREATE TABLE quiz_attempts (
  attempt_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  assignment_id BIGINT NOT NULL, -- Reference to quiz_creation_assignment_db.quiz_assignments.assignment_id
  session_id BIGINT,
  start_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  end_time DATETIME,
  total_score FLOAT,
  auto_submitted TINYINT(1) DEFAULT '0',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME,
  violation_count INT DEFAULT '0',
  warning_count INT DEFAULT '0',
  auto_submit_reason_id BIGINT,
  policy_status_id BIGINT DEFAULT '1',
  FOREIGN KEY (auto_submit_reason_id) REFERENCES auto_submit_reasons(reason_id),
  FOREIGN KEY (policy_status_id) REFERENCES policy_statuses(policy_status_id)
  -- Note: No foreign key to assignment_id to maintain service independence
);

-- Attempt answers (references question_id from auth service)
DROP TABLE IF EXISTS attempt_answers;
CREATE TABLE attempt_answers (
  answer_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  attempt_id BIGINT NOT NULL,
  question_id BIGINT NOT NULL, -- Reference to auth_question_bank_db.questions.question_id
  selected_option_id BIGINT, -- Reference to auth_question_bank_db.question_options.option_id
  is_correct TINYINT(1),
  marks_obtained FLOAT,
  answered_at DATETIME,
  FOREIGN KEY (attempt_id) REFERENCES quiz_attempts(attempt_id)
  -- Note: No foreign key to questions/options tables to maintain service independence
);

-- Quiz violations and warnings
DROP TABLE IF EXISTS quiz_violations;
CREATE TABLE quiz_violations (
  violation_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  device_info VARCHAR(255),
  ip_address VARCHAR(255),
  is_critical TINYINT(1) DEFAULT '0',
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
  violation_description TEXT,
  attempt_id BIGINT NOT NULL,
  candidate_id BIGINT NOT NULL, -- Reference to auth_question_bank_db.users.user_id
  handled_action_id BIGINT,
  violation_type_id BIGINT NOT NULL,
  FOREIGN KEY (attempt_id) REFERENCES quiz_attempts(attempt_id),
  FOREIGN KEY (handled_action_id) REFERENCES violation_actions(action_id),
  FOREIGN KEY (violation_type_id) REFERENCES policy_violation_types(violation_type_id)
  -- Note: No foreign key to candidate_id to maintain service independence
);

DROP TABLE IF EXISTS quiz_warnings;
CREATE TABLE quiz_warnings (
  warning_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  is_final_warning TINYINT(1) DEFAULT '0',
  message TEXT NOT NULL,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
  warning_number INT NOT NULL,
  attempt_id BIGINT NOT NULL,
  candidate_id BIGINT NOT NULL, -- Reference to auth_question_bank_db.users.user_id
  violation_id BIGINT,
  FOREIGN KEY (attempt_id) REFERENCES quiz_attempts(attempt_id),
  FOREIGN KEY (violation_id) REFERENCES quiz_violations(violation_id)
  -- Note: No foreign key to candidate_id to maintain service independence
);

-- Quiz policies
DROP TABLE IF EXISTS quiz_policies;
CREATE TABLE quiz_policies (
  policy_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  auto_submit_on_multi_device TINYINT(1) DEFAULT '1',
  auto_submit_on_timer_expiry TINYINT(1) DEFAULT '1',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  max_warnings_before_auto_submit INT DEFAULT '3',
  updated_at DATETIME,
  created_by BIGINT,
  quiz_id BIGINT NOT NULL
);
-- No foreign keys to maintain service independence between databases

-- Scores
DROP TABLE IF EXISTS scores;
CREATE TABLE scores (
  score_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  attempt_id BIGINT NOT NULL,
  category_id BIGINT, -- Reference to auth_question_bank_db.question_categories.category_id
  candidate_id BIGINT NOT NULL, -- Reference to auth_question_bank_db.users.user_id
  candidate_name VARCHAR(150),
  total_questions INT,
  correct_answers INT,
  score FLOAT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  created_by BIGINT, -- Reference to auth_question_bank_db.users.user_id
  FOREIGN KEY (attempt_id) REFERENCES quiz_attempts(attempt_id)
  -- Note: No foreign keys to candidate_id or question_categories to maintain service independence
);

-- Common audit and notification tables
DROP TABLE IF EXISTS notifications;
CREATE TABLE notifications (
  notification_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  recipient_id BIGINT NOT NULL, -- Reference to auth_question_bank_db.users.user_id
  notification_type_id BIGINT NOT NULL,
  message TEXT,
  delivery_status_id BIGINT DEFAULT '1',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (notification_type_id) REFERENCES notification_types(notification_type_id),
  FOREIGN KEY (delivery_status_id) REFERENCES delivery_statuses(delivery_status_id)
  -- Note: No foreign key to recipient_id to maintain service independence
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
INSERT INTO auto_submit_reasons (display_name, reason_key) VALUES 
('Time Expired', 'TIME_UP'),
('Maximum Violations', 'MAX_VIOLATIONS'),
('System Error', 'SYSTEM_ERROR');

INSERT INTO policy_statuses (display_name, status_key) VALUES 
('Active', 'Active'),
('Suspended', 'Suspended'),
('Violated', 'Violated');

INSERT INTO violation_severities (display_name, severity_key, description) VALUES 
('Low', 'LOW', 'Minor violation that requires only a warning.'),
('Medium', 'MEDIUM', 'Moderate violation that needs closer monitoring.'),
('High', 'HIGH', 'Serious violation that may trigger auto-submit depending on policy.'),
('Critical', 'CRITICAL', 'Severe violation requiring immediate auto-submit.');

INSERT INTO violation_actions (action_key, display_name) VALUES 
('WARNING', 'Issue Warning'),
('BLOCK', 'Block Access'),
('AUTO_SUBMIT', 'Auto Submit');

INSERT INTO policy_violation_types (description, display_name, violation_key, severity_id) VALUES 
('Candidate switched browser tabs', 'Tab Switching', 'TAB_SWITCH', 2),
('Browser window was minimized', 'Browser Minimized', 'BROWSER_MINIMIZE', 1),
('Quiz opened on multiple devices', 'Multiple Devices', 'MULTI_DEVICE', 4),
('Copy or paste operation detected', 'Copy/Paste Detected', 'COPY_PASTE', 3),
('Right-click context menu accessed', 'Right Click', 'RIGHT_CLICK', 1),
('Browser developer tools opened', 'Developer Tools', 'DEV_TOOLS', 3),
('Timer warning issued', 'Time Warning', 'TIME_WARNING', 2),
('Quiz timed out and auto-submitted', 'Quiz Timeout', 'QUIZ_TIMEOUT', 4);

INSERT INTO delivery_statuses (status_key, display_name) VALUES 
('PENDING', 'Delivery Pending'),
('SENT', 'Delivered Successfully'),
('DELIVERED', 'Delivered Successfully'),
('FAILED', 'Delivery Failed');

INSERT INTO notification_types (type_key, display_name) VALUES 
('QUIZ_ASSIGNED', 'Quiz Assignment Notification'),
('QUIZ_STARTED', 'Quiz Started Notification'),
('QUIZ_COMPLETED', 'Quiz Completion Notification'),
('QUIZ_AUTO_SUBMITTED', 'Quiz Auto-Submitted Notification'),
('VIOLATION_WARNING', 'Violation Warning'),
('SYSTEM_ALERT', 'System Alert');