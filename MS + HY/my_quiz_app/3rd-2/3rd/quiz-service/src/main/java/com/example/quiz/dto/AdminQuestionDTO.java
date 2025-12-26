package com.example.quiz.dto;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class AdminQuestionDTO {
    private Long questionId;
    private String questionText;
    
    // Category Information
    private Long categoryId;
    private String categoryName;
    private String categoryDescription;
    
    // Question Type Information
    private Long questionTypeId;
    private String questionTypeKey;
    private String questionTypeDisplayName;
    
    // Difficulty Level Information
    private Long difficultyId;
    private String difficultyLevel;
    
    // Question Options
    private List<AdminQuestionOptionDTO> options;
    
    // Metadata
    private Boolean isActive;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String createdByName;
    private String updatedByName;
    
    @Data
    public static class AdminQuestionOptionDTO {
        private Long optionId;
        private String optionText;
        private Boolean isCorrect;
    }
}