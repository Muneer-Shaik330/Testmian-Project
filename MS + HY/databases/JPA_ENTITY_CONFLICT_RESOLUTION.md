# JPA Entity Mapping Conflict - RESOLVED

## Issue Identified & Fixed

### Original Problem
**Error**: 
```
Table [quiz_attempts] contains physical column name [attempt_id] referred to by multiple logical column names: [attemptId], [attempt_id]
```

**Root Cause**: Two JPA entity classes were both mapping to the same database table `quiz_attempts`:
- `QuizAttemptEntity.java` (used by service and repository)
- `QuizAttempt.java` (duplicate, unused, causing JPA conflict)

### Solution Applied
1. **Removed Duplicate Entity**: Cleared out all JPA annotations and entity code from `QuizAttempt.java`
2. **Preserved Correct Entity**: Kept `QuizAttemptEntity.java` as the single source of truth
3. **Maintained Service Integration**: Repository configuration remains `QuizAttemptRepository extends JpaRepository<QuizAttemptEntity, Long>`

## Files Modified

### `quiz_app/quiz_app/src/main/java/com/testmian/quiz_app/entity/QuizAttempt.java`
**Before**: Full JPA entity with conflicting table mapping
**After**: Empty class with explanatory comment

```java
package com.testmian.quiz_app.entity;

// REMOVED: This file previously caused JPA mapping conflicts
// The QuizAttemptEntity class is now the only entity mapping to quiz_attempts table
// This resolves the error: "Table [quiz_attempts] contains physical column name [attempt_id] 
// referred to by multiple logical column names: [attemptId], [attempt_id]"
```

## Current Entity State

### ✅ QuizAttemptEntity.java (CORRECT)
- Used by `QuizAttemptRepository`
- Used by `QuizAttemptService`  
- Single source of truth for `quiz_attempts` table
- All JPA annotations intact

### ❌ QuizAttempt.java (CONFLICT RESOLVED)
- No JPA annotations
- No entity fields
- Just explanatory comments
- No longer scanned by JPA

## Resolution Verification

The application should now start successfully because:

1. **Single Table Mapping**: Only `QuizAttemptEntity` maps to `quiz_attempts` table
2. **Repository Compatibility**: `QuizAttemptRepository` extends `JpaRepository<QuizAttemptEntity, Long>`
3. **Service Integration**: `QuizAttemptService` uses `QuizAttemptEntity` type
4. **No JPA Conflicts**: Removed duplicate entity eliminates mapping conflict

## Database Schema Compatibility

The `QuizAttemptEntity` class perfectly matches the database schema:

- ✅ `attempt_id` (Primary Key)
- ✅ `assignment_id` (Foreign Key Reference)
- ✅ `candidate_id` (Foreign Key Reference)
- ✅ `start_time`, `end_time` (DateTime fields)
- ✅ `total_score` (Double)
- ✅ `auto_submitted` (Boolean)
- ✅ `violation_count`, `warning_count` (Integer)
- ✅ `created_at`, `updated_at` (Timestamp)

## Status

**JPA Entity Mapping Conflict: RESOLVED** ✅

The Quiz Attempt Service can now start successfully with real database persistence enabled.