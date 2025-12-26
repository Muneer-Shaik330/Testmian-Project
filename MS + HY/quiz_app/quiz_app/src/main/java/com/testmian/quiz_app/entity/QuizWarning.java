package com.testmian.quiz_app.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "quiz_warnings")
public class QuizWarning {

    public Long getWarningId() {
		return warningId;
	}

	public void setWarningId(Long warningId) {
		this.warningId = warningId;
	}

	public Long getAttemptId() {
		return attemptId;
	}

	public void setAttemptId(Long attemptId) {
		this.attemptId = attemptId;
	}

	public Long getViolationTypeId() {
		return violationTypeId;
	}

	public void setViolationTypeId(Long violationTypeId) {
		this.violationTypeId = violationTypeId;
	}

	public Long getCandidateId() {
		return candidateId;
	}

	public void setCandidateId(Long candidateId) {
		this.candidateId = candidateId;
	}

	public String getMessage() {
		return message;
	}

	public void setMessage(String message) {
		this.message = message;
	}

	public Integer getWarningNumber() {
		return warningNumber;
	}

	public void setWarningNumber(Integer warningNumber) {
		this.warningNumber = warningNumber;
	}

	public LocalDateTime getTimestamp() {
		return timestamp;
	}

	public void setTimestamp(LocalDateTime timestamp) {
		this.timestamp = timestamp;
	}

	public Boolean getIsFinalWarning() {
		return isFinalWarning;
	}

	public void setIsFinalWarning(Boolean isFinalWarning) {
		this.isFinalWarning = isFinalWarning;
	}

	public String getIpAddress() {
		return ipAddress;
	}

	public void setIpAddress(String ipAddress) {
		this.ipAddress = ipAddress;
	}

	public LocalDateTime getCreatedAt() {
		return createdAt;
	}

	public void setCreatedAt(LocalDateTime createdAt) {
		this.createdAt = createdAt;
	}

	@Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "warning_id")
    private Long warningId;

    // Reference to quiz_attempts.attempt_id (microservices pattern)
    @Column(name = "attempt_id", nullable = false)
    private Long attemptId;

    // Reference to policy_violation_types.violation_type_id (microservices pattern)
    @Column(name = "violation_type_id")
    private Long violationTypeId;

    // Reference to auth_question_bank_db.users.user_id (microservices pattern)
    @Column(name = "candidate_id", nullable = false)
    private Long candidateId;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String message;

    @Column(name = "warning_number", nullable = false)
    private Integer warningNumber;

    @Column(nullable = false)
    private LocalDateTime timestamp = LocalDateTime.now();

    @Column(name = "is_final_warning", nullable = false)
    private Boolean isFinalWarning = false;

    @Column(name = "ip_address")
    private String ipAddress;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();


}