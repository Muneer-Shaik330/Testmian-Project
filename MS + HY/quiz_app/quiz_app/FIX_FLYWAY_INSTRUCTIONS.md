# Fix Flyway Failed Migration V2

## Quick Fix Steps

### Step 1: Connect to MySQL
Open MySQL command line or MySQL Workbench and connect to your database.

### Step 2: Run this SQL command

```sql
USE quiz_attempt_violation_db;

-- Delete the failed migration record
DELETE FROM flyway_schema_history WHERE version = '2' AND success = 0;

-- Verify it's deleted
SELECT * FROM flyway_schema_history ORDER BY installed_rank;
```

### Step 3: Restart the Service
After running the SQL, restart your Spring Boot service. The migration will run again automatically.

## Alternative: Using MySQL Command Line

If you have MySQL command line installed:

```bash
mysql -u root -pMuneer@123 -e "USE quiz_attempt_violation_db; DELETE FROM flyway_schema_history WHERE version = '2' AND success = 0;"
```

## What This Does

- Removes the failed migration record from Flyway's schema history
- Allows Flyway to re-run the migration on next startup
- The migration is now idempotent (safe to run multiple times), so it won't fail if the column already exists

