# Analytics Service API Testing Guide

## 🔗 Base URL
```
http://localhost:8084/api/analytics
```

## 📋 Available Endpoints

### **Legacy Endpoints (Backwards Compatible)**

#### 1. Dashboard Overview
```http
GET /dashboard-overview
```
**Response:**
```json
{
  "totalQuizzes": 0,
  "totalCandidates": 0,
  "totalAttempts": 0,
  "completedAttempts": 0,
  "averageScore": 0.0,
  "totalQuestions": 0
}
```

#### 2. Latest Records
```http
GET /latest-records
```
**Response:**
```json
[
  {
    "timestamp": "2025-01-15T10:30:00",
    "type": "VIOLATION",
    "severity": "MEDIUM",
    "description": "Tab switch detected"
  }
]
```

#### 3. Violation Analytics
```http
GET /violation-analytics
```
**Response:**
```json
{
  "totalViolations": 8,
  "criticalViolations": 1,
  "mediumViolations": 4,
  "lowViolations": 3,
  "mostCommonViolation": "TAB_SWITCH"
}
```

#### 4. Score Analytics
```http
GET /score-analytics
```
**Response:**
```json
{
  "totalAttempts": 15,
  "averageScore": 78.5,
  "highestScore": 95.0,
  "lowestScore": 45.0,
  "passRate": 85.0
}
```

#### 5. Candidate Analytics
```http
GET /candidate/{candidateId}/analytics
```
**Response:**
```json
{
  "totalQuizzes": 0,
  "totalCandidates": 0,
  "totalAttempts": 0,
  "completedAttempts": 0,
  "averageScore": 0.0,
  "totalQuestions": 0,
  "candidateId": 1,
  "candidateName": "John Doe"
}
```

---

### **New Microservice Analytics Endpoints**

#### 6. Quiz Summary
```http
GET /quiz-summary/{quizId}
```
**Parameters:**
- `quizId` (Integer): The ID of the quiz to get summary for

**Example:**
```http
GET /quiz-summary/1
```

**Response:**
```json
{
  "totalAssignments": 0,
  "totalAttempts": 0,
  "completedAttempts": 0,
  "averageScore": 0.0,
  "highestScore": 0.0,
  "lowestScore": 0.0
}
```

#### 7. Candidate Performance
```http
GET /candidate-performance/{candidateId}
```
**Parameters:**
- `candidateId` (Integer): The ID of the candidate to get performance for

**Example:**
```http
GET /candidate-performance/1
```

**Response:**
```json
{
  "totalQuizzes": 0,
  "averageScore": 0.0,
  "totalCorrectAnswers": 0,
  "totalQuestions": 0,
  "scores": []
}
```

#### 8. Question Statistics
```http
GET /question-stats/{questionId}
```
**Parameters:**
- `questionId` (Integer): The ID of the question to get stats for



### **Step 1: Debug Local Database**
```bash
# Check what data exists in your local database
curl -X GET http://localhost:8084/api/analytics/debug-database \
  -H "Content-Type: application/json"
```

**Expected Response:**
```json
{
  "totalAttemptsInDatabase": 5,
  "totalScoresInDatabase": 5,
  "sampleAttempts": [
    {
      "attemptId": 1,
      "assignmentId": 101,
      "candidateId": 1,
      "startTime": "2025-01-15T10:00:00",
      "endTime": "2025-01-15T10:30:00",
      "totalScore": 85.5,
      "scores": 1
    }
  ]
}
```

### **Step 2: Test Quiz Summary**
```bash
# Test Quiz Summary (replace 1 with actual quiz ID from debug response)
curl -X GET http://localhost:8084/api/analytics/quiz-summary/1 \
  -H "Content-Type: application/json"
```


**Example:**
```http
GET /question-stats/1
```

**Response:**
```json
{
  "questionId": 1,
  "totalAttempts": 0,
  "correctAnswers": 0,
  "successRate": 0.0
}
```

#### 9. Latest Test Records
```http
GET /latest-test-records
```
**Response:**
```json
[]
```

## 🧪 Testing with cURL

### **Test all endpoints:**

```bash
# Test Dashboard Overview
curl -X GET http://localhost:8084/api/analytics/dashboard-overview \
  -H "Content-Type: application/json"

# Test Quiz Summary
curl -X GET http://localhost:8084/api/analytics/quiz-summary/1 \
  -H "Content-Type: application/json"

# Test Candidate Performance
curl -X GET http://localhost:8084/api/analytics/candidate-performance/1 \
  -H "Content-Type: application/json"

# Test Question Statistics
curl -X GET http://localhost:8084/api/analytics/question-stats/1 \
  -H "Content-Type: application/json"

# Test Latest Test Records
curl -X GET http://localhost:8084/api/analytics/latest-test-records \
  -H "Content-Type: application/json"
```

## 📝 Testing with Different IDs

Try testing with various IDs to see different responses:

```bash
# Test with different quiz IDs
curl -X GET http://localhost:8084/api/analytics/quiz-summary/1
curl -X GET http://localhost:8084/api/analytics/quiz-summary/2
curl -X GET http://localhost:8084/api/analytics/quiz-summary/999

# Test with different candidate IDs
curl -X GET http://localhost:8084/api/analytics/candidate-performance/1
curl -X GET http://localhost:8084/api/analytics/candidate-performance/2
curl -X GET http://localhost:8084/api/analytics/candidate-performance/100

# Test with different question IDs
curl -X GET http://localhost:8084/api/analytics/question-stats/1
curl -X GET http://localhost:8084/api/analytics/question-stats/5
curl -X GET http://localhost:8084/api/analytics/question-stats/999
```

## 🔍 Expected Behavior

### **When Microservices are Available:**
- Real data from quiz creation service, auth service, and question bank service
- Proper error handling and fallbacks
- Detailed logging in service console

### **When Microservices are Unavailable:**
- Graceful fallback to mock data
- No crashes or errors
- Meaningful error messages in logs

## 📊 Response Codes

| Endpoint | Success Code | Error Code |
|----------|--------------|------------|
| All endpoints | 200 OK | 400 Bad Request |

## 🐛 Troubleshooting

1. **Service not running**: Make sure the quiz attempt service is running on port 8084
2. **Empty responses**: This is expected when no data exists for the given IDs
3. **Compilation errors**: Check that all dependencies are properly imported
4. **Missing methods**: Verify that the new methods were added to ServiceCommunicationService

## 📝 Test Data

For meaningful tests, ensure you have:
- Quiz attempts in the local database
- Scores associated with attempts
- Candidates in the auth service
- Quiz assignments in the quiz creation service
- Questions in the question bank service

---

**Note:** All endpoints include comprehensive error handling and will never crash the service, even if other microservices are unavailable.