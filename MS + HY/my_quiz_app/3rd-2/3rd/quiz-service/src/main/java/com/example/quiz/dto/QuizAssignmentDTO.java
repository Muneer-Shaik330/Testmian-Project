package com.example.quiz.dto;

import lombok.Data;
import jakarta.validation.constraints.NotNull;
import com.fasterxml.jackson.annotation.JsonAlias;

import java.time.LocalDateTime;

@Data
public class QuizAssignmentDTO {
    public Long getAssignmentId() {
		return assignmentId;
	}

	public void setAssignmentId(Long assignmentId) {
		this.assignmentId = assignmentId;
	}

	public Integer getQuizId() {
		return quizId;
	}

	public void setQuizId(Integer quizId) {
		this.quizId = quizId;
	}

	public Long getCandidateId() {
		return candidateId;
	}

	public void setCandidateId(Long candidateId) {
		this.candidateId = candidateId;
	}

	public LocalDateTime getStartTime() {
		return startTime;
	}

	public void setStartTime(LocalDateTime startTime) {
		this.startTime = startTime;
	}

	public LocalDateTime getEndTime() {
		return endTime;
	}

	public void setEndTime(LocalDateTime endTime) {
		this.endTime = endTime;
	}

	public Long getAssignedBy() {
		return assignedBy;
	}

	public void setAssignedBy(Long assignedBy) {
		this.assignedBy = assignedBy;
	}

	public LocalDateTime getAssignedAt() {
		return assignedAt;
	}

	public void setAssignedAt(LocalDateTime assignedAt) {
		this.assignedAt = assignedAt;
	}

	public LocalDateTime getUpdatedAt() {
		return updatedAt;
	}

	public void setUpdatedAt(LocalDateTime updatedAt) {
		this.updatedAt = updatedAt;
	}

	public LocalDateTime getDeletedAt() {
		return deletedAt;
	}

	public void setDeletedAt(LocalDateTime deletedAt) {
		this.deletedAt = deletedAt;
	}

	public Long getUpdatedBy() {
		return updatedBy;
	}

	public void setUpdatedBy(Long updatedBy) {
		this.updatedBy = updatedBy;
	}

	public Long getDeletedBy() {
		return deletedBy;
	}

	public void setDeletedBy(Long deletedBy) {
		this.deletedBy = deletedBy;
	}

	public String getQuizTitle() {
		return quizTitle;
	}

	public void setQuizTitle(String quizTitle) {
		this.quizTitle = quizTitle;
	}

	private Long assignmentId;
    
    @NotNull
    @JsonAlias({"quiz_id"})
    private Integer quizId;
    
    @NotNull
    @JsonAlias({"candidate_id"})
    private Long candidateId;
    
    @NotNull
    @JsonAlias({"start_time"})
    private LocalDateTime startTime;
    
    @NotNull
    @JsonAlias({"end_time"})
    private LocalDateTime endTime;
    
    @JsonAlias({"assigned_by"})
    private Long assignedBy;
    
    private LocalDateTime assignedAt;
    private LocalDateTime updatedAt;
    private LocalDateTime deletedAt;
    
    @JsonAlias({"updated_by"})
    private Long updatedBy;
    
    @JsonAlias({"deleted_by"})
    private Long deletedBy;
    
    // Additional field for inter-service communication
    private String quizTitle;

	
}