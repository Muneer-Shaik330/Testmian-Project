package com.testmian.quiz_app.repository;

import com.testmian.quiz_app.entity.QuizViolation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuizViolationRepository extends JpaRepository<QuizViolation, Long> {
    List<QuizViolation> findByAttemptId(Long attemptId);
    long countByAttemptId(Long attemptId);
}