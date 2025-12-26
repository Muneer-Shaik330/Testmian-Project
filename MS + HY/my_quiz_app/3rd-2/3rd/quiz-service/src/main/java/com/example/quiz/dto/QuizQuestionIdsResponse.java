package com.example.quiz.dto;

import java.util.List;

/**
 * DTO for returning question IDs for an assignment - used for inter-service communication
 */
public class QuizQuestionIdsResponse {
    private List<Long> questionIds;
    private Integer totalQuestions;

    public QuizQuestionIdsResponse() {}

    public QuizQuestionIdsResponse(List<Long> questionIds, Integer totalQuestions) {
        this.questionIds = questionIds;
        this.totalQuestions = totalQuestions;
    }

    public List<Long> getQuestionIds() { return questionIds; }
    public void setQuestionIds(List<Long> questionIds) { this.questionIds = questionIds; }

    public Integer getTotalQuestions() { return totalQuestions; }
    public void setTotalQuestions(Integer totalQuestions) { this.totalQuestions = totalQuestions; }
}