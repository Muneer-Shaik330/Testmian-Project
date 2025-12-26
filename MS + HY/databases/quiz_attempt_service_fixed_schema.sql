-- Quiz Attempt Service Database Schema - FIXED VERSION
-- Database: quiz_attempt_violation_db
-- This schema avoids foreign key dependency issues

DROP DATABASE IF EXISTS quiz_attempt_violation_db;
CREATE DATABASE quiz_attempt_violation_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE quiz_attempt_violation_db;

-- Master Data Tables (create first, no foreign key dependencies)
DROP TABLE IF EXISTS auto_submit_reasons;
CREATE TABLE auto_submit_reasons (
  reason_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  display_name VARCHAR(255) NOT NULL COMMENT 'Human-readable reason name',
  reason_key VARCHAR(100) UNIQUE NOT NULL COMMENT 'System key for the reason',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Reasons for auto-submitting quizzes';

DROP TABLE IF EXISTS policy_statuses;
CREATE TABLE policy_statuses (
  policy_status_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  display_name VARCHAR(255) NOT NULL COMMENT 'Human-readable status name',
  status_key VARCHAR(100) UNIQUE NOT NULL COMMENT 'System key for the status',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Quiz policy compliance statuses';

DROP TABLE IF EXISTS violation_severities;
CREATE TABLE violation_severities (
  severity_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  display_name VARCHAR(255) NOT NULL COMMENT 'Human-readable severity name',
  severity_key VARCHAR(100) UNIQUE NOT NULL COMMENT 'System key for severity level',
  description TEXT COMMENT 'Description of this severity level',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Severity levels for policy violations';

DROP TABLE IF EXISTS violation_actions;
CREATE TABLE violation_actions (
  action_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  action_key VARCHAR(100) UNIQUE NOT NULL COMMENT 'System key for the action',
  display_name VARCHAR(255) NOT NULL COMMENT 'Human-readable action name',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Actions that can be taken for violations';

DROP TABLE IF EXISTS notification_types;
CREATE TABLE notification_types (
  notification_type_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  type_key VARCHAR(50) UNIQUE NOT NULL COMMENT 'System key for notification type',
  display_name VARCHAR(100) COMMENT 'Human-readable type name',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Types of notifications that can be sent';

DROP TABLE IF EXISTS delivery_statuses;
CREATE TABLE delivery_statuses (
  delivery_status_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  status_key VARCHAR(50) UNIQUE NOT NULL COMMENT 'System key for delivery status',
  display_name VARCHAR(100) COMMENT 'Human-readable status name',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Status of notification delivery';

-- Core Tables (primary service tables)
DROP TABLE IF EXISTS quiz_attempts;
CREATE TABLE quiz_attempts (
  attempt_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  assignment_id BIGINT NOT NULL COMMENT 'Reference to quiz_creation_assignment_db.quiz_assignments.assignment_id',
  candidate_id BIGINT NOT NULL COMMENT 'Reference to auth_question_bank_db.users.user_id',
  start_time DATETIME NOT NULL COMMENT 'When the quiz attempt started',
  end_time DATETIME COMMENT 'When the quiz attempt ended (null if still in progress)',
  total_score DOUBLE COMMENT 'Total score obtained in the attempt',
  auto_submitted BOOLEAN DEFAULT FALSE COMMENT 'Whether the quiz was auto-submitted',
  violation_count INT DEFAULT 0 COMMENT 'Number of violations detected during attempt',
  warning_count INT DEFAULT 0 COMMENT 'Number of warnings issued during attempt',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Record creation timestamp',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Record update timestamp',
  
  INDEX idx_assignment_id (assignment_id),
  INDEX idx_candidate_id (candidate_id),
  INDEX idx_start_time (start_time),
  INDEX idx_end_time (end_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Quiz attempt records';

DROP TABLE IF EXISTS attempt_answers;
CREATE TABLE attempt_answers (
  answer_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  attempt_id BIGINT NOT NULL COMMENT 'Reference to quiz_attempts.attempt_id',
  question_id BIGINT NOT NULL COMMENT 'Reference to auth_question_bank_db.questions.question_id',
  selected_option_id BIGINT COMMENT 'Reference to auth_question_bank_db.question_options.option_id',
  is_correct BOOLEAN DEFAULT FALSE COMMENT 'Whether the selected answer is correct',
  marks_obtained FLOAT COMMENT 'Marks obtained for this answer',
  answered_at DATETIME COMMENT 'When this answer was submitted',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Record creation timestamp',
  
  FOREIGN KEY (attempt_id) REFERENCES quiz_attempts(attempt_id) ON DELETE CASCADE,
  INDEX idx_attempt_id (attempt_id),
  INDEX idx_question_id (question_id),
  INDEX idx_selected_option_id (selected_option_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Individual answers within quiz attempts';

-- Policy Violation Types (depends on violation_severities)
DROP TABLE IF EXISTS policy_violation_types;
CREATE TABLE policy_violation_types (
  violation_type_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  display_name VARCHAR(255) NOT NULL COMMENT 'Human-readable violation type name',
  violation_key VARCHAR(100) UNIQUE NOT NULL COMMENT 'System key for violation type',
  description TEXT COMMENT 'Description of what constitutes this violation',
  severity_id BIGINT COMMENT 'Reference to violation_severities',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Types of policy violations';

-- Supporting Tables (without external foreign keys)
DROP TABLE IF EXISTS quiz_policies;
CREATE TABLE quiz_policies (
  policy_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  quiz_id BIGINT NOT NULL COMMENT 'Reference to quiz in quiz-creation service',
  auto_submit_on_multi_device BOOLEAN DEFAULT TRUE COMMENT 'Auto-submit if multiple devices detected',
  auto_submit_on_timer_expiry BOOLEAN DEFAULT TRUE COMMENT 'Auto-submit when timer expires',
  max_warnings_before_auto_submit INT DEFAULT 3 COMMENT 'Max warnings before auto-submit',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by BIGINT COMMENT 'User who created this policy',
  
  INDEX idx_quiz_id (quiz_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Configurable policies for each quiz';

DROP TABLE IF EXISTS quiz_violations;
CREATE TABLE quiz_violations (
  violation_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  attempt_id BIGINT NOT NULL COMMENT 'Reference to quiz_attempts.attempt_id',
  candidate_id BIGINT NOT NULL COMMENT 'Reference to auth_question_bank_db.users.user_id',
  violation_type_id BIGINT NOT NULL COMMENT 'Reference to policy_violation_types',
  device_info VARCHAR(255) COMMENT 'Device information when violation occurred',
  ip_address VARCHAR(50) COMMENT 'IP address when violation occurred',
  violation_description TEXT COMMENT 'Description of the violation',
  is_critical BOOLEAN DEFAULT FALSE COMMENT 'Whether this is a critical violation',
  handled_action_id BIGINT COMMENT 'Action taken for this violation',
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'When the violation occurred',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (attempt_id) REFERENCES quiz_attempts(attempt_id) ON DELETE CASCADE,
  INDEX idx_attempt_id (attempt_id),
  INDEX idx_candidate_id (candidate_id),
  INDEX idx_violation_type_id (violation_type_id),
  INDEX idx_timestamp (timestamp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Record of policy violations during quiz attempts';

DROP TABLE IF EXISTS quiz_warnings;
CREATE TABLE quiz_warnings (
  warning_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  attempt_id BIGINT NOT NULL COMMENT 'Reference to quiz_attempts.attempt_id',
  candidate_id BIGINT NOT NULL COMMENT 'Reference to auth_question_bank_db.users.user_id',
  violation_id BIGINT COMMENT 'Reference to quiz_violations (optional)',
  message TEXT NOT NULL COMMENT 'Warning message shown to candidate',
  warning_number INT NOT NULL COMMENT 'Sequence number of warning',
  is_final_warning BOOLEAN DEFAULT FALSE COMMENT 'Whether this is the final warning',
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'When warning was issued',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (attempt_id) REFERENCES quiz_attempts(attempt_id) ON DELETE CASCADE,
  FOREIGN KEY (violation_id) REFERENCES quiz_violations(violation_id) ON DELETE SET NULL,
  INDEX idx_attempt_id (attempt_id),
  INDEX idx_candidate_id (candidate_id),
  INDEX idx_violation_id (violation_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Warnings issued during quiz attempts';

DROP TABLE IF EXISTS scores;
CREATE TABLE scores (
  score_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  attempt_id BIGINT NOT NULL COMMENT 'Reference to quiz_attempts.attempt_id',
  candidate_id BIGINT NOT NULL COMMENT 'Reference to auth_question_bank_db.users.user_id',
  candidate_name VARCHAR(150) COMMENT 'Candidate name for reporting',
  category_id BIGINT COMMENT 'Reference to auth_question_bank_db.question_categories.category_id',
  total_questions INT COMMENT 'Total questions in this category',
  correct_answers INT COMMENT 'Correct answers in this category',
  score FLOAT COMMENT 'Score for this category',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_by BIGINT COMMENT 'User who created this score record',
  
  FOREIGN KEY (attempt_id) REFERENCES quiz_attempts(attempt_id) ON DELETE CASCADE,
  INDEX idx_attempt_id (attempt_id),
  INDEX idx_candidate_id (candidate_id),
  INDEX idx_category_id (category_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Category-wise scores for quiz attempts';

DROP TABLE IF EXISTS notifications;
CREATE TABLE notifications (
  notification_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  recipient_id BIGINT NOT NULL COMMENT 'Reference to auth_question_bank_db.users.user_id',
  notification_type_id BIGINT NOT NULL COMMENT 'Reference to notification_types',
  message TEXT COMMENT 'Notification message',
  delivery_status_id BIGINT DEFAULT 1 COMMENT 'Reference to delivery_statuses',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'When notification was created',
  
  -- No foreign keys to avoid dependency issues with master data tables
  INDEX idx_recipient_id (recipient_id),
  INDEX idx_notification_type_id (notification_type_id),
  INDEX idx_delivery_status_id (delivery_status_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Notifications to be sent to users';

DROP TABLE IF EXISTS audit_logs;
CREATE TABLE audit_logs (
  log_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT COMMENT 'Reference to auth_question_bank_db.users.user_id',
  role VARCHAR(50) NOT NULL COMMENT 'User role at time of action',
  action_type VARCHAR(100) NOT NULL COMMENT 'Type of action performed',
  entity_type VARCHAR(100) COMMENT 'Type of entity affected',
  entity_id BIGINT COMMENT 'ID of entity affected',
  description TEXT COMMENT 'Description of the action',
  ip_address VARCHAR(50) COMMENT 'IP address of user',
  device_info VARCHAR(255) COMMENT 'Device information',
  module_name VARCHAR(255) COMMENT 'Module where action occurred',
  new_value VARCHAR(255) COMMENT 'New value (for updates)',
  old_value VARCHAR(255) COMMENT 'Old value (for updates)',
  session_id VARCHAR(255) COMMENT 'User session ID',
  severity VARCHAR(255) COMMENT 'Log severity level',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'When the action occurred',
  
  INDEX idx_user_id (user_id),
  INDEX idx_action_type (action_type),
  INDEX idx_entity_type (entity_type),
  INDEX idx_entity_id (entity_id),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Audit trail for all service activities';

-- Insert master data
INSERT INTO auto_submit_reasons (display_name, reason_key) VALUES 
('Time Expired', 'TIME_UP'),
('Maximum Violations', 'MAX_VIOLATIONS'),
('System Error', 'SYSTEM_ERROR'),
('User Logout', 'USER_LOGOUT'),
('Network Issues', 'NETWORK_ISSUES');

INSERT INTO policy_statuses (display_name, status_key) VALUES 
('Active', 'ACTIVE'),
('Suspended', 'SUSPENDED'),
('Violated', 'VIOLATED'),
('Completed', 'COMPLETED');

INSERT INTO violation_severities (display_name, severity_key, description) VALUES 
('Low', 'LOW', 'Minor violation that requires only a warning'),
('Medium', 'MEDIUM', 'Moderate violation that needs closer monitoring'),
('High', 'HIGH', 'Serious violation that may trigger auto-submit depending on policy'),
('Critical', 'CRITICAL', 'Severe violation requiring immediate auto-submit');

INSERT INTO violation_actions (action_key, display_name) VALUES 
('WARNING', 'Issue Warning'),
('BLOCK', 'Block Access'),
('AUTO_SUBMIT', 'Auto Submit'),
('MONITOR', 'Continue Monitoring'),
('LOG', 'Log Only');

INSERT INTO policy_violation_types (display_name, violation_key, description, severity_id) VALUES 
('Tab Switching', 'TAB_SWITCH', 'Candidate switched browser tabs', 2),
('Browser Minimized', 'BROWSER_MINIMIZE', 'Browser window was minimized', 1),
('Multiple Devices', 'MULTI_DEVICE', 'Quiz opened on multiple devices', 4),
('Copy/Paste Detected', 'COPY_PASTE', 'Copy or paste operation detected', 3),
('Right Click', 'RIGHT_CLICK', 'Right-click context menu accessed', 1),
('Developer Tools', 'DEV_TOOLS', 'Browser developer tools opened', 3),
('Time Warning', 'TIME_WARNING', 'Timer warning issued', 2),
('Quiz Timeout', 'QUIZ_TIMEOUT', 'Quiz timed out and auto-submitted', 4),
('Copy Key Pressed', 'COPY_KEY', 'Copy key (Ctrl+C) pressed', 2),
('Paste Key Pressed', 'PASTE_KEY', 'Paste key (Ctrl+V) pressed', 2),
('Print Screen', 'PRINT_SCREEN', 'Print screen key pressed', 3),
('Alt+Tab', 'ALT_TAB', 'Alt+Tab combination pressed', 2);

INSERT INTO notification_types (type_key, display_name) VALUES 
('QUIZ_ASSIGNED', 'Quiz Assignment Notification'),
('QUIZ_STARTED', 'Quiz Started Notification'),
('QUIZ_COMPLETED', 'Quiz Completion Notification'),
('QUIZ_AUTO_SUBMITTED', 'Quiz Auto-Submitted Notification'),
('VIOLATION_WARNING', 'Violation Warning'),
('SYSTEM_ALERT', 'System Alert'),
('TIME_WARNING', 'Time Warning'),
('QUIZ_RESUMED', 'Quiz Resumed Notification'),
('QUIZ_PAUSED', 'Quiz Paused Notification');

INSERT INTO delivery_statuses (status_key, display_name) VALUES 
('PENDING', 'Delivery Pending'),
('SENT', 'Delivered Successfully'),
('DELIVERED', 'Delivered Successfully'),
('FAILED', 'Delivery Failed'),
('RETRY', 'Delivery Retry'),
('CANCELLED', 'Delivery Cancelled');

-- Create useful views
CREATE VIEW attempt_summary AS
SELECT 
  qa.attempt_id,
  qa.assignment_id,
  qa.candidate_id,
  qa.start_time,
  qa.end_time,
  qa.total_score,
  qa.auto_submitted,
  qa.violation_count,
  qa.warning_count,
  CASE 
    WHEN qa.end_time IS NULL THEN 'IN_PROGRESS'
    ELSE 'COMPLETED'
  END as status,
  COUNT(aa.answer_id) as questions_answered,
  COUNT(CASE WHEN aa.is_correct = TRUE THEN 1 END) as correct_answers
FROM quiz_attempts qa
LEFT JOIN attempt_answers aa ON qa.attempt_id = aa.attempt_id
GROUP BY qa.attempt_id;

-- Create stored procedures
DELIMITER //

CREATE PROCEDURE StartQuizAttempt(
  IN p_assignment_id BIGINT,
  IN p_candidate_id BIGINT,
  OUT p_attempt_id BIGINT
)
BEGIN
  DECLARE EXIT HANDLER FOR SQLEXCEPTION 
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;
  
  START TRANSACTION;
  
  INSERT INTO quiz_attempts (
    assignment_id, 
    candidate_id, 
    start_time, 
    total_score, 
    auto_submitted, 
    violation_count, 
    warning_count
  ) VALUES (
    p_assignment_id, 
    p_candidate_id, 
    NOW(), 
    0.0, 
    FALSE, 
    0, 
    0
  );
  
  SET p_attempt_id = LAST_INSERT_ID();
  
  COMMIT;
END//

CREATE PROCEDURE SubmitQuizAttempt(
  IN p_attempt_id BIGINT,
  OUT p_total_score DOUBLE
)
BEGIN
  DECLARE v_total_score DOUBLE DEFAULT 0;
  DECLARE EXIT HANDLER FOR SQLEXCEPTION 
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;
  
  START TRANSACTION;
  
  SELECT COALESCE(SUM(marks_obtained), 0) INTO v_total_score
  FROM attempt_answers 
  WHERE attempt_id = p_attempt_id;
  
  UPDATE quiz_attempts 
  SET 
    end_time = NOW(),
    total_score = v_total_score
  WHERE attempt_id = p_attempt_id;
  
  SET p_total_score = v_total_score;
  
  COMMIT;
END//

DELIMITER ;

-- Grant permissions (adjust based on your MySQL setup)
-- GRANT ALL PRIVILEGES ON quiz_attempt_violation_db.* TO 'your_app_user'@'localhost';
-- FLUSH PRIVILEGES;

SELECT 'Quiz Attempt Service Database Schema Created Successfully!' as message;