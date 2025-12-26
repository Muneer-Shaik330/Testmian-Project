package com.testmian.quiz_app.repository;

import com.testmian.quiz_app.entity.QuizPolicy;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface QuizPolicyRepository extends JpaRepository<QuizPolicy, Long> {
    QuizPolicy findByQuizId(Long quizId);
    
    // CRITICAL FIX: Add safer methods to prevent/handle duplicates
    Optional<QuizPolicy> findOptionalByQuizId(Long quizId);
    
    long countByQuizId(Long quizId);
    
    boolean existsByQuizId(Long quizId);
}