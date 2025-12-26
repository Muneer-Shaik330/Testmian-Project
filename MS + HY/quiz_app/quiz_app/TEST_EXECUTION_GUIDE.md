# Unit Test Execution Guide

This guide explains how to run the unit tests for the quiz_app service controllers.

## Test Files Created

The following test files have been created:

1. **QuizAttemptControllerTest.java** - Tests for `/attempts` endpoints
2. **QuizMonitoringControllerTest.java** - Tests for `/api` monitoring endpoints
3. **QuizPolicyControllerTest.java** - Tests for `/api/quiz-policies` endpoints
4. **QuizTimerControllerTest.java** - Tests for `/api/quiz-timer` endpoints

## Prerequisites

- Java 21
- Maven 3.6+
- All dependencies should be available (Maven will download them automatically)

## Running the Tests

### Option 1: Run All Tests (Recommended)

From the project root directory (`quiz_app/quiz_app`):

```bash
# Windows (PowerShell)
mvn test

# Windows (Command Prompt)
mvn test

# Linux/Mac
mvn test
```

### Option 2: Run Specific Test Class

```bash
# Run only QuizAttemptControllerTest
mvn test -Dtest=QuizAttemptControllerTest

# Run only QuizMonitoringControllerTest
mvn test -Dtest=QuizMonitoringControllerTest

# Run only QuizPolicyControllerTest
mvn test -Dtest=QuizPolicyControllerTest

# Run only QuizTimerControllerTest
mvn test -Dtest=QuizTimerControllerTest
```

### Option 3: Run Specific Test Method

```bash
# Run a specific test method
mvn test -Dtest=QuizAttemptControllerTest#testStartQuizAttemptByAssignment_Success
```

### Option 4: Run Tests from IDE

**IntelliJ IDEA:**
1. Right-click on the test file or test method
2. Select "Run 'TestName'"
3. Or use keyboard shortcut: `Ctrl+Shift+F10` (Windows/Linux) or `Cmd+Shift+R` (Mac)

**Eclipse:**
1. Right-click on the test file
2. Select "Run As" → "JUnit Test"

**VS Code:**
1. Click on the "Run Test" link above the test method
2. Or use the Test Explorer panel

## Test Coverage

### QuizAttemptControllerTest
- ✅ `testStartQuizAttemptByAssignment_Success` - Successful quiz start
- ✅ `testStartQuizAttemptByAssignment_AssignmentNotFound` - Error handling
- ✅ `testSubmitAnswer_Success` - Successful answer submission
- ✅ `testSubmitAnswer_AttemptNotFound` - Error handling
- ✅ `testSubmitQuizAttempt_Success` - Successful quiz submission
- ✅ `testSubmitQuizAttempt_Error` - Error handling
- ✅ `testGetAttemptStatus_Success` - Get attempt status
- ✅ `testGetAttemptStatus_NotFound` - Error handling
- ✅ `testGetQuestionHistory_Success` - Get question history
- ✅ `testGetQuestionHistory_NotFound` - Error handling
- ✅ `testGetTimerInfo_Success` - Get timer information
- ✅ `testSaveSnapshot_Success` - Save snapshot
- ✅ `testSaveSnapshot_MissingImage` - Validation error
- ✅ `testSaveSnapshot_ExtractCandidateIdFromAttempt` - Extract candidate ID

### QuizMonitoringControllerTest
- ✅ `testRecordViolation_Success` - Record violation
- ✅ `testRecordViolation_Error` - Error handling
- ✅ `testRecordSnapshot_WithBase64Image` - Record snapshot with base64
- ✅ `testRecordSnapshot_WithMultipartFile` - Record snapshot with file
- ✅ `testRecordSnapshot_ExtractCandidateIdFromAttempt` - Extract candidate ID
- ✅ `testGetViolations_Success` - Get violations
- ✅ `testGetViolations_WithoutCandidateId` - Get violations without candidate ID
- ✅ `testGetMonitoringStatus_Success` - Get monitoring status
- ✅ `testGetMonitoringStatus_Error` - Error handling
- ✅ `testServeViolationImage_Success` - Serve violation image
- ✅ `testServeViolationImage_NotFound` - Image not found
- ✅ `testServeViolationImage_EmptyPath` - Empty path handling

