# ServiceCommunicationService Usage Report

This report analyzes which methods in `ServiceCommunicationService` are used by each service and which methods are unused.

## Analysis Date
Generated: 2025-01-XX

---

## Public Methods in ServiceCommunicationService

### 1. `validateAssignment(Long assignmentId)`
- **Used by:** QuizAttemptService
- **Usage:** Called in `startQuizAttempt()` to validate assignment before starting quiz

### 2. `getQuizQuestionIds(Long assignmentId)`
- **Used by:** QuizAttemptService
- **Usage:** Called in `startQuizAttempt()` and `getQuizQuestions()` to get question IDs for an assignment

### 3. `checkQuestionsArchivedStatus(List<Integer> questionIds)`
- **Used by:** ❌ **NOT USED** - No references found in any service or controller

### 4. `getQuestionDetails(Long questionId)`
- **Used by:** AnalyticsService
- **Usage:** Called in `getQuestionAnalysis()` to get question details for analytics

### 5. `getQuestionOptions(Long questionId)`
- **Used by:** ServiceCommunicationService (internal only)
- **Usage:** Called internally within `getRandomizedQuestions()` to fetch options for questions
- **Note:** Not used by any external service or controller, only used internally

### 6. `validateOption(Long optionId)`
- **Used by:** QuizAttemptService, AnalyticsService
- **Usage:** 
  - QuizAttemptService: Called in `submitAnswer()` to validate selected option
  - AnalyticsService: Called in `getQuestionAnalysis()` for option validation

### 7. `getCandidateInfo(Long candidateId)`
- **Used by:** QuizAttemptService, ScoringService, QuizMonitoringService, AnalyticsService
- **Usage:** 
  - QuizAttemptService: Called in `getAttemptStatus()` and `submitQuizAttempt()` to get candidate information
  - ScoringService: Called in `calculateAndSaveScores()` to get candidate details
  - QuizMonitoringService: Called in `recordViolation()` and `recordViolationWithImage()` to get candidate name
  - AnalyticsService: Called in `getLatestTestRecords()` to get candidate information

### 8. `getRandomizedQuestions(Integer categoryId, String difficultyKey, int limit)`
- **Used by:** ❌ **NOT USED** - No references found in any service or controller

### 9. `getQuestionsByIds(List<Long> questionIds)`
- **Used by:** QuizAttemptService
- **Usage:** Called in `startQuizAttempt()` and `getQuizQuestions()` to get question details by IDs

### 10. `getAssignmentById(Long assignmentId)`
- **Used by:** QuizAttemptService, QuizTimerService, QuizMonitoringService, AnalyticsService
- **Usage:** 
  - QuizAttemptService: Called in `getQuizQuestions()`, `submitQuizAttempt()`, `autoSubmitQuiz()` to get assignment details
  - QuizTimerService: Called in `getRemainingTimeSeconds()` and `getTimerStatus()` to get assignment duration
  - QuizMonitoringService: Called in `recordViolation()`, `recordViolationWithImage()`, `createAndSaveWarning()`, `autoSubmitQuiz()` to get assignment details
  - AnalyticsService: Called in `getLatestTestRecords()` and `getCandidatesWithStatus()` to get assignment information

### 11. `getUserInfo(Long userId)`
- **Used by:** QuizAttemptService
- **Usage:** Called in `submitQuizAttempt()` to get admin/user information who assigned the quiz

### 12. `updateAssignmentStatus(Long assignmentId, String statusKey)`
- **Used by:** QuizAttemptService
- **Usage:** Called in `startQuizAttempt()` and `submitQuizAttempt()`, `autoSubmitQuiz()` to update assignment status

### 13. `markMagicLinkAsUsed(Long assignmentId)`
- **Used by:** QuizAttemptService
- **Usage:** Called in `startQuizAttempt()` to mark magic link as used when quiz starts

### 14. `getQuizDetails(Long quizId)`
- **Used by:** QuizAttemptService, QuizTimerService, AnalyticsService
- **Usage:** 
  - QuizAttemptService: Called in `getQuizQuestions()` to get quiz details
  - QuizTimerService: Called in `getRemainingTimeSeconds()` to get quiz duration
  - AnalyticsService: Called in `getLatestTestRecords()` and `getCandidatesWithStatus()` to get quiz information

### 15. `getQuizSummaryFromCreationService(Long quizId)`
- **Used by:** AnalyticsService
- **Usage:** Called in `getCategoryPerformance()` to get quiz summary

### 16. `getTotalQuizzesCount()`
- **Used by:** AnalyticsService
- **Usage:** Called in `getDashboardOverview()` and `getAdminDashboardMetadata()` to get total quizzes count

### 17. `getAllCandidates()`
- **Used by:** AnalyticsService
- **Usage:** Called in `getCandidatesWithStatus()` to get all candidates

