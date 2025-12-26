package com.testmian.quiz_app.entity;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "policy_violation_types")
public class PolicyViolationType {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "violation_type_id")
    private Long violationTypeId;

    public Long getViolationTypeId() {
		return violationTypeId;
	}

	public void setViolationTypeId(Long violationTypeId) {
		this.violationTypeId = violationTypeId;
	}

	public String getViolationKey() {
		return violationKey;
	}

	public void setViolationKey(String violationKey) {
		this.violationKey = violationKey;
	}

	public String getDisplayName() {
		return displayName;
	}

	public void setDisplayName(String displayName) {
		this.displayName = displayName;
	}

	public String getDescription() {
		return description;
	}

	public void setDescription(String description) {
		this.description = description;
	}

	public Long getSeverityId() {
		return severityId;
	}

	public void setSeverityId(Long severityId) {
		this.severityId = severityId;
	}

	@Column(name = "violation_key", nullable = false, unique = true)
    private String violationKey;

    @Column(name = "display_name")
    private String displayName;

    @Column(columnDefinition = "TEXT")
    private String description;

    // Reference ID instead of @ManyToOne relationship
    @Column(name = "severity_id")
    private Long severityId;

	
}