# Quiz Attempt Service Database Setup Guide

## Overview

This guide covers the complete database setup for the Quiz Attempt Service, which provides real database persistence for quiz attempts, answers, violations, and related functionality.

## Database Schema

### Primary Tables

1. **quiz_attempts** - Main table for quiz attempt records
   - `attempt_id` (Primary Key)
   - `assignment_id` (Foreign Key to quiz_creation_assignment_db)
   - `candidate_id` (Foreign Key to auth_question_bank_db.users)
   - `start_time`, `end_time` - Quiz timing
   - `total_score` - Final score
   - `auto_submitted` - Whether auto-submitted
   - `violation_count`, `warning_count` - Violation tracking
   - `created_at`, `updated_at` - Audit timestamps

2. **attempt_answers** - Individual answers within attempts
   - `answer_id` (Primary Key)
   - `attempt_id` (Foreign Key to quiz_attempts)
   - `question_id` (Foreign Key to auth_question_bank_db.questions)
   - `selected_option_id` - Selected option
   - `is_correct` - Whether answer is correct
   - `marks_obtained` - Score for this answer
   - `answered_at` - When answer was submitted

### Supporting Tables

3. **quiz_violations** - Policy violations during attempts
4. **quiz_warnings** - Warnings issued to candidates
5. **quiz_policies** - Configurable rules per quiz
6. **scores** - Computed scores for reporting
7. **audit_logs** - Complete audit trail
8. **notifications** - Notification queue

### Master Data Tables

9. **auto_submit_reasons** - Reasons for auto-submission
10. **policy_statuses** - Policy compliance status
11. **policy_violation_types** - Types of violations
12. **violation_severities** - Severity levels
13. **violation_actions** - Available actions
14. **notification_types** - Types of notifications
15. **delivery_statuses** - Notification delivery status

## Files Created

### 1. `quiz_attempt_service_schema.sql`
- Complete database schema definition
- Matches exact entity structure in `QuizAttemptEntity` and `AttemptAnswerEntity`
- Includes all supporting tables and master data
- Contains indexes for optimal performance
- Includes useful views and stored procedures

### 2. `setup_quiz_attempt_database.sql`
- Simple setup script for easy database initialization
- Creates database and executes schema
- Includes verification queries

## Database Configuration

The service is configured to use:
- **Database**: `quiz_attempt_violation_db`
- **Port**: 3306 (MySQL)
- **Connection**: `jdbc:mysql://localhost:3306/quiz_attempt_violation_db`

## Service Integration

The database schema supports all QuizAttemptService operations:

### startQuizAttempt()
- Creates new `quiz_attempts` record
- Validates assignment and candidate
- Returns attempt details with real database persistence

### submitAnswer()
- Creates/updates `attempt_answers` record
- Validates option and calculates score
- Supports answer updates and corrections

### submitQuizAttempt()
- Calculates total score from `attempt_answers`
- Updates `quiz_attempts` with final score and end time
- Triggers notifications and audit logging

### getAttemptStatus()
- Returns real-time attempt status from database
- Includes violation counts and timer information

### getQuestionHistory()
- Retrieves all answers for an attempt
- Provides complete audit trail

## Views Created

1. **attempt_summary** - Quick attempt overview
2. **violation_summary** - Violation analysis by attempt

## Stored Procedures

1. **StartQuizAttempt()** - Atomic attempt creation
2. **SubmitQuizAttempt()** - Atomic submission with scoring
3. **RecordViolation()** - Atomic violation recording with count updates

## Setup Instructions

### 1. Execute the setup script:
```sql
mysql -u root -p < databases/setup_quiz_attempt_database.sql
```

### 2. Verify the setup:
```sql
USE quiz_attempt_violation_db;
SHOW TABLES;
```

### 3. Check master data:
```sql
SELECT * FROM auto_submit_reasons;
SELECT * FROM violation_severities;
SELECT * FROM policy_violation_types;
```

## Key Features

### Real Database Persistence
- All quiz attempts are stored in `quiz_attempts` table
- All answers are stored in `attempt_answers` table
- Violations and warnings are tracked
- Complete audit trail maintained

### Service Independence
- No foreign key constraints to external services
- Reference IDs only (assignment_id, candidate_id, question_id)
- Allows services to operate independently

### Performance Optimized
- Proper indexing on all foreign key columns
- Composite indexes for common query patterns
- Views for complex analytical queries

### Violation Detection Ready
- Complete violation tracking system
- Configurable policies per quiz
- Automatic violation count updates
- Warning system with escalation

### Notification System
- Asynchronous notification queue
- Multiple notification types
- Delivery status tracking
- Integration with Kafka

## Integration with Other Services

### Quiz Creation Service
- References `assignment_id` from quiz assignments
- Validates assignments before allowing attempts

### Auth & Question Bank Service
- References `candidate_id` and `question_id`
- Validates users and questions
- No direct foreign key dependencies

### Notification Service
- Uses notification queue for email sending
- Supports quiz started/completed events
- Handles violation warnings

## Security Considerations

1. **Data Isolation**: Each service maintains its own database
2. **Reference Validation**: Service communication validates external references
3. **Audit Trail**: Complete action logging for compliance
4. **Data Integrity**: Transaction support for critical operations

## Monitoring and Maintenance

### Key Metrics to Monitor
- Quiz attempt completion rates
- Violation frequency by type
- Database connection pool usage
- Query performance on large datasets

### Regular Maintenance
- Archive old quiz attempts (older than configured retention)
- Clean up old notifications
- Monitor table sizes and indexes

## Troubleshooting

### Common Issues

1. **Connection Errors**
   - Verify MySQL service is running
   - Check connection credentials in application.properties
   - Ensure database exists

2. **Table Not Found**
   - Run the setup script again
   - Check database name in connection string
   - Verify schema was applied

3. **Foreign Key Violations**
   - Remember: No foreign keys to external services
   - Reference IDs are validated through service communication
   - Check service health and connectivity

## Next Steps

1. ✅ Database schema created
2. 🔄 Update QuizAttemptService with real database persistence (if needed)
3. 🔄 Create/update repository interfaces
4. 🔄 Test the complete integration
5. 🔄 Set up monitoring and alerting

The database schema is now ready to support the complete Quiz Attempt Service functionality with real database persistence.