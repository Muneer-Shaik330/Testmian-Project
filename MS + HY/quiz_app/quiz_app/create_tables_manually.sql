-- Manual table creation script for quiz_attempt_violation_db
-- Run this if Flyway migrations haven't run yet

USE quiz_attempt_violation_db;

-- Master Data Tables (create first, no foreign key dependencies)
CREATE TABLE IF NOT EXISTS auto_submit_reasons (
  reason_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  display_name VARCHAR(255) NOT NULL COMMENT 'Human-readable reason name',
  reason_key VARCHAR(100) UNIQUE NOT NULL COMMENT 'System key for the reason',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Reasons for auto-submitting quizzes';

CREATE TABLE IF NOT EXISTS policy_statuses (
  policy_status_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  display_name VARCHAR(255) NOT NULL COMMENT 'Human-readable status name',
  status_key VARCHAR(100) UNIQUE NOT NULL COMMENT 'System key for the status',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Quiz policy compliance statuses';

CREATE TABLE IF NOT EXISTS violation_severities (
  severity_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  display_name VARCHAR(255) NOT NULL COMMENT 'Human-readable severity name',
  severity_key VARCHAR(100) UNIQUE NOT NULL COMMENT 'System key for severity level',
  description TEXT COMMENT 'Description of this severity level',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Severity levels for policy violations';

CREATE TABLE IF NOT EXISTS violation_actions (
  action_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  action_key VARCHAR(100) UNIQUE NOT NULL COMMENT 'System key for the action',
  display_name VARCHAR(255) NOT NULL COMMENT 'Human-readable action name',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Actions that can be taken for violations';

CREATE TABLE IF NOT EXISTS notification_types (
  notification_type_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  type_key VARCHAR(50) UNIQUE NOT NULL COMMENT 'System key for notification type',
  display_name VARCHAR(100) COMMENT 'Human-readable type name',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Types of notifications that can be sent';

CREATE TABLE IF NOT EXISTS delivery_statuses (
  delivery_status_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  status_key VARCHAR(50) UNIQUE NOT NULL COMMENT 'System key for delivery status',
  display_name VARCHAR(100) COMMENT 'Human-readable status name',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Status of notification delivery';

-- Core Tables (primary service tables)
CREATE TABLE IF NOT EXISTS quiz_attempts (
  attempt_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  assignment_id BIGINT NOT NULL COMMENT 'Reference to quiz_creation_assignment_db.quiz_assignments.assignment_id',
  candidate_id BIGINT NOT NULL COMMENT 'Reference to auth_question_bank_db.users.user_id',
  start_time DATETIME NOT NULL COMMENT 'When the quiz attempt started',
  end_time DATETIME COMMENT 'When the quiz attempt ended (null if still in progress)',
  total_score DOUBLE COMMENT 'Total score obtained in the attempt',
  auto_submitted BOOLEAN DEFAULT FALSE COMMENT 'Whether the quiz was auto-submitted',
  violation_count INT DEFAULT 0 COMMENT 'Number of violations detected during attempt',
  warning_count INT DEFAULT 0 COMMENT 'Number of warnings issued during attempt',
  snapshot_url VARCHAR(500) COMMENT 'URL of the verification snapshot',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Record creation timestamp',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Record update timestamp',
  
  INDEX idx_assignment_id (assignment_id),
  INDEX idx_candidate_id (candidate_id),
  INDEX idx_start_time (start_time),
  INDEX idx_end_time (end_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Quiz attempt records';

CREATE TABLE IF NOT EXISTS attempt_answers (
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

-- Policy Violation Types
CREATE TABLE IF NOT EXISTS policy_violation_types (
  violation_type_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  display_name VARCHAR(255) NOT NULL COMMENT 'Human-readable violation type name',
  violation_key VARCHAR(100) UNIQUE NOT NULL COMMENT 'System key for violation type',
  description TEXT COMMENT 'Description of what constitutes this violation',
  severity_id BIGINT COMMENT 'Reference to violation_severities',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Types of policy violations';

-- Supporting Tables
CREATE TABLE IF NOT EXISTS quiz_policies (
  policy_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  quiz_id BIGINT NOT NULL COMMENT 'Reference to quiz in quiz-creation service',
  auto_submit_on_multi_device BOOLEAN DEFAULT TRUE COMMENT 'Auto-submit if multiple devices detected',
  auto_submit_on_timer_expiry BOOLEAN DEFAULT TRUE COMMENT 'Auto-submit when timer expires',
  max_warnings_before_auto_submit INT DEFAULT 3 COMMENT 'Max warnings before auto-submit',
  allow_backtracking BOOLEAN DEFAULT TRUE COMMENT 'Allow candidates to go back to previous questions',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by BIGINT COMMENT 'User who created this policy',
  
  INDEX idx_quiz_id (quiz_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Configurable policies for each quiz';

CREATE TABLE IF NOT EXISTS quiz_violations (
  violation_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  attempt_id BIGINT NOT NULL COMMENT 'Reference to quiz_attempts.attempt_id',
  candidate_id BIGINT NOT NULL COMMENT 'Reference to auth_question_bank_db.users.user_id',
  violation_type_id BIGINT NOT NULL COMMENT 'Reference to policy_violation_types',
  device_info VARCHAR(255) COMMENT 'Device information when violation occurred',
  ip_address VARCHAR(50) COMMENT 'IP address when violation occurred',
  violation_description TEXT COMMENT 'Description of the violation',
  image_url VARCHAR(500) COMMENT 'URL of violation snapshot image',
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

CREATE TABLE IF NOT EXISTS quiz_warnings (
  warning_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  attempt_id BIGINT NOT NULL COMMENT 'Reference to quiz_attempts.attempt_id',
  candidate_id BIGINT NOT NULL COMMENT 'Reference to auth_question_bank_db.users.user_id',
  violation_id BIGINT COMMENT 'Reference to quiz_violations (optional)',
  message TEXT NOT NULL COMMENT 'Warning message shown to candidate',
  warning_type VARCHAR(100) COMMENT 'Type of warning',
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'When the warning was issued',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (attempt_id) REFERENCES quiz_attempts(attempt_id) ON DELETE CASCADE,
  INDEX idx_attempt_id (attempt_id),
  INDEX idx_candidate_id (candidate_id),
  INDEX idx_timestamp (timestamp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Warnings issued to candidates during quiz attempts';

CREATE TABLE IF NOT EXISTS scores (
  score_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  attempt_id BIGINT NOT NULL COMMENT 'Reference to quiz_attempts.attempt_id',
  candidate_id BIGINT NOT NULL COMMENT 'Reference to auth_question_bank_db.users.user_id',
  quiz_id BIGINT COMMENT 'Reference to quiz in quiz-creation service',
  total_questions INT DEFAULT 0 COMMENT 'Total number of questions in the quiz',
  answered_questions INT DEFAULT 0 COMMENT 'Number of questions answered',
  correct_answers INT DEFAULT 0 COMMENT 'Number of correct answers',
  total_score DOUBLE DEFAULT 0.0 COMMENT 'Total score obtained',
  percentage_score DOUBLE DEFAULT 0.0 COMMENT 'Percentage score',
  calculated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'When the score was calculated',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (attempt_id) REFERENCES quiz_attempts(attempt_id) ON DELETE CASCADE,
  INDEX idx_attempt_id (attempt_id),
  INDEX idx_candidate_id (candidate_id),
  INDEX idx_quiz_id (quiz_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Computed scores for quiz attempts';

-- Common Tables (shared with other services for audit and notifications)
CREATE TABLE IF NOT EXISTS audit_logs (
  audit_log_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT COMMENT 'Reference to user who performed the action',
  action_type VARCHAR(100) NOT NULL COMMENT 'Type of action performed',
  entity_type VARCHAR(100) COMMENT 'Type of entity affected',
  entity_id BIGINT COMMENT 'ID of entity affected',
  description TEXT COMMENT 'Description of the action',
  ip_address VARCHAR(50) COMMENT 'IP address of the user',
  user_agent VARCHAR(500) COMMENT 'User agent string',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_user_id (user_id),
  INDEX idx_action_type (action_type),
  INDEX idx_entity_type (entity_type),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Audit log for all actions in the system';

CREATE TABLE IF NOT EXISTS notifications (
  notification_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL COMMENT 'User to receive the notification',
  notification_type_id BIGINT COMMENT 'Reference to notification_types',
  title VARCHAR(255) COMMENT 'Notification title',
  message TEXT COMMENT 'Notification message',
  delivery_status_id BIGINT COMMENT 'Reference to delivery_statuses',
  sent_at TIMESTAMP NULL COMMENT 'When notification was sent',
  read_at TIMESTAMP NULL COMMENT 'When notification was read',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_user_id (user_id),
  INDEX idx_delivery_status_id (delivery_status_id),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Notifications queue';

-- Quiz Snapshots Table
CREATE TABLE IF NOT EXISTS quiz_snapshots (
  snapshot_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  attempt_id BIGINT NOT NULL COMMENT 'Reference to quiz_attempts.attempt_id',
  candidate_id BIGINT NOT NULL COMMENT 'Reference to auth_question_bank_db.users.user_id',
  snapshot_url VARCHAR(500) NOT NULL COMMENT 'URL of the snapshot image',
  snapshot_type VARCHAR(50) DEFAULT 'PERIODIC' COMMENT 'Type of snapshot: INITIAL, PERIODIC, VIOLATION',
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'When the snapshot was taken',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (attempt_id) REFERENCES quiz_attempts(attempt_id) ON DELETE CASCADE,
  INDEX idx_attempt_id (attempt_id),
  INDEX idx_candidate_id (candidate_id),
  INDEX idx_timestamp (timestamp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Periodic snapshots captured during quiz attempts';

-- Verify tables were created
SHOW TABLES;

