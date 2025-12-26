package com.example.quiz.repository;

import com.example.quiz.entity.DifficultyLevel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DifficultyLevelRepository extends JpaRepository<DifficultyLevel, Long> {

    /**
     * Find difficulty level by difficulty key (case-insensitive)
     */
    Optional<DifficultyLevel> findByDifficultyKeyIgnoreCase(String difficultyKey);

    /**
     * Find all active difficulty levels
     */
    @Query("SELECT d FROM DifficultyLevel d ORDER BY d.displayName")
    List<DifficultyLevel> findAllActive();

    /**
     * Check if difficulty key exists
     */
    boolean existsByDifficultyKey(String difficultyKey);
}