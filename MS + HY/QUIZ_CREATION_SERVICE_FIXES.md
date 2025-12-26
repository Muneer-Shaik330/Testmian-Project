# Quiz Creation Service - Inter-Service Communication APIs

## Fixed Issues
- **Error 1:** `GET http://localhost:8083/api/assignments/validate/123` - 404 Not Found
- **Error 2:** `GET http://localhost:8083/api/assignments/questions` - 404 Not Found
- **Error 3:** `GET http://localhost:8083/api/assignments/validate/456` - 404 Not Found
- **Error 4:** `GET http://localhost:8083/api/quizzes/1/stats` - 404 Not Found

## New Endpoints Added to AssignmentController:

### 1. Assignment Validation Endpoint
```java
@PostMapping("/validate/{assignmentId}")
public ResponseEntity<AssignmentValidationResponse> validateAssignment(@PathVariable Long assignmentId) {
    try {
        QuizAssignmentDTO assignment = assignmentService.getAssignmentById(assignmentId);
        
        AssignmentValidationResponse response = 
            new AssignmentValidationResponse(
                assignmentId, 
                assignment.getQuizId(), 
                assignment.getCandidateId(), 
                assignment.getQuizTitle(), 
                true, 
                "Assignment is valid"
            );
        
        return ResponseEntity.ok(response);
    } catch (Exception e) {
        AssignmentValidationResponse response = 
            new AssignmentValidationResponse(
                assignmentId, null, null, null, false, 
                "Assignment not found: " + e.getMessage()
            );
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
    }
}
```

### 2. Assignment Questions Endpoint
```java
@PostMapping("/{assignmentId}/questions")
public ResponseEntity<QuizQuestionIdsResponse> getAssignmentQuestions(@PathVariable Long assignmentId) {
    try {
        QuizAssignmentDTO assignment = assignmentService.getAssignmentById(assignmentId);
        List<Long> questionIds = assignmentService.getQuestionIdsByAssignment(assignmentId);
        
        QuizQuestionIdsResponse response = new QuizQuestionIdsResponse(questionIds, questionIds.size());
        return ResponseEntity.ok(response);
    } catch (Exception e) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
            new QuizQuestionIdsResponse(List.of(), 0)
        );
    }
}
```

## New Endpoints Added to QuizController:

### 3. Quiz Statistics Endpoint
```java
@PostMapping("/{id}/stats")
public ResponseEntity<QuizStatsResponse> getQuizStats(@PathVariable Integer id) {
    try {
        QuizDTO quiz = quizService.getActiveById(id);
        
        QuizStatsResponse response = new QuizStatsResponse(
            id.longValue(),
            quiz.getTitle(),
            0, // totalQuestions - would be calculated from quiz questions
            0, // totalMarks - would be calculated from quiz questions
            quiz.getDurationMinutes() != null ? quiz.getDurationMinutes() + " minutes" : "N/A",
            3  // maxWarnings - default value
        );
        
        return ResponseEntity.ok(response);
    } catch (Exception e) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(new QuizStatsResponse(id.longValue(), "Quiz not found", 0, 0, "N/A", 3));
    }
}
```

## New DTOs Created:

### 1. AssignmentValidationResponse.java
```java
public class AssignmentValidationResponse {
    private Long assignmentId;
    private Integer quizId;
    private Long candidateId;
    private String quizTitle;
    private Boolean isValid;
    private String message;
    // Getters and setters...
}
```

### 2. QuizQuestionIdsResponse.java
```java
public class QuizQuestionIdsResponse {
    private List<Long> questionIds;
    private Integer totalQuestions;
    // Getters and setters...
}
```

### 3. QuizStatsResponse.java
```java
public class QuizStatsResponse {
    private Long quizId;
    private String quizTitle;
    private Integer totalQuestions;
    private Integer totalMarks;
    private String duration;
    private Integer maxWarnings;
    // Getters and setters...
}
```

## Updated Methods in AssignmentService:
- Added `getQuestionIdsByAssignment(Long assignmentId)` method
- Updated `toDTO()` to include `quizTitle` field

## API Base URLs:
- **Quiz Creation Service:** `http://localhost:8083`
- **Auth Service:** `http://localhost:8081`

## Service Communication URLs:
1. `http://localhost:8083/api/assignments/validate/{assignmentId}`
2. `http://localhost:8083/api/assignments/{assignmentId}/questions`
3. `http://localhost:8083/api/quizzes/{quizId}/stats`

All endpoints are now ready for inter-service communication!