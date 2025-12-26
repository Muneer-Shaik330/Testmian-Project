package com.testmian.quiz_app.repository;

import com.testmian.quiz_app.entity.Question;
import com.testmian.quiz_app.entity.Category;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public interface QuestionRepository extends JpaRepository<Question, Integer> {

    boolean existsByQuestionText(String questionText);

    @Query("SELECT q.category.categoryId as categoryId, " +
           "q.category.categoryName as categoryName, " +
           "COUNT(q) as questionCount " +
           "FROM Question q " +
           "WHERE q.deletedAt IS NULL AND q.isActive = true " +
           "GROUP BY q.category.categoryId, q.category.categoryName")
    List<Object[]> countQuestionsByCategory();

    @Query("SELECT COUNT(q) FROM Question q WHERE q.category = :category AND q.deletedAt IS NULL AND q.isActive = true")
    long countActiveQuestionsByCategory(@Param("category") Category category);

    // Pagination queries
    @Query("SELECT q FROM Question q WHERE q.deletedAt IS NULL AND q.isActive = true")
    Page<Question> findAllActiveQuestions(Pageable pageable);

    @Query("SELECT q FROM Question q")
    Page<Question> findAllQuestions(Pageable pageable);

    @Query("SELECT COUNT(q) FROM Question q WHERE q.deletedAt IS NULL AND q.isActive = true")
    long countAllActiveQuestions();

    @Query("SELECT COUNT(q) FROM Question q")
    long countAllQuestions();

    // Optimized search queries with indexes
    // Note: ID search is handled separately in service layer for better performance
    @Query("SELECT q FROM Question q " +
           "WHERE q.deletedAt IS NULL AND q.isActive = true " +
           "AND (LOWER(q.questionText) LIKE LOWER(CONCAT('%', :searchTerm, '%')) " +
           "OR LOWER(q.category.categoryName) LIKE LOWER(CONCAT('%', :searchTerm, '%')) " +
           "OR LOWER(q.difficulty.displayName) LIKE LOWER(CONCAT('%', :searchTerm, '%')) " +
           "OR LOWER(q.difficulty.difficultyKey) LIKE LOWER(CONCAT('%', :searchTerm, '%')) " +
           "OR LOWER(q.questionType.displayName) LIKE LOWER(CONCAT('%', :searchTerm, '%')))")
    Page<Question> searchActiveQuestions(@Param("searchTerm") String searchTerm, Pageable pageable);

    @Query("SELECT q FROM Question q " +
           "WHERE (LOWER(q.questionText) LIKE LOWER(CONCAT('%', :searchTerm, '%')) " +
           "OR LOWER(q.category.categoryName) LIKE LOWER(CONCAT('%', :searchTerm, '%')) " +
           "OR LOWER(q.difficulty.displayName) LIKE LOWER(CONCAT('%', :searchTerm, '%')) " +
           "OR LOWER(q.difficulty.difficultyKey) LIKE LOWER(CONCAT('%', :searchTerm, '%')) " +
           "OR LOWER(q.questionType.displayName) LIKE LOWER(CONCAT('%', :searchTerm, '%')))")
    Page<Question> searchAllQuestions(@Param("searchTerm") String searchTerm, Pageable pageable);

    @Query("SELECT COUNT(q) FROM Question q " +
           "WHERE q.deletedAt IS NULL AND q.isActive = true " +
           "AND (LOWER(q.questionText) LIKE LOWER(CONCAT('%', :searchTerm, '%')) " +
           "OR LOWER(q.category.categoryName) LIKE LOWER(CONCAT('%', :searchTerm, '%')) " +
           "OR LOWER(q.difficulty.displayName) LIKE LOWER(CONCAT('%', :searchTerm, '%')) " +
           "OR LOWER(q.difficulty.difficultyKey) LIKE LOWER(CONCAT('%', :searchTerm, '%')) " +
           "OR LOWER(q.questionType.displayName) LIKE LOWER(CONCAT('%', :searchTerm, '%')))")
    long countSearchActiveQuestions(@Param("searchTerm") String searchTerm);

    @Query("SELECT COUNT(q) FROM Question q " +
           "WHERE (LOWER(q.questionText) LIKE LOWER(CONCAT('%', :searchTerm, '%')) " +
           "OR LOWER(q.category.categoryName) LIKE LOWER(CONCAT('%', :searchTerm, '%')) " +
           "OR LOWER(q.difficulty.displayName) LIKE LOWER(CONCAT('%', :searchTerm, '%')) " +
           "OR LOWER(q.difficulty.difficultyKey) LIKE LOWER(CONCAT('%', :searchTerm, '%')) " +
           "OR LOWER(q.questionType.displayName) LIKE LOWER(CONCAT('%', :searchTerm, '%')))")
    long countSearchAllQuestions(@Param("searchTerm") String searchTerm);
    
    // Separate query for ID-based search (more efficient)
    @Query("SELECT q FROM Question q WHERE q.questionId = :questionId")
    java.util.Optional<Question> findByQuestionId(@Param("questionId") Integer questionId);


    /**
     * Fetch randomized questions by category and difficulty with limit
     * Used for quiz attempt start to get fresh randomized questions
     */
    @Query(value = "SELECT q.* FROM questions q " +
           "INNER JOIN question_categories c ON q.category_id = c.category_id " +
           "INNER JOIN difficulty_levels d ON q.difficulty_id = d.difficulty_id " +
           "WHERE (:categoryId IS NULL OR c.category_id = :categoryId) " +
           "AND (:difficultyKey IS NULL OR d.difficulty_key = :difficultyKey) " +
           "AND q.deleted_at IS NULL " +
           "AND (q.is_active IS NULL OR q.is_active = 1 OR q.is_active = true) " +
           "ORDER BY RAND() " +
           "LIMIT :limit",
           nativeQuery = true)
    List<Question> findRandomizedQuestions(
        @Param("categoryId") Integer categoryId,
        @Param("difficultyKey") String difficultyKey,
        @Param("limit") int limit
    );
}
