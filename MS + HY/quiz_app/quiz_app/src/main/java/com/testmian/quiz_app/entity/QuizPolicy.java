package com.testmian.quiz_app.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "quiz_policies")
public class QuizPolicy {

    public Long getPolicyId() {
		return policyId;
	}

	public void setPolicyId(Long policyId) {
		this.policyId = policyId;
	}

	public Long getQuizId() {
		return quizId;
	}

	public void setQuizId(Long quizId) {
		this.quizId = quizId;
	}

	public Integer getMaxWarningsBeforeAutoSubmit() {
		return maxWarningsBeforeAutoSubmit;
	}

	public void setMaxWarningsBeforeAutoSubmit(Integer maxWarningsBeforeAutoSubmit) {
		this.maxWarningsBeforeAutoSubmit = maxWarningsBeforeAutoSubmit;
	}

	public Boolean getAllowBacktracking() {
		return allowBacktracking;
	}

	public void setAllowBacktracking(Boolean allowBacktracking) {
		this.allowBacktracking = allowBacktracking;
	}

	public Long getCreatedBy() {
		return createdBy;
	}

	public void setCreatedBy(Long createdBy) {
		this.createdBy = createdBy;
	}

	public LocalDateTime getCreatedAt() {
		return createdAt;
	}

	public void setCreatedAt(LocalDateTime createdAt) {
		this.createdAt = createdAt;
	}

	public LocalDateTime getUpdatedAt() {
		return updatedAt;
	}

	public void setUpdatedAt(LocalDateTime updatedAt) {
		this.updatedAt = updatedAt;
	}

	@Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "policy_id")
    private Long policyId;  // Changed from Integer to Long to match database BIGINT

    @Column(name = "quiz_id", nullable = false)
    private Long quizId;  // Changed from Integer to Long to match database BIGINT

    @Column(name = "max_warnings_before_auto_submit", nullable = false)
    private Integer maxWarningsBeforeAutoSubmit = 3;

    @Column(name = "allow_backtracking", nullable = false)
    private Boolean allowBacktracking = true;

    @Column(name = "created_by")
    private Long createdBy;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

	
}