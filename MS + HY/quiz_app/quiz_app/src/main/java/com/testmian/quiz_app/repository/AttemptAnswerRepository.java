package com.testmian.quiz_app.repository;

import com.testmian.quiz_app.entity.AttemptAnswerEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AttemptAnswerRepository extends JpaRepository<AttemptAnswerEntity, Long> {

    Optional<AttemptAnswerEntity> findByAttemptIdAndQuestionId(Long attemptId, Long questionId);
    
    List<AttemptAnswerEntity> findByAttemptId(Long attemptId);
    
    @Query("SELECT aa FROM AttemptAnswerEntity aa WHERE aa.attemptId = :attemptId AND aa.isCorrect = true")
    List<AttemptAnswerEntity> findCorrectAnswers(@Param("attemptId") Long attemptId);
    
    @Query("SELECT COUNT(aa) FROM AttemptAnswerEntity aa WHERE aa.attemptId = :attemptId AND aa.isCorrect = true")
    int countCorrectAnswers(@Param("attemptId") Long attemptId);
    
    @Query("SELECT COUNT(aa) FROM AttemptAnswerEntity aa WHERE aa.attemptId = :attemptId")
    int countTotalAnswers(@Param("attemptId") Long attemptId);
    
    @Query("SELECT SUM(aa.marksObtained) FROM AttemptAnswerEntity aa WHERE aa.attemptId = :attemptId")
    Optional<Double> sumMarksObtained(@Param("attemptId") Long attemptId);
    
    @Query("SELECT aa FROM AttemptAnswerEntity aa WHERE aa.questionId = :questionId")
    List<AttemptAnswerEntity> findByQuestionId(@Param("questionId") Long questionId);
}