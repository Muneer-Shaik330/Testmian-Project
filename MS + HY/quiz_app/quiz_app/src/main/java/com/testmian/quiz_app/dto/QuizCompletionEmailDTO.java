package com.testmian.quiz_app.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class QuizCompletionEmailDTO {
    public String getAdminEmail() {
		return adminEmail;
	}
	public void setAdminEmail(String adminEmail) {
		this.adminEmail = adminEmail;
	}
	public String getAdminName() {
		return adminName;
	}
	public void setAdminName(String adminName) {
		this.adminName = adminName;
	}
	public String getCandidateName() {
		return candidateName;
	}
	public void setCandidateName(String candidateName) {
		this.candidateName = candidateName;
	}
	public String getCandidateEmail() {
		return candidateEmail;
	}
	public void setCandidateEmail(String candidateEmail) {
		this.candidateEmail = candidateEmail;
	}
	public String getQuizTitle() {
		return quizTitle;
	}
	public void setQuizTitle(String quizTitle) {
		this.quizTitle = quizTitle;
	}
	public Float getScore() {
		return score;
	}
	public void setScore(Float score) {
		this.score = score;
	}
	public Integer getCorrectAnswers() {
		return correctAnswers;
	}
	public void setCorrectAnswers(Integer correctAnswers) {
		this.correctAnswers = correctAnswers;
	}
	public Integer getTotalQuestions() {
		return totalQuestions;
	}
	public void setTotalQuestions(Integer totalQuestions) {
		this.totalQuestions = totalQuestions;
	}
	public Long getAttemptId() {
		return attemptId;
	}
	public void setAttemptId(Long attemptId) {
		this.attemptId = attemptId;
	}
	public Long getAssignmentId() {
		return assignmentId;
	}
	public void setAssignmentId(Long assignmentId) {
		this.assignmentId = assignmentId;
	}
	
	 public QuizCompletionEmailDTO(
	            String adminEmail,
	            String adminName,
	            String candidateName,
	            String candidateEmail,
	            String quizTitle,
	            Float score,
	            int correctAnswers,
	            int totalQuestions,
	            Long attemptId,
	            Long assignmentId
	    ) {
	        this.adminEmail = adminEmail;
	        this.adminName = adminName;
	        this.candidateName = candidateName;
	        this.candidateEmail = candidateEmail;
	        this.quizTitle = quizTitle;
	        this.score = score;
	        this.correctAnswers = correctAnswers;
	        this.totalQuestions = totalQuestions;
	        this.attemptId = attemptId;
	        this.assignmentId = assignmentId;
	    }
	private String adminEmail;
    private String adminName;
    private String candidateName;
    private String candidateEmail;
    private String quizTitle;
    private Float score;
    private Integer correctAnswers;
    private Integer totalQuestions;
    private Long attemptId;
    private Long assignmentId;
	
}

