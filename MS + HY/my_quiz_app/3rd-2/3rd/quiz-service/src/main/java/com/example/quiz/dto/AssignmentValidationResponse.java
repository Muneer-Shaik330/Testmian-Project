package com.example.quiz.dto;

/**
 * DTO for validating assignments - used for inter-service communication
 */
public class AssignmentValidationResponse {
    private Long assignmentId;
    private Integer quizId;
    private Long candidateId;
    private String quizTitle;
    private String status;
    private Boolean isValid;
    private String message;

    public AssignmentValidationResponse() {}

    public AssignmentValidationResponse(Long assignmentId, Integer quizId, Long candidateId,
                                       String quizTitle, String status, Boolean isValid, String message) {
        this.assignmentId = assignmentId;
        this.quizId = quizId;
        this.candidateId = candidateId;
        this.quizTitle = quizTitle;
        this.status = status;
        this.isValid = isValid;
        this.message = message;
    }

    public Long getAssignmentId() { return assignmentId; }
    public void setAssignmentId(Long assignmentId) { this.assignmentId = assignmentId; }

    public Integer getQuizId() { return quizId; }
    public void setQuizId(Integer quizId) { this.quizId = quizId; }

    public Long getCandidateId() { return candidateId; }
    public void setCandidateId(Long candidateId) { this.candidateId = candidateId; }

    public String getQuizTitle() { return quizTitle; }
    public void setQuizTitle(String quizTitle) { this.quizTitle = quizTitle; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Boolean getIsValid() { return isValid; }
    public void setIsValid(Boolean isValid) { this.isValid = isValid; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}