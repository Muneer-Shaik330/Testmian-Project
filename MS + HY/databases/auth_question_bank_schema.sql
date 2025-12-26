-- Authentication and Question Bank Service Database Schema
-- Database: auth_question_bank_db

DROP DATABASE IF EXISTS auth_question_bank_db;
CREATE DATABASE auth_question_bank_db;
USE auth_question_bank_db;

-- Master data tables
DROP TABLE IF EXISTS roles;
CREATE TABLE roles (
  role_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  role_name VARCHAR(50) UNIQUE NOT NULL,
  description TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  created_by BIGINT,
  updated_at DATETIME,
  updated_by BIGINT
);

DROP TABLE IF EXISTS auth_methods;
CREATE TABLE auth_methods (
  auth_method_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  method_key VARCHAR(50) UNIQUE NOT NULL,
  display_name VARCHAR(100)
);

DROP TABLE IF EXISTS invite_statuses;
CREATE TABLE invite_statuses (
  invite_status_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  status_key VARCHAR(50) UNIQUE NOT NULL,
  display_name VARCHAR(100)
);

DROP TABLE IF EXISTS user_statuses;
CREATE TABLE user_statuses (
  status_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  status_key VARCHAR(50) UNIQUE NOT NULL,
  display_name VARCHAR(100)
);

