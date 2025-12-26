package com.testmian.quiz_app.repository;

import com.testmian.quiz_app.entity.QuizAttemptEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface QuizAttemptRepository extends JpaRepository<QuizAttemptEntity, Long> {

    Optional<QuizAttemptEntity> findByAssignmentIdAndCandidateId(Long assignmentId, Long candidateId);
    
    Optional<QuizAttemptEntity> findByAssignmentId(Long assignmentId);
    
    List<QuizAttemptEntity> findByCandidateId(Long candidateId);
    
    @Query("SELECT qa FROM QuizAttemptEntity qa WHERE qa.candidateId = :candidateId AND qa.endTime IS NULL")
    List<QuizAttemptEntity> findActiveAttemptsByCandidate(@Param("candidateId") Long candidateId);
    
    @Query("SELECT COUNT(qa) FROM QuizAttemptEntity qa WHERE qa.candidateId = :candidateId AND qa.endTime IS NULL")
    int countActiveAttemptsByCandidate(@Param("candidateId") Long candidateId);
    
    @Query("SELECT qa FROM QuizAttemptEntity qa WHERE qa.assignmentId = :assignmentId")
    List<QuizAttemptEntity> findByAssignmentIdOnly(@Param("assignmentId") Long assignmentId);
}