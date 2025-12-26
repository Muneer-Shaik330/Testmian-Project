package com.example.quiz.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.example.quiz.entity.Quiz;
import java.util.List;
import java.util.Optional;

@Repository
public interface QuizRepository extends JpaRepository<Quiz, Integer> {

    // Fetch only active quizzes (for admin UI - excludes deleted)
    @Query("SELECT q FROM Quiz q WHERE q.deletedAt IS NULL AND q.isActive = true")
    List<Quiz> findByIsActiveTrue();

    // ✅ Fetch only soft-deleted quizzes (for restore purposes)
    @Query("SELECT q FROM Quiz q WHERE q.deletedAt IS NOT NULL")
    List<Quiz> findByIsActiveFalse();
    
    // Fetch quiz by ID ignoring deleted status (for assignments and attempts)
    @Query("SELECT q FROM Quiz q WHERE q.quizId = :id")
    Optional<Quiz> findByIdIgnoreDeleted(@Param("id") Integer id);
    
    // Check if quiz is deleted
    @Query("SELECT CASE WHEN q.deletedAt IS NOT NULL THEN true ELSE false END FROM Quiz q WHERE q.quizId = :id")
    boolean isDeleted(@Param("id") Integer id);
}