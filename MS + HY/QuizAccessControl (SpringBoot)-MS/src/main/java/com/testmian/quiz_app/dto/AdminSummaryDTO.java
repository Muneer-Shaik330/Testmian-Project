package com.testmian.quiz_app.dto;

import lombok.Data;

@Data
public class AdminSummaryDTO {
    private Long userId;
    private String fullName;
    private String email;
    private String roleName;
    private String status;
}