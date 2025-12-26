package com.testmian.quiz_app.repository;

import com.testmian.quiz_app.entity.QuizSnapshot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuizSnapshotRepository extends JpaRepository<QuizSnapshot, Long> {
    List<QuizSnapshot> findByAttemptId(Long attemptId);
    List<QuizSnapshot> findByAttemptIdOrderByTimestampDesc(Long attemptId);
    List<QuizSnapshot> findByCandidateId(Long candidateId);
    long countByAttemptId(Long attemptId);
}

