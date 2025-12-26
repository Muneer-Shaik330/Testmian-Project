package com.example.quiz.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import com.example.quiz.entity.QuizQuestion;
import java.util.List;

@Repository
public interface QuizQuestionRepository extends JpaRepository<QuizQuestion, Integer> {
    List<QuizQuestion> findByQuiz_QuizId(Long quizId);

    @Query("SELECT q FROM QuizQuestion q WHERE q.deletedAt IS NULL")
    List<QuizQuestion> findAllActive();

    @Query("SELECT q FROM QuizQuestion q WHERE q.id = :id AND q.deletedAt IS NULL")
    QuizQuestion findActiveById(Integer id);

    List<QuizQuestion> findByQuiz_QuizIdAndDeletedAtIsNull(Long quizId);
    
    @Query("SELECT q FROM QuizQuestion q WHERE q.quiz.quizId = :quizId AND q.questionId = :questionId AND q.deletedAt IS NULL")
    java.util.Optional<QuizQuestion> findByQuiz_QuizIdAndQuestionIdAndDeletedAtIsNull(Long quizId, Long questionId);
}