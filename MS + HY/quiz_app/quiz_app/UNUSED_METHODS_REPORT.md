# Unused Methods Report - Quiz App Services

This report identifies methods in the quiz_app services that are not being used in controllers, internally within services, or in service-to-service communication.

## Analysis Date
Generated: 2025-01-XX

---

## 1. QuizAttemptService

### Public Methods:
1. ✅ `startQuizAttempt(Long assignmentId, Long candidateId)` - **USED** in QuizAttemptController
2. ✅ `submitAnswer(Long attemptId, Long questionId, Long selectedOptionId)` - **USED** in QuizAttemptController
3. ✅ `submitQuizAttempt(Long attemptId)` - **USED** in QuizAttemptController
4. ✅ `getAttemptStatus(Long attemptId)` - **USED** in QuizAttemptController, QuizMonitoringController, QuizMonitoringService
5. ✅ `getQuestionHistory(Long attemptId)` - **USED** in QuizAttemptController
6. ✅ `saveSnapshot(Long attemptId, String snapshotUrl, Long candidateId)` - **USED** in QuizAttemptController
7. ✅ `autoSubmitQuiz(Long attemptId)` - **USED** in QuizMonitoringService (internal)
8. ❌ `getQuizQuestions(Long attemptId, Long candidateId)` - **UNUSED** (only called internally within QuizAttemptService.getQuestionHistory)

### Private Methods:
- `buildStartAttemptResponse()` - **USED** internally
- `createMockOptionValidation()` - **USED** internally

**Summary for QuizAttemptService:**
- **Unused Public Method:** `getQuizQuestions()` - This method is only called internally within `getQuestionHistory()` and is not exposed via any controller endpoint.

---

## 2. ScoringService

### Public Methods:
1. ✅ `calculateAndSaveScores(Long attemptId)` - **USED** in QuizAttemptService (internal)
2. ❌ `getScoresByAttemptId(Long attemptId)` - **UNUSED** (returns `List<Score>` entity, not used anywhere)
3. ❌ `getScoresByCandidateId(Long candidateId)` - **UNUSED** (returns `List<Score>` entity, not used anywhere)
4. ❌ `getOverallScoreByAttemptId(Long attemptId)` - **UNUSED** (returns `Score` entity, not used anywhere)

**Summary for ScoringService:**
- **Unused Public Methods:** 
  - `getScoresByAttemptId()` - Not called from any controller or service
  - `getScoresByCandidateId()` - Not called from any controller or service
  - `getOverallScoreByAttemptId()` - Not called from any controller or service

**Note:** These methods return `Score` entity objects. The `ScoreService` class provides similar functionality but returns `Map<String, Object>` which is used by controllers.

---

## 3. ScoreService

### Public Methods:
1. ✅ `getScoresByAttemptId(Long attemptId)` - **USED** in ScoreController
2. ✅ `getScoresByCandidateId(Long candidateId)` - **USED** in ScoreController
3. ✅ `getScoresByQuizId(Long quizId)` - **USED** in ScoreController
4. ✅ `getScoreSummary(Long attemptId)` - **USED** in ScoreController

**Summary for ScoreService:**
- **All methods are USED** - No unused methods found.

---

## 4. QuizTimerService

### Public Methods:
1. ✅ `getTimerStatus(Long attemptId)` - **USED** in QuizAttemptController, QuizTimerController
2. ✅ `getRemainingTimeSeconds(Long attemptId)` - **USED** in QuizTimerController, internally in getTimerStatus()
3. ✅ `getRemainingTimeMinutes(Long attemptId)` - **USED** in QuizTimerController, internally in getTimerStatus()
4. ✅ `getElapsedTimeSeconds(Long attemptId)` - **USED** in QuizTimerController, internally in getTimerStatus()
5. ✅ `getElapsedTimeMinutes(Long attemptId)` - **USED** in QuizTimerController, internally in getTimerStatus()
6. ✅ `hasTimedOut(Long attemptId)` - **USED** in QuizTimerController, internally in getTimerStatus()

**Summary for QuizTimerService:**
- **All methods are USED** - No unused methods found.

---

## 5. QuizMonitoringService

### Public Methods:
1. ✅ `recordViolation(Long attemptId, Long candidateId, String violationKey, String description, String ipAddress, String deviceInfo)` - **USED** in QuizMonitoringController
2. ✅ `recordViolationWithImage(Long attemptId, Long candidateId, String violationKey, String description, String imageUrl, String ipAddress, String deviceInfo)` - **USED** in QuizMonitoringController
3. ✅ `getMonitoringStatus(Long attemptId)` - **USED** in QuizAttemptController, QuizMonitoringController
4. ✅ `saveSnapshotImage(Long attemptId, String base64Image, String violationType)` - **USED** in QuizMonitoringController
5. ✅ `saveSnapshotImage(Long attemptId, MultipartFile image, String violationType)` - **USED** in QuizMonitoringController

### Private Methods:
- `updateQuizAttemptCounts()` - **USED** internally
- `getViolationsWithDetails()` - **USED** internally
- `getWarningsWithDetails()` - **USED** internally
- `getViolationCountForAttempt()` - **USED** internally
- `getWarningCountForAttempt()` - **USED** internally
- `getCriticalViolationCountForAttempt()` - **USED** internally
- `isCriticalViolation()` - **USED** internally
- `getViolationTypeId()` - **USED** internally
- `createAndSaveWarning()` - **USED** internally
- `autoSubmitQuiz()` - **USED** internally
- `getQuizPolicy()` - **USED** internally
- `getMaxWarningsFromPolicy()` - **USED** internally
- `getDefaultPolicy()` - **USED** internally

**Summary for QuizMonitoringService:**
- **All methods are USED** - No unused methods found.

---

## Summary

### Total Unused Methods: 4

1. **QuizAttemptService:**
   - `getQuizQuestions(Long attemptId, Long candidateId)` - Only used internally, not exposed via controller

2. **ScoringService:**
   - `getScoresByAttemptId(Long attemptId)` - Not used anywhere
   - `getScoresByCandidateId(Long candidateId)` - Not used anywhere
   - `getOverallScoreByAttemptId(Long attemptId)` - Not used anywhere

### Recommendations

1. **QuizAttemptService.getQuizQuestions()**: 
   - This method is only used internally within `getQuestionHistory()`. Consider making it private or keeping it as is if it might be needed for future service-to-service communication.

2. **ScoringService methods**:
   - The three getter methods (`getScoresByAttemptId`, `getScoresByCandidateId`, `getOverallScoreByAttemptId`) appear to be redundant since `ScoreService` provides similar functionality with `Map<String, Object>` return types that are actually used by controllers.
   - **Recommendation:** Consider removing these methods from `ScoringService` if they are not needed, or if they are meant for internal use, make them private.

---

## Notes

- All methods in `ScoreService`, `QuizTimerService`, and `QuizMonitoringService` are actively used.
- `ScoringService.calculateAndSaveScores()` is used internally by `QuizAttemptService`, so it's necessary.
- The unused methods in `ScoringService` return entity objects (`Score`), while the used methods in `ScoreService` return `Map<String, Object>` which is more suitable for REST API responses.

