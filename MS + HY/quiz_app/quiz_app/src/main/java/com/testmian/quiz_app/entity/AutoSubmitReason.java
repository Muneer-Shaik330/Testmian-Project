package com.testmian.quiz_app.entity;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "auto_submit_reasons")
public class AutoSubmitReason {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "reason_id")
    private Long reasonId;

    @Column(name = "display_name")
    private String displayName;

    @Column(name = "reason_key", nullable = false, unique = true)
    private String reasonKey;
}