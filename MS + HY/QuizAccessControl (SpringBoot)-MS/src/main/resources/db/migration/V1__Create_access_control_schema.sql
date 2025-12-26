-- Quiz Access Control Service - Initial Schema Migration

-- Create roles table
CREATE TABLE IF NOT EXISTS roles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create permissions table
CREATE TABLE IF NOT EXISTS permissions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description VARCHAR(255),
    resource VARCHAR(100) NOT NULL,
    action VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create role_permissions junction table
CREATE TABLE IF NOT EXISTS role_permissions (
    role_id BIGINT NOT NULL,
    permission_id BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (role_id, permission_id),
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
);

-- Create user_roles junction table (assuming users table exists in shared database)
CREATE TABLE IF NOT EXISTS user_roles (
    user_id VARCHAR(36) NOT NULL,
    role_id BIGINT NOT NULL,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    assigned_by VARCHAR(36),
    PRIMARY KEY (user_id, role_id),
    INDEX idx_user_roles_user_id (user_id),
    INDEX idx_user_roles_role_id (role_id)
);

-- Insert default roles
INSERT IGNORE INTO roles (name, description) VALUES
('ADMIN', 'System Administrator with full access'),
('QUIZ_CREATOR', 'Can create and manage quizzes'),
('QUIZ_TAKER', 'Can take quizzes'),
('VIEWER', 'Read-only access to quiz results');

-- Insert default permissions
INSERT IGNORE INTO permissions (name, description, resource, action) VALUES
('CREATE_QUIZ', 'Create new quizzes', 'QUIZ', 'CREATE'),
('UPDATE_QUIZ', 'Update existing quizzes', 'QUIZ', 'UPDATE'),
('DELETE_QUIZ', 'Delete quizzes', 'QUIZ', 'DELETE'),
('VIEW_QUIZ', 'View quiz details', 'QUIZ', 'READ'),
('TAKE_QUIZ', 'Take/attempt quizzes', 'QUIZ_ATTEMPT', 'CREATE'),
('VIEW_RESULTS', 'View quiz results', 'QUIZ_RESULTS', 'READ'),
('MANAGE_USERS', 'Manage user accounts', 'USER', 'UPDATE'),
('MANAGE_ROLES', 'Assign/remove user roles', 'USER_ROLE', 'UPDATE');

-- Assign permissions to roles
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE (r.name = 'ADMIN' AND p.name IN ('CREATE_QUIZ', 'UPDATE_QUIZ', 'DELETE_QUIZ', 'VIEW_QUIZ', 'TAKE_QUIZ', 'VIEW_RESULTS', 'MANAGE_USERS', 'MANAGE_ROLES'))
   OR (r.name = 'QUIZ_CREATOR' AND p.name IN ('CREATE_QUIZ', 'UPDATE_QUIZ', 'DELETE_QUIZ', 'VIEW_QUIZ', 'VIEW_RESULTS'))
   OR (r.name = 'QUIZ_TAKER' AND p.name IN ('VIEW_QUIZ', 'TAKE_QUIZ', 'VIEW_RESULTS'))
   OR (r.name = 'VIEWER' AND p.name IN ('VIEW_QUIZ', 'VIEW_RESULTS'));