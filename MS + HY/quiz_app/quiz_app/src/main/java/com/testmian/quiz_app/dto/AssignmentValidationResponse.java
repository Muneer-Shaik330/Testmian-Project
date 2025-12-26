package com.testmian.quiz_app.dto;

import lombok.Data;

@Data
public class AssignmentValidationResponse {
    private Long assignmentId;
    private Boolean isValid;
    private Long quizId;
    private Long candidateId;
    private String status;
    private String quizTitle;
    private Integer durationMinutes;
    private String message;
}