package com.testmian.quiz_app.dto;

import java.util.Map;

public class CategoryQuestionCountDTO {
    private Integer categoryId;
    private String categoryName;
    private Long questionCount;

    public CategoryQuestionCountDTO() {
    }

    public CategoryQuestionCountDTO(Integer categoryId, String categoryName, Long questionCount) {
        this.categoryId = categoryId;
        this.categoryName = categoryName;
        this.questionCount = questionCount;
    }

    public Integer getCategoryId() {
        return categoryId;
    }

    public void setCategoryId(Integer categoryId) {
        this.categoryId = categoryId;
    }

    public String getCategoryName() {
        return categoryName;
    }

    public void setCategoryName(String categoryName) {
        this.categoryName = categoryName;
    }

    public Long getQuestionCount() {
        return questionCount;
    }

    public void setQuestionCount(Long questionCount) {
        this.questionCount = questionCount;
    }
}