### QuizPolicyControllerTest
- ✅ `testGetPolicyByQuizId_Success` - Get policy by quiz ID
- ✅ `testGetPolicyByQuizId_NotFound` - Policy not found
- ✅ `testGetPolicyByQuizId_Error` - Error handling
- ✅ `testUpdatePolicy_Success` - Update policy
- ✅ `testUpdatePolicy_NotFound` - Policy not found
- ✅ `testUpdatePolicy_Error` - Error handling
- ✅ `testCreatePolicy_Success` - Create policy
- ✅ `testCreatePolicy_MissingQuizId` - Validation error
- ✅ `testCreatePolicy_PolicyAlreadyExists` - Duplicate policy error
- ✅ `testCreatePolicy_Error` - Error handling
- ✅ `testPolicyExists_True` - Policy exists check
- ✅ `testPolicyExists_False` - Policy does not exist
- ✅ `testPolicyExists_Error` - Error handling
- ✅ `testCreateDefaultPolicy_Success` - Create default policy
- ✅ `testCreateDefaultPolicy_WithoutCreatedBy` - Create without createdBy
- ✅ `testCreateDefaultPolicy_Error` - Error handling

### QuizTimerControllerTest
- ✅ `testGetRemainingTime_Success` - Get remaining time
- ✅ `testGetRemainingTime_TimedOut` - Quiz timed out
- ✅ `testGetRemainingTime_Error` - Error handling
- ✅ `testGetTimerStatus_Success` - Get timer status
- ✅ `testGetTimerStatus_Error` - Error handling
- ✅ `testHasTimedOut_True` - Quiz has timed out
- ✅ `testHasTimedOut_False` - Quiz has not timed out
- ✅ `testHasTimedOut_Error` - Error handling

## Test Output

### Successful Test Run

```
[INFO] Tests run: 50, Failures: 0, Errors: 0, Skipped: 0
[INFO] 
[INFO] ------------------------------------------------------------------------
[INFO] BUILD SUCCESS
[INFO] ------------------------------------------------------------------------
```

### Failed Test Run

```
[ERROR] Tests run: 50, Failures: 1, Errors: 0, Skipped: 0
[ERROR] 
[ERROR] Failed tests:
[ERROR]   QuizAttemptControllerTest.testStartQuizAttemptByAssignment_Success
```

## Troubleshooting

### Issue: Security Configuration Error

If you see errors related to Spring Security configuration:

**Solution:** The `@WebMvcTest` annotation automatically excludes security configuration. If you still see issues, you may need to add:

```java
@AutoConfigureMockMvc(addFilters = false)
```

### Issue: MockMvc Not Found

If you see `MockMvc` not found errors:

**Solution:** Ensure `spring-boot-starter-test` is in your `pom.xml` (it should already be there).

### Issue: Tests Failing Due to Missing Dependencies

If tests fail because services are not mocked:

**Solution:** All service dependencies are mocked using `@MockBean`. Ensure all required services are mocked in the test class.

### Issue: JSON Path Assertions Failing

If JSON path assertions fail:

**Solution:** Check the actual response structure. You can print the response using:
```java
.andDo(print()) // Add this to see the actual response
```

## Test Structure

Each test class follows this structure:

1. **Setup (`@BeforeEach`)**: Initializes mock data and responses
2. **Test Methods**: Test individual endpoints with various scenarios:
   - Success cases
   - Error cases
   - Validation cases
   - Edge cases

## Mocking Strategy

- **Services are mocked** using `@MockBean` to avoid database dependencies
- **Service methods return mock data** to test controller logic
- **No actual database calls** are made during tests
- **No actual HTTP calls** are made to external services

## Continuous Integration

These tests can be integrated into CI/CD pipelines:

```yaml
# Example GitHub Actions
- name: Run Tests
  run: mvn test

# Example GitLab CI
test:
  script:
    - mvn test
```

## Additional Notes

- Tests use `@WebMvcTest` which loads only the web layer (controllers)
- All service dependencies are mocked, so tests run quickly
- Tests verify HTTP status codes, response structure, and error handling
- No database or external service dependencies required

