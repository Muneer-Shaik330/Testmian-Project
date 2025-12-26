# Controller API Usage Report

This report analyzes which API endpoints in the controllers are used by the frontend and which are used internally.

## Analysis Date
Generated: 2025-01-XX

---

## 1. QuizAttemptController (`/attempts`)

### Endpoints:

#### ✅ POST `/attempts/start-by-assignment`
- **Frontend Usage:** ✅ **USED**
  - Called from: `attemptService.js` → `startAttemptByAssignment()`
  - Used in: `CandidateTerms.jsx`, `QuizPage.jsx`
- **Internal Usage:** ❌ Not used internally
- **Status:** **ACTIVE**

#### ✅ POST `/attempts/answer`
- **Frontend Usage:** ✅ **USED**
  - Called from: `attemptService.js` → `submitAnswer()`
  - Used in: `QuizPage.jsx`
- **Internal Usage:** ❌ Not used internally
- **Status:** **ACTIVE**

#### ✅ POST `/attempts/submit/{attemptId}`
- **Frontend Usage:** ✅ **USED**
  - Called from: `attemptService.js` → `submitAttempt()`
  - Used in: `QuizPage.jsx`
- **Internal Usage:** ❌ Not used internally
- **Status:** **ACTIVE**

#### ✅ GET `/attempts/{attemptId}/status`
- **Frontend Usage:** ✅ **USED**
  - Called from: `attemptService.js` → `getAttemptStatus()`
  - Used in: `QuizPage.jsx`, `CandidateAttemptDetails.jsx`, `AttemptDetailsModal.jsx`, `QuizDetails.jsx`
- **Internal Usage:** ✅ **USED**
  - Called by: `QuizMonitoringController.saveSnapshot()` (to extract candidateId)
  - Called by: `QuizMonitoringService.recordViolation()`, `recordViolationWithImage()`, `createAndSaveWarning()`, `autoSubmitQuiz()`
- **Status:** **ACTIVE**

#### ✅ GET `/attempts/{attemptId}/questions`
- **Frontend Usage:** ✅ **USED**
  - Called from: `attemptService.js` → `getAttemptQuestions()`
  - Used in: `QuizPage.jsx`, `CandidateAttemptDetails.jsx`, `AttemptDetailsModal.jsx`
- **Internal Usage:** ❌ Not used internally
- **Status:** **ACTIVE**

#### ✅ GET `/attempts/{attemptId}/timer`
- **Frontend Usage:** ✅ **USED**
  - Called from: `attemptService.js` → `getAttemptTimer()`
  - Used in: `QuizPage.jsx`
- **Internal Usage:** ❌ Not used internally
- **Status:** **ACTIVE**

#### ✅ POST `/attempts/{attemptId}/snapshot`
- **Frontend Usage:** ✅ **USED**
  - Called from: `attemptService.js` → `saveAttemptSnapshot()`
  - Used in: `CandidateTerms.jsx`
- **Internal Usage:** ❌ Not used internally
- **Status:** **ACTIVE**

**Summary for QuizAttemptController:**
- **Total Endpoints:** 7
- **Used by Frontend:** 7
- **Used Internally:** 1 (`/status` is used internally)
- **Unused:** 0

---

## 2. QuizMonitoringController (`/api`)

### Endpoints:

#### ✅ POST `/api/attempt/{attemptId}/violation`
- **Frontend Usage:** ✅ **USED**
  - Called from: `attemptService.js` → `recordViolation()`
  - Used in: `QuizPage.jsx`, `useProctoring.js`
- **Internal Usage:** ❌ Not used internally
- **Status:** **ACTIVE**

#### ✅ POST `/api/attempt/{attemptId}/violation/snapshot`
- **Frontend Usage:** ✅ **USED**
  - Called from: `attemptService.js` → `recordSnapshot()`
  - Used in: `QuizPage.jsx` (for periodic snapshots)
- **Internal Usage:** ❌ Not used internally
- **Status:** **ACTIVE**

#### ✅ GET `/api/quiz-monitoring/violations/{attemptId}`
- **Frontend Usage:** ✅ **USED**
  - Called from: `attemptService.js` → `getAttemptViolations()`
  - Used in: `CandidateAttemptDetails.jsx`, `AttemptDetailsModal.jsx`
- **Internal Usage:** ❌ Not used internally
- **Status:** **ACTIVE**

#### ✅ GET `/api/quiz-monitoring/status/{attemptId}`
- **Frontend Usage:** ✅ **USED**
  - Called from: `attemptService.js` → `getMonitoringStatus()`
  - Used in: `QuizPage.jsx`
- **Internal Usage:** ❌ Not used internally
- **Status:** **ACTIVE**

#### ✅ GET `/api/violations/**`
- **Frontend Usage:** ✅ **USED**
  - Used for serving violation/snapshot images
  - Referenced in: `CandidateAttemptDetails.jsx` (image URLs like `/api/violations/violations/39/initial_snapshot_...jpg`)
- **Internal Usage:** ❌ Not used internally
- **Status:** **ACTIVE**

**Summary for QuizMonitoringController:**
- **Total Endpoints:** 5
- **Used by Frontend:** 5
- **Used Internally:** 0
- **Unused:** 0

---