DROP TABLE IF EXISTS magic_link_purposes;
CREATE TABLE magic_link_purposes (
  purpose_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  purpose_key VARCHAR(50) UNIQUE NOT NULL,
  description VARCHAR(100)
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

-- Core user management tables
DROP TABLE IF EXISTS users;
CREATE TABLE users (
  user_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  role_id BIGINT NOT NULL,
  full_name VARCHAR(100),
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash VARCHAR(255),
  auth_method_id BIGINT NOT NULL,
  is_invited TINYINT(1) DEFAULT '0',
  invited_by BIGINT,
  invite_status_id BIGINT NOT NULL,
  status_id BIGINT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  created_by BIGINT,
  updated_at DATETIME,
  updated_by BIGINT,
  deleted_at DATETIME,
  deleted_by BIGINT,
  FOREIGN KEY (role_id) REFERENCES roles(role_id),
  FOREIGN KEY (auth_method_id) REFERENCES auth_methods(auth_method_id),
  FOREIGN KEY (invite_status_id) REFERENCES invite_statuses(invite_status_id),
  FOREIGN KEY (status_id) REFERENCES user_statuses(status_id),
  FOREIGN KEY (invited_by) REFERENCES users(user_id),
  FOREIGN KEY (deleted_by) REFERENCES users(user_id)
);

DROP TABLE IF EXISTS sessions;
CREATE TABLE sessions (
  session_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  jwt_token TEXT,
  issued_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME NOT NULL,
  last_activity_at DATETIME,
  is_active TINYINT(1) DEFAULT '1',
  device_info VARCHAR(255),
  ip_address VARCHAR(50),
  FOREIGN KEY (user_id) REFERENCES users(user_id)
);

DROP TABLE IF EXISTS magic_links;
CREATE TABLE magic_links (
  magic_link_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  token_hash VARCHAR(255) UNIQUE,
  purpose_id BIGINT NOT NULL DEFAULT '2',
  expires_at DATETIME NOT NULL,
  used TINYINT(1) DEFAULT '0',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  used_at DATETIME,
  ip_address VARCHAR(50),
  delivery_status_id BIGINT DEFAULT '1',
  FOREIGN KEY (user_id) REFERENCES users(user_id),
  FOREIGN KEY (purpose_id) REFERENCES magic_link_purposes(purpose_id),
  FOREIGN KEY (delivery_status_id) REFERENCES delivery_statuses(delivery_status_id)
);

-- Question bank tables
DROP TABLE IF EXISTS question_categories;
CREATE TABLE question_categories (
  category_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  category_name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  created_by BIGINT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME,
  deleted_at DATETIME,
  updated_by BIGINT,
  deleted_by BIGINT,
  FOREIGN KEY (created_by) REFERENCES users(user_id),
  FOREIGN KEY (updated_by) REFERENCES users(user_id),
  FOREIGN KEY (deleted_by) REFERENCES users(user_id)
);

DROP TABLE IF EXISTS difficulty_levels;
CREATE TABLE difficulty_levels (
  difficulty_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  difficulty_key VARCHAR(50) UNIQUE NOT NULL,
  display_name VARCHAR(50) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT NULL
);

DROP TABLE IF EXISTS question_types;
CREATE TABLE question_types (
  question_type_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  type_key VARCHAR(50) UNIQUE NOT NULL,
  display_name VARCHAR(100) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT NULL
);

DROP TABLE IF EXISTS questions;
CREATE TABLE questions (
  question_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  category_id BIGINT NOT NULL,
  question_type_id BIGINT NOT NULL,
  difficulty_id BIGINT NOT NULL,
  question_text TEXT NOT NULL,
  created_by BIGINT,
  is_active TINYINT(1) DEFAULT '1',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME,
  deleted_at DATETIME,
  updated_by BIGINT,
  deleted_by BIGINT,
  FOREIGN KEY (category_id) REFERENCES question_categories(category_id),
  FOREIGN KEY (question_type_id) REFERENCES question_types(question_type_id),
  FOREIGN KEY (difficulty_id) REFERENCES difficulty_levels(difficulty_id),
  FOREIGN KEY (created_by) REFERENCES users(user_id),
  FOREIGN KEY (updated_by) REFERENCES users(user_id),
  FOREIGN KEY (deleted_by) REFERENCES users(user_id)
);

DROP TABLE IF EXISTS question_options;
CREATE TABLE question_options (
  option_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  question_id BIGINT NOT NULL,
  option_text TEXT NOT NULL,
  is_correct TINYINT(1) DEFAULT '0',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME,
  created_by BIGINT,
  updated_by BIGINT,
  deleted_by BIGINT,
  deleted_at DATETIME,
  FOREIGN KEY (question_id) REFERENCES questions(question_id),
  FOREIGN KEY (created_by) REFERENCES users(user_id),
  FOREIGN KEY (updated_by) REFERENCES users(user_id),
  FOREIGN KEY (deleted_by) REFERENCES users(user_id)
);

-- Common audit and notification tables
DROP TABLE IF EXISTS notifications;
CREATE TABLE notifications (
  notification_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  recipient_id BIGINT NOT NULL,
  notification_type_id BIGINT NOT NULL,
  message TEXT,
  delivery_status_id BIGINT DEFAULT '1',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (recipient_id) REFERENCES users(user_id),
  FOREIGN KEY (notification_type_id) REFERENCES notification_types(notification_type_id),
  FOREIGN KEY (delivery_status_id) REFERENCES delivery_statuses(delivery_status_id)
);

DROP TABLE IF EXISTS audit_logs;
CREATE TABLE audit_logs (
  log_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT,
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
  severity VARCHAR(255),
  FOREIGN KEY (user_id) REFERENCES users(user_id)
);

-- Insert master data
INSERT INTO roles (role_name, description) VALUES 
('SUPERADMIN', 'Super Administrator with full access'),
('ADMIN', 'Administrator with management access'),
('CANDIDATE', 'Quiz candidate');

INSERT INTO auth_methods (method_key, display_name) VALUES 
('PASSWORD', 'Password Authentication'),
('MAGIC_LINK', 'Magic Link Authentication'),
('OAUTH', 'OAuth Authentication');

INSERT INTO invite_statuses (status_key, display_name) VALUES 
('PENDING', 'Invitation Pending'),
('ACTIVATED', 'Invitation Activated'),
('EXPIRED', 'Invitation Expired');

INSERT INTO user_statuses (status_key, display_name) VALUES 
('INACTIVE', 'User Inactive'),
('ACTIVE', 'User Active'),
('SUSPENDED', 'User Suspended');

INSERT INTO magic_link_purposes (purpose_key, description) VALUES 
('ACTIVATE_ADMIN', 'Admin activation'),
('LOGIN', 'User login'),
('REGISTRATION', 'User registration'),
('RESET_PASSWORD', 'Password reset'),
('INVITE', 'Admin invitation');

INSERT INTO delivery_statuses (status_key, display_name) VALUES 
('PENDING', 'Delivery Pending'),
('SENT', 'Delivered Successfully'),
('DELIVERED', 'Delivered Successfully'),
('FAILED', 'Delivery Failed');

INSERT INTO notification_types (type_key, display_name) VALUES 
('QUIZ_ASSIGNED', 'Quiz Assignment Notification'),
('QUIZ_COMPLETED', 'Quiz Completion Notification'),
('QUIZ_AUTO_SUBMITTED', 'Quiz Auto-Submitted Notification'),
('VIOLATION_WARNING', 'Violation Warning'),
('QUIZ_STARTED', 'Quiz Started Notification'),
('SYSTEM_ALERT', 'System Alert'),
('PASSWORD_RESET_REQUEST', 'Password Reset Request');

INSERT INTO difficulty_levels (difficulty_key, display_name) VALUES 
('EASY', 'Easy'),
('MEDIUM', 'Medium'),
('HARD', 'Hard');

INSERT INTO question_types (type_key, display_name) VALUES 
('MULTIPLE_CHOICE', 'Multiple Choice'),
('TRUE_FALSE', 'True/False'),
('SHORT_ANSWER', 'Short Answer'),
('ESSAY', 'Essay');