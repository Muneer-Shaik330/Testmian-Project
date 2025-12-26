-- Create Quiz Creation & Assignment Service Database
CREATE DATABASE IF NOT EXISTS quiz_creation_assignment_db;
USE quiz_creation_assignment_db;

-- Apply the schema from our microservices design
SOURCE databases/quiz_creation_assignment_schema.sql;