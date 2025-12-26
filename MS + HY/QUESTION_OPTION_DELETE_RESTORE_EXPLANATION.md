# Question & Option Delete/Restore Flow - Complete Explanation

## 🔍 **Key Finding: Options are NOT automatically deleted/restored with questions**

When you delete or restore a question in the UI, **the option delete/restore APIs are NOT being called**. Options maintain their own independent `deletedAt` status.

---

## 📱 **Frontend Flow (UI)**

### **1. When User Deletes a Question:**

**Location:** `QuestionList.jsx` → `handleDelete()`

```javascript
const handleDelete = async (id) => {
  try {
    await deleteQuestion(id)  // Calls DELETE /api/questions/{id}
    toast.success('Question deleted successfully')
    await loadQuestions(page, search)
  } catch (err) {
    console.error('Failed to delete question:', err)
    toast.error(err.message || 'Failed to delete question')
  }
}
```

**What happens:**
1. Frontend calls `DELETE /api/questions/{id}`
2. **Only the question is deleted** - options are NOT touched
3. Question list is refreshed

### **2. When User Restores a Question:**

**Location:** `QuestionList.jsx` → `handleRestore()`

```javascript
const handleRestore = async (id) => {
  try {
    await restoreQuestion(id)  // Calls PATCH /api/questions/{id}/restore
    toast.success('Question restored successfully')
    await loadQuestions(page, search)
  } catch (err) {
    console.error('Failed to restore question:', err)
    toast.error(err.message || 'Failed to restore question')
  }
}
```

**What happens:**
1. Frontend calls `PATCH /api/questions/{id}/restore`
2. **Only the question is restored** - options are NOT touched
3. Question list is refreshed

---

## 🖥️ **Backend Flow**

### **1. Question Deletion (`QuestionService.softDeleteQuestion()`)**

**Location:** `QuestionService.java` - Lines 333-340

```java
public void softDeleteQuestion(Integer id) {
    Question question = questionRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Question not found"));

    question.setDeletedAt(LocalDateTime.now());
    question.setIsActive(false);
    questionRepository.save(question);
    // ⚠️ NO CODE TO DELETE OPTIONS - Options remain unchanged
}
```

**What happens:**
- ✅ Sets `question.deletedAt = now()`
- ✅ Sets `question.isActive = false`
- ❌ **Does NOT delete options**
- ❌ **Does NOT call `optionService.deleteOption()`**

### **2. Question Restoration (`QuestionService.restoreQuestion()`)**

**Location:** `QuestionService.java` - Lines 342-352

```java
public Question restoreQuestion(Integer id) {
    Question question = questionRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Question not found"));

    if (question.getDeletedAt() != null) {
        question.setDeletedAt(null);
        question.setIsActive(true);
        questionRepository.save(question);
        // ⚠️ NO CODE TO RESTORE OPTIONS - Options remain unchanged
    }
    return question;
}
```

**What happens:**
- ✅ Clears `question.deletedAt = null`
- ✅ Sets `question.isActive = true`
- ❌ **Does NOT restore options**
- ❌ **Does NOT call `optionService.restoreOption()`**

---

## 🔍 **How Options Are Filtered**

### **Option Fetching (`OptionService.getOptionsByQuestion()`)**

**Location:** `OptionService.java` - Lines 23-30

```java
public List<Option> getOptionsByQuestion(Integer questionId) {
    Question question = questionRepository.findById(questionId)
            .orElseThrow(() -> new RuntimeException("Question not found."));
    return optionRepository.findByQuestion(question)
            .stream()
            .filter(o -> o.getDeletedAt() == null)  // ⚠️ Filters out deleted options
            .toList();
}
```

**What this means:**
- When fetching options for a question, **only options with `deletedAt == null` are returned**
- Deleted options are **hidden** but **still exist in the database**
- The question's deletion status does NOT affect which options are returned
- Options are filtered based on **their own `deletedAt` field**, not the question's status

---

## 📊 **Current Behavior Summary**

### **Scenario 1: Delete a Question**
```
Question: deletedAt = 2024-01-15 10:00:00, isActive = false
Option A: deletedAt = null (still active)
Option B: deletedAt = null (still active)
Option C: deletedAt = null (still active)
Option D: deletedAt = null (still active)

Result: Question is deleted, but all options remain active in database
```

### **Scenario 2: Restore a Question**
```
Question: deletedAt = null, isActive = true (restored)
Option A: deletedAt = null (still active)
Option B: deletedAt = null (still active)
Option C: deletedAt = null (still active)
Option D: deletedAt = null (still active)

Result: Question is restored, options remain as they were
```

### **Scenario 3: Delete a Question with Some Deleted Options**
```
Question: deletedAt = 2024-01-15 10:00:00, isActive = false
Option A: deletedAt = null (active)
Option B: deletedAt = 2024-01-10 08:00:00 (already deleted)
Option C: deletedAt = null (active)
Option D: deletedAt = null (active)

Result: 
- Question is deleted
- Option B remains deleted (unchanged)
- Options A, C, D remain active (unchanged)
```

