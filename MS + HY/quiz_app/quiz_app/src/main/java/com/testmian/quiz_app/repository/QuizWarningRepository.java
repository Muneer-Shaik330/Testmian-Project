package com.testmian.quiz_app.repository;

import com.testmian.quiz_app.entity.QuizWarning;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuizWarningRepository extends JpaRepository<QuizWarning, Long> {
    List<QuizWarning> findByAttemptId(Long attemptId);
    long countByAttemptId(Long attemptId);
}