## 3. QuizPolicyController (`/api/quiz-policies`)

### Endpoints:

#### ✅ GET `/api/quiz-policies/quiz/{quizId}`
- **Frontend Usage:** ✅ **USED**
  - Called from: `attemptService.js` → `getQuizPolicy()`
  - Used in: `AssignQuiz.jsx`, `QuizPage.jsx`
- **Internal Usage:** ✅ **USED**
  - Called by: `QuizAttemptService.getQuizQuestions()` (to get policy for quiz)
- **Status:** **ACTIVE**

#### ✅ PUT `/api/quiz-policies/quiz/{quizId}`
- **Frontend Usage:** ✅ **USED**
  - Called from: `attemptService.js` → `updateQuizPolicy()`
  - Used in: `AssignQuiz.jsx`
- **Internal Usage:** ❌ Not used internally
- **Status:** **ACTIVE**

#### ✅ POST `/api/quiz-policies`
- **Frontend Usage:** ✅ **USED**
  - Called from: `attemptService.js` → `createQuizPolicy()`
  - Used in: `AssignQuiz.jsx`
- **Internal Usage:** ❌ Not used internally
- **Status:** **ACTIVE**

#### ✅ GET `/api/quiz-policies/exists/{quizId}`
- **Frontend Usage:** ✅ **USED**
  - Called from: `attemptService.js` → `checkQuizPolicyExists()`
  - Used in: `AssignQuiz.jsx`
- **Internal Usage:** ❌ Not used internally
- **Status:** **ACTIVE**

#### ❌ POST `/api/quiz-policies/default/{quizId}`
- **Frontend Usage:** ❌ **NOT USED**
  - No references found in frontend code
- **Internal Usage:** ❌ Not used internally
- **Status:** **UNUSED**

**Summary for QuizPolicyController:**
- **Total Endpoints:** 5
- **Used by Frontend:** 4
- **Used Internally:** 1 (`GET /quiz/{quizId}` is used internally)
- **Unused:** 1 (`POST /default/{quizId}`)

---

## 4. QuizTimerController (`/api/quiz-timer`)

### Endpoints:

#### ✅ GET `/api/quiz-timer/{attemptId}/remaining`
- **Frontend Usage:** ✅ **USED**
  - Called from: `attemptService.js` → `getQuizTimerRemaining()`
  - Used in: `QuizPage.jsx`
- **Internal Usage:** ❌ Not used internally
- **Status:** **ACTIVE**

#### ❌ GET `/api/quiz-timer/{attemptId}/status`
- **Frontend Usage:** ❌ **NOT USED**
  - No references found in frontend code
  - Note: Timer status is included in `/attempts/{attemptId}/status` response
- **Internal Usage:** ❌ Not used internally
- **Status:** **UNUSED** (redundant - timer status is available via `/attempts/{attemptId}/status`)

#### ❌ GET `/api/quiz-timer/{attemptId}/has-timed-out`
- **Frontend Usage:** ❌ **NOT USED**
  - No references found in frontend code
  - Note: Timeout status is included in `/api/quiz-timer/{attemptId}/remaining` response
- **Internal Usage:** ❌ Not used internally
- **Status:** **UNUSED** (redundant - timeout status is available via `/remaining` endpoint)

**Summary for QuizTimerController:**
- **Total Endpoints:** 3
- **Used by Frontend:** 1
- **Used Internally:** 0
- **Unused:** 2 (`/status` and `/has-timed-out`)

---

## Overall Summary

### Total Endpoints Across All Controllers: 20

### Used by Frontend: 17
### Used Internally: 2
### Unused: 3

### Unused Endpoints:

1. **QuizPolicyController:**
   - ❌ `POST /api/quiz-policies/default/{quizId}` - Not used by frontend or internally

2. **QuizTimerController:**
   - ❌ `GET /api/quiz-timer/{attemptId}/status` - Not used (redundant with `/attempts/{attemptId}/status`)
   - ❌ `GET /api/quiz-timer/{attemptId}/has-timed-out` - Not used (redundant with `/remaining` endpoint)

---

## Recommendations

### 1. QuizPolicyController - `POST /api/quiz-policies/default/{quizId}`
- **Recommendation:** Consider removing if not needed, or keep for future admin functionality
- **Reason:** Not currently used, but might be useful for admin to create default policies

### 2. QuizTimerController - `GET /api/quiz-timer/{attemptId}/status`
- **Recommendation:** **REMOVE** - Redundant endpoint
- **Reason:** Timer status is already included in `/attempts/{attemptId}/status` response, which is used by frontend

### 3. QuizTimerController - `GET /api/quiz-timer/{attemptId}/has-timed-out`
- **Recommendation:** **REMOVE** - Redundant endpoint
- **Reason:** Timeout status (`hasTimedOut`) is already included in `/api/quiz-timer/{attemptId}/remaining` response, which is used by frontend

---

## Notes

- All endpoints in `QuizAttemptController` and `QuizMonitoringController` are actively used
- Timer-related endpoints have some redundancy - the `/status` and `/has-timed-out` endpoints provide information that's already available in other endpoints
- The `/attempts/{attemptId}/status` endpoint includes timer and monitoring information, making some dedicated timer endpoints redundant

