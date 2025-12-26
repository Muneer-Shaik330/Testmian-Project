package com.testmian.quiz_app.dto;

import java.util.List;

// DTOs for inter-service communication between attempt service and other services

public class QuizAttemptDTOs {

    // DTOs from Quiz Creation Service
    public static class AssignmentResponse {
        private Long assignmentId;
        private Long quizId;
        private Long candidateId;
        private String quizTitle;
        private Boolean isValid;
        private String message;

        // Constructors
        public AssignmentResponse() {}

        public AssignmentResponse(Long assignmentId, Long quizId, Long candidateId, String quizTitle, Boolean isValid, String message) {
            this.assignmentId = assignmentId;
            this.quizId = quizId;
            this.candidateId = candidateId;
            this.quizTitle = quizTitle;
            this.isValid = isValid;
            this.message = message;
        }

        // Getters and Setters
        public Long getAssignmentId() { return assignmentId; }
        public void setAssignmentId(Long assignmentId) { this.assignmentId = assignmentId; }

        public Long getQuizId() { return quizId; }
        public void setQuizId(Long quizId) { this.quizId = quizId; }

        public Long getCandidateId() { return candidateId; }
        public void setCandidateId(Long candidateId) { this.candidateId = candidateId; }

        public String getQuizTitle() { return quizTitle; }
        public void setQuizTitle(String quizTitle) { this.quizTitle = quizTitle; }

        public Boolean getIsValid() { return isValid; }
        public void setIsValid(Boolean isValid) { this.isValid = isValid; }

        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
    }

    public static class QuizQuestionIdsResponse {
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

    public static class QuizStatsResponse {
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

        // Getters and Setters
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

    // DTOs from Auth Service
    public static class QuestionResponse {
        private Long questionId;
        private String questionText;
        private String questionType;
        private String category;
        private String difficulty;
        private Boolean isActive;

        public QuestionResponse() {}

        public QuestionResponse(Long questionId, String questionText, String questionType, 
                              String category, String difficulty, Boolean isActive) {
            this.questionId = questionId;
            this.questionText = questionText;
            this.questionType = questionType;
            this.category = category;
            this.difficulty = difficulty;
            this.isActive = isActive;
        }

        // Getters and Setters
        public Long getQuestionId() { return questionId; }
        public void setQuestionId(Long questionId) { this.questionId = questionId; }

        public String getQuestionText() { return questionText; }
        public void setQuestionText(String questionText) { this.questionText = questionText; }

        public String getQuestionType() { return questionType; }
        public void setQuestionType(String questionType) { this.questionType = questionType; }

        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }

        public String getDifficulty() { return difficulty; }
        public void setDifficulty(String difficulty) { this.difficulty = difficulty; }

        public Boolean getIsActive() { return isActive; }
        public void setIsActive(Boolean isActive) { this.isActive = isActive; }
    }

    public static class QuestionOptionResponse {
        private Long optionId;
        private String optionText;
        private Boolean isCorrect;
        private Float marks;

        public QuestionOptionResponse() {}

        public QuestionOptionResponse(Long optionId, String optionText, Boolean isCorrect, Float marks) {
            this.optionId = optionId;
            this.optionText = optionText;
            this.isCorrect = isCorrect;
            this.marks = marks;
        }

        // Getters and Setters
        public Long getOptionId() { return optionId; }
        public void setOptionId(Long optionId) { this.optionId = optionId; }

        public String getOptionText() { return optionText; }
        public void setOptionText(String optionText) { this.optionText = optionText; }

        public Boolean getIsCorrect() { return isCorrect; }
        public void setIsCorrect(Boolean isCorrect) { this.isCorrect = isCorrect; }

        public Float getMarks() { return marks; }
        public void setMarks(Float marks) { this.marks = marks; }
    }

    public static class OptionValidationResponse {
        private Boolean isValid;
        private Boolean isCorrect;
        private Float marks;
        private String message;

        public OptionValidationResponse() {}

        public OptionValidationResponse(Boolean isValid, Boolean isCorrect, Float marks, String message) {
            this.isValid = isValid;
            this.isCorrect = isCorrect;
            this.marks = marks;
            this.message = message;
        }

        // Getters and Setters
        public Boolean getIsValid() { return isValid; }
        public void setIsValid(Boolean isValid) { this.isValid = isValid; }

        public Boolean getIsCorrect() { return isCorrect; }
        public void setIsCorrect(Boolean isCorrect) { this.isCorrect = isCorrect; }

        public Float getMarks() { return marks; }
        public void setMarks(Float marks) { this.marks = marks; }

        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
    }

    public static class CandidateInfoResponse {
        private Long candidateId;
        private String candidateName;
        private String candidateEmail;

        public CandidateInfoResponse() {}

        public CandidateInfoResponse(Long candidateId, String candidateName, String candidateEmail) {
            this.candidateId = candidateId;
            this.candidateName = candidateName;
            this.candidateEmail = candidateEmail;
        }

        // Getters and Setters
        public Long getCandidateId() { return candidateId; }
        public void setCandidateId(Long candidateId) { this.candidateId = candidateId; }

        public String getCandidateName() { return candidateName; }
        public void setCandidateName(String candidateName) { this.candidateName = candidateName; }

        public String getCandidateEmail() { return candidateEmail; }
        public void setCandidateEmail(String candidateEmail) { this.candidateEmail = candidateEmail; }
    }
}