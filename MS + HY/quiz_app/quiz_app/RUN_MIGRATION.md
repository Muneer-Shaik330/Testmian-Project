# Quick Fix: Create Tables Manually

## Problem
The error shows: `Table 'quiz_attempt_violation_db.quiz_attempts' doesn't exist`

This means the database exists and connection works, but tables haven't been created yet.

## Solution: Run Migration Manually

### Option 1: Run SQL Script (Fastest)

1. **Open MySQL command line:**
   ```bash
   mysql -u root -p
   # Enter password: Muneer@123
   ```

2. **Run the migration script:**
   ```sql
   SOURCE quiz_app/quiz_app/create_tables_manually.sql;
   ```

   OR copy and paste the entire content of `create_tables_manually.sql` into MySQL.

3. **Verify tables were created:**
   ```sql
   USE quiz_attempt_violation_db;
   SHOW TABLES;
   ```

   You should see tables like:
   - quiz_attempts
   - attempt_answers
   - quiz_violations
   - etc.

### Option 2: Let Flyway Run Automatically (After Restart)

1. **Stop the service:**
   ```powershell
   # Find process
   netstat -ano | findstr :8084
   # Kill it (replace PID)
   taskkill /PID <PID> /F
   ```

2. **Rebuild the project:**
   ```powershell
   cd quiz_app/quiz_app
   mvn clean install
   ```

3. **Start the service:**
   ```powershell
   mvn spring-boot:run
   ```

4. **Watch logs for Flyway migration messages:**
   - Look for "Flyway migration successful"
   - Or "Migrating schema..."

### Option 3: Use PowerShell Script

```powershell
cd quiz_app/quiz_app
$password = "Muneer@123"
Get-Content create_tables_manually.sql | mysql -u root -p$password
```

## After Tables Are Created

Once tables exist, the quiz attempt should work! Try starting a quiz again.

## Verify It Works

Test the endpoint:
```bash
curl http://localhost:8084/actuator/health
```

Or try starting a quiz attempt from the frontend again.

