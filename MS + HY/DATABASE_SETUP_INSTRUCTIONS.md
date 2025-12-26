# Database Setup Instructions for Quiz Attempt Service

## Problem
Error: "Could not open JPA EntityManager for transaction"

This means the service cannot connect to the database.

## Solution Steps

### Step 1: Verify MySQL is Running
```bash
# Check if MySQL service is running
# On Windows:
sc query MySQL80
# Or check in Services (services.msc)
```

### Step 2: Create the Database Manually

Connect to MySQL and run:

```sql
-- Connect to MySQL (use your MySQL client or command line)
mysql -u root -p

-- Enter password when prompted (default is 'pass' based on config)

-- Create the database
CREATE DATABASE IF NOT EXISTS quiz_attempt_violation_db 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

-- Verify it was created
SHOW DATABASES LIKE 'quiz_attempt_violation_db';

-- Exit MySQL
EXIT;
```

### Step 3: Verify Database Credentials

Check `quiz_app/quiz_app/src/main/resources/application.properties`:
- Username: `root`
- Password: `pass`
- Database: `quiz_attempt_violation_db`
- Host: `localhost:3306`

**If your MySQL password is different**, update line 7 in `application.properties`:
```properties
spring.datasource.password=YOUR_ACTUAL_PASSWORD
```

### Step 4: Restart the Quiz Attempt Service

1. **Stop the current service** (process ID 16936):
   ```bash
   # Find and stop the process
   taskkill /PID 16936 /F
   ```

2. **Rebuild the project** (to include Flyway):
   ```bash
   cd quiz_app/quiz_app
   mvn clean install
   ```

3. **Start the service again**:
   ```bash
   mvn spring-boot:run
   ```

4. **Watch the logs** for:
   - ✅ "Flyway migration successful"
   - ✅ "Started QuizAppApplication"
   - ❌ Any database connection errors

### Step 5: Verify Tables Were Created

After the service starts, check if tables exist:

```sql
USE quiz_attempt_violation_db;
SHOW TABLES;
```

You should see tables like:
- `quiz_attempts`
- `attempt_answers`
- `quiz_violations`
- `quiz_warnings`
- etc.

## Alternative: Manual Database Setup

If Flyway doesn't work, you can manually run the SQL script:

```bash
# Run the complete schema script
mysql -u root -p quiz_attempt_violation_db < databases/quiz_attempt_service_fixed_schema.sql
```

## Troubleshooting

### If MySQL connection fails:
1. Check MySQL is running: `sc query MySQL80`
2. Verify port 3306 is open: `netstat -ano | findstr :3306`
3. Test connection: `mysql -u root -p -h localhost`

### If password is wrong:
- Update `application.properties` with correct password
- Restart the service

### If database exists but tables don't:
- Check Flyway logs in service startup
- Manually run the V1 migration script
- Check Flyway configuration in `application.properties`

## Quick Test

After setup, test the connection:
```bash
curl http://localhost:8084/actuator/health
```

Should return service health status.