### **Scenario 4: Restore a Question with Some Deleted Options**
```
Question: deletedAt = null, isActive = true (restored)
Option A: deletedAt = null (active)
Option B: deletedAt = 2024-01-10 08:00:00 (still deleted - NOT restored)
Option C: deletedAt = null (active)
Option D: deletedAt = null (active)

Result:
- Question is restored
- Option B remains deleted (NOT automatically restored)
- Only active options (A, C, D) will be visible when fetching options
```

---

## ❌ **What Does NOT Happen**

1. **Options are NOT automatically deleted** when a question is deleted
2. **Options are NOT automatically restored** when a question is restored
3. **The option delete/restore APIs are NOT called** from question delete/restore operations
4. **Cascading delete/restore is NOT implemented**

---

## ✅ **What Actually Happens**

1. **Question deletion/restoration is independent** of options
2. **Options maintain their own `deletedAt` status**
3. **When fetching options**, only non-deleted options are returned (filtered by `deletedAt == null`)
4. **Options can be individually deleted/restored** using the option APIs:
   - `DELETE /api/options/{id}` - Delete an option
   - `PATCH /api/options/{id}/restore` - Restore an option

---

## 🔧 **How Options Appear to Be "Deleted/Restored"**

Even though options aren't automatically deleted/restored, they **appear** to be affected because:

1. **When fetching options for a question**, `getOptionsByQuestion()` filters out deleted options
2. **Deleted options won't show up** in the UI even if the question is active
3. **If you restore a question**, only the options that were never deleted (or were manually restored) will be visible

---

## 📝 **Database State Examples**

### **Example 1: Question Deleted, Options Active**
```sql
-- Question table
question_id | deleted_at           | is_active
1          | 2024-01-15 10:00:00  | false

-- Options table
option_id | question_id | deleted_at | option_text
1         | 1           | NULL       | Option A
2         | 1           | NULL       | Option B
3         | 1           | NULL       | Option C
4         | 1           | NULL       | Option D

-- When fetching options for question 1:
-- Result: [] (empty) - because question is deleted, options might not be fetched
-- OR if fetched: [Option A, B, C, D] - because options are not deleted
```

### **Example 2: Question Restored, Some Options Deleted**
```sql
-- Question table
question_id | deleted_at | is_active
1          | NULL       | true

-- Options table
option_id | question_id | deleted_at           | option_text
1         | 1           | NULL                 | Option A
2         | 1           | 2024-01-10 08:00:00  | Option B
3         | 1           | NULL                 | Option C
4         | 1           | NULL                 | Option D

-- When fetching options for question 1:
-- Result: [Option A, Option C, Option D] - Option B is filtered out
```

---

## 🎯 **Summary**

### **Question Delete/Restore APIs:**
- `DELETE /api/questions/{id}` - Only deletes the question
- `PATCH /api/questions/{id}/restore` - Only restores the question

### **Option Delete/Restore APIs:**
- `DELETE /api/options/{id}` - Deletes an individual option
- `PATCH /api/options/{id}/restore` - Restores an individual option

### **Key Points:**
1. ✅ **Question and option deletion/restoration are independent**
2. ✅ **Options are NOT automatically deleted/restored with questions**
3. ✅ **The option APIs exist but are NOT called from question operations**
4. ✅ **Options are filtered when fetched** (only non-deleted options are returned)
5. ✅ **To delete/restore options**, you must call the option APIs directly

---

## 💡 **If You Want Cascading Delete/Restore**

If you want options to be automatically deleted/restored when a question is deleted/restored, you would need to:

1. **Modify `QuestionService.softDeleteQuestion()`** to also delete all options:
```java
public void softDeleteQuestion(Integer id) {
    Question question = questionRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Question not found"));

    question.setDeletedAt(LocalDateTime.now());
    question.setIsActive(false);
    questionRepository.save(question);
    
    // ✨ ADD THIS: Delete all options for this question
    List<Option> options = optionRepository.findByQuestion(question);
    for (Option option : options) {
        if (option.getDeletedAt() == null) {
            option.setDeletedAt(LocalDateTime.now());
            optionRepository.save(option);
        }
    }
}
```

2. **Modify `QuestionService.restoreQuestion()`** to also restore all options:
```java
public Question restoreQuestion(Integer id) {
    Question question = questionRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Question not found"));

    if (question.getDeletedAt() != null) {
        question.setDeletedAt(null);
        question.setIsActive(true);
        questionRepository.save(question);
        
        // ✨ ADD THIS: Restore all options for this question
        List<Option> options = optionRepository.findByQuestion(question);
        for (Option option : options) {
            if (option.getDeletedAt() != null) {
                option.setDeletedAt(null);
                option.setUpdatedAt(LocalDateTime.now());
                optionRepository.save(option);
            }
        }
    }
    return question;
}
```

**Currently, this cascading behavior is NOT implemented.**