### 18. `getTotalCandidatesCount()`
- **Used by:** AnalyticsService
- **Usage:** Called in `getDashboardOverview()` and `getAdminDashboardMetadata()` to get total candidates count

### 19. `getTotalQuestionsCount()`
- **Used by:** AnalyticsService
- **Usage:** Called in `getDashboardOverview()` to get total questions count

### 20. `getAllAssignments()`
- **Used by:** AnalyticsService
- **Usage:** Called in `getCandidatesWithStatus()` to get all assignments

### 21. `getActiveInactiveQuizCounts()`
- **Used by:** AnalyticsService
- **Usage:** Called in `getAdminDashboardMetadata()` to get active/inactive quiz counts

---

## Usage Summary by Service

### QuizAttemptService
**Methods Used:**
1. ✅ `validateAssignment()`
2. ✅ `getQuizQuestionIds()`
3. ✅ `getQuestionsByIds()`
4. ✅ `getQuizDetails()`
5. ✅ `getAssignmentById()`
6. ✅ `getCandidateInfo()`
7. ✅ `getUserInfo()`
8. ✅ `updateAssignmentStatus()`
9. ✅ `markMagicLinkAsUsed()`
10. ✅ `validateOption()`

### ScoringService
**Methods Used:**
1. ✅ `getAssignmentById()`
2. ✅ `getCandidateInfo()`

### ScoreService
**Methods Used:**
- ❌ **NONE** - ScoreService does not use ServiceCommunicationService

### QuizTimerService
**Methods Used:**
1. ✅ `getAssignmentById()`
2. ✅ `getQuizDetails()`

### QuizMonitoringService
**Methods Used:**
1. ✅ `getAssignmentById()`
2. ✅ `getCandidateInfo()`

### AnalyticsService
**Methods Used:**
1. ✅ `getTotalQuizzesCount()`
2. ✅ `getTotalCandidatesCount()`
3. ✅ `getTotalQuestionsCount()`
4. ✅ `getCandidateInfo()`
5. ✅ `getAssignmentById()`
6. ✅ `getQuizDetails()`
7. ✅ `getQuestionDetails()`
8. ✅ `validateOption()`
9. ✅ `getQuizSummaryFromCreationService()`
10. ✅ `getActiveInactiveQuizCounts()`
11. ✅ `getAllCandidates()`
12. ✅ `getAllAssignments()`

### Controllers
**Methods Used:**
- ❌ **NONE** - No controllers directly use ServiceCommunicationService (all access is through services)

---

## Unused Methods

### ❌ `checkQuestionsArchivedStatus(List<Integer> questionIds)`
- **Status:** NOT USED
- **Description:** Checks if questions are archived
- **Recommendation:** Consider removing if not needed for future features

### ❌ `getQuestionOptions(Long questionId)`
- **Status:** NOT USED EXTERNALLY (only used internally by `getRandomizedQuestions()`)
- **Description:** Gets options for a question
- **Recommendation:** Since `getRandomizedQuestions()` is unused, this method is effectively unused. Consider removing both if not needed. Note: Options are already included in `getQuestionsByIds()` response

### ❌ `getRandomizedQuestions(Integer categoryId, String difficultyKey, int limit)`
- **Status:** NOT USED
- **Description:** Gets randomized questions by category and difficulty
- **Recommendation:** Consider removing if not needed. Note: Questions are fetched via assignment in `getQuizQuestionIds()`

---

## Summary

### Total Public Methods: 21
### Used Methods: 18
### Unused Methods: 3 (2 completely unused, 1 only used internally by another unused method)

### Unused Methods:
1. `checkQuestionsArchivedStatus()`
2. `getQuestionOptions()`
3. `getRandomizedQuestions()`

### Most Used Methods:
1. `getAssignmentById()` - Used by 4 services (QuizAttemptService, QuizTimerService, QuizMonitoringService, AnalyticsService)
2. `getCandidateInfo()` - Used by 4 services (QuizAttemptService, ScoringService, QuizMonitoringService, AnalyticsService)
3. `getQuizDetails()` - Used by 3 services (QuizAttemptService, QuizTimerService, AnalyticsService)

### Services Using ServiceCommunicationService:
1. ✅ QuizAttemptService - 10 methods
2. ✅ ScoringService - 2 methods
3. ❌ ScoreService - 0 methods (does not use ServiceCommunicationService)
4. ✅ QuizTimerService - 2 methods
5. ✅ QuizMonitoringService - 2 methods
6. ✅ AnalyticsService - 12 methods

---

## Recommendations

1. **Remove unused methods** if they are not planned for future use:
   - `checkQuestionsArchivedStatus()`
   - `getQuestionOptions()` (options are already included in question details)
   - `getRandomizedQuestions()` (questions are fetched via assignments)

2. **ScoreService** does not use ServiceCommunicationService at all. This is expected as it only works with local score data.

3. **AnalyticsService** is the heaviest user of ServiceCommunicationService with 12 methods, which is expected for analytics functionality.

