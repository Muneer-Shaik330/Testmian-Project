package com.example.quiz.entity;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "assignment_statuses")
public class AssignmentStatus {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "assignment_status_id")
    private Long assignmentStatusId;

    @Column(name = "status_key", length = 50, unique = true, nullable = false)
    private String statusKey;

    @Column(name = "display_name", length = 100)
    private String displayName;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;
}