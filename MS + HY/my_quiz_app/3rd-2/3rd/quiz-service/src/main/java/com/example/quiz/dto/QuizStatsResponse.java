package com.example.quiz.dto;

/**
 * DTO for returning quiz statistics - used for inter-service communication
 */
public class QuizStatsResponse {
    private Long quizId;
    private String quizTitle;
    private Integer totalQuestions;
    private Integer totalMarks;
    private String duration;
    private Integer maxWarnings;

    public QuizStatsResponse() {}

    public QuizStatsResponse(Long quizId, String quizTitle, Integer totalQuestions, 
                           Integer totalMarks, String duration, Integer maxWarnings) {
        this.quizId = quizId;
        this.quizTitle = quizTitle;
        this.totalQuestions = totalQuestions;
        this.totalMarks = totalMarks;
        this.duration = duration;
        this.maxWarnings = maxWarnings;
    }

    public Long getQuizId() { return quizId; }
    public void setQuizId(Long quizId) { this.quizId = quizId; }

    public String getQuizTitle() { return quizTitle; }
    public void setQuizTitle(String quizTitle) { this.quizTitle = quizTitle; }

    public Integer getTotalQuestions() { return totalQuestions; }
    public void setTotalQuestions(Integer totalQuestions) { this.totalQuestions = totalQuestions; }

    public Integer getTotalMarks() { return totalMarks; }
    public void setTotalMarks(Integer totalMarks) { this.totalMarks = totalMarks; }

    public String getDuration() { return duration; }
    public void setDuration(String duration) { this.duration = duration; }

    public Integer getMaxWarnings() { return maxWarnings; }
    public void setMaxWarnings(Integer maxWarnings) { this.maxWarnings = maxWarnings; }
}