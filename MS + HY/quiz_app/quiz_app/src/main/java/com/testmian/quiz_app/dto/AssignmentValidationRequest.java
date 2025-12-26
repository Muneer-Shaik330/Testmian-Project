package com.testmian.quiz_app.dto;

import lombok.Data;

@Data
public class AssignmentValidationRequest {
    private Long assignmentId;
    private Long candidateId;
}