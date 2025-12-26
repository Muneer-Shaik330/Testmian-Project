# QuizPolicy.java Fix - Microservices Database References

## Problem
The `QuizPolicy.java` file in the **Quiz Attempt and Violation service** was trying to reference `Quiz` and `User` entities that don't exist in this service (they're in different microservices). This caused "cannot find symbol" compilation errors.

## Solution
Replaced @ManyToOne entity relationships with simple @Column foreign key references following microservices best practices.

## Changes Made

### Before (With @ManyToOne relationships):
```java
@ManyToOne
@JoinColumn(name = "quiz_id", nullable = false)
private Quiz quiz;  // ❌ This entity doesn't exist in this service

@ManyToOne
@JoinColumn(name = "created_by")
private User createdBy;  // ❌ This entity doesn't exist in this service
```

### After (With reference IDs):
```java
@Column(name = "quiz_id", nullable = false)
private Integer quizId;  // ✅ Use reference ID instead

@Column(name = "created_by")
private Long createdBy;  // ✅ Use reference ID instead
```

## Why This Fix is Correct
1. **Microservices Architecture**: Each service should only reference its own entities
2. **Inter-service Communication**: Use IDs for cross-service references, not direct entity relationships
3. **Database Independence**: Different services have their own databases
4. **Avoid Cross-database FKs**: MySQL doesn't support foreign keys between different databases

## Database Schema Impact
- The `quiz_policies` table in the Quiz Attempt service database will have:
  - `quiz_id` (Integer) - foreign key reference to Quiz Creation service
  - `created_by` (Long) - foreign key reference to Auth service
- These are now simple integer/long columns, not foreign key constraints

## Result
✅ All "cannot find symbol class Quiz" and "cannot find symbol class User" errors are resolved
✅ Microservices architecture is properly maintained
✅ No cross-database foreign key dependencies