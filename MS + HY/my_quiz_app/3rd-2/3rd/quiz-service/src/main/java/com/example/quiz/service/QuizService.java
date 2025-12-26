package com.example.quiz.service;

import com.example.quiz.dto.QuizDTO;
import com.example.quiz.dto.QuizListDTO;
import com.example.quiz.entity.Quiz;
import com.example.quiz.entity.QuizAssignment;
import com.example.quiz.repository.QuizRepository;
import com.example.quiz.repository.QuizAssignmentRepository;
import lombok.extern.slf4j.Slf4j;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.stream.Collectors;

@Slf4j
@Service
public class QuizService {
 
    private static final Logger log = LoggerFactory.getLogger(QuizService.class);

    private final QuizRepository quizRepository;
    private final AssignmentService assignmentService;
    private final QuizAssignmentRepository assignmentRepository;

    public QuizService(QuizRepository quizRepository, AssignmentService assignmentService, QuizAssignmentRepository assignmentRepository) {
        this.quizRepository = quizRepository;
        this.assignmentService = assignmentService;
        this.assignmentRepository = assignmentRepository;
    }

    // Get all active quizzes (excludes deleted) - for admin UI
    public List<QuizListDTO> getAllActive() {
        return quizRepository.findByIsActiveTrue()
                .stream()
                .filter(q -> q.getDeletedAt() == null) // Additional safety check
                .map(this::toListDto)
                .collect(Collectors.toList());
    }

    // Get all non-deleted quizzes (both active and inactive) - for assignment page
    public List<QuizListDTO> getAllNonDeleted() {
        return quizRepository.findAll()
                .stream()
                .filter(q -> q.getDeletedAt() == null) 
                .map(this::toListDto)
                .collect(Collectors.toList());
    }

    // Get all quizzes including deleted (for admin restore view)
    public List<QuizListDTO> getAll() {
        return quizRepository.findAll()
                .stream().map(this::toListDto).collect(Collectors.toList());
    }

    // Get active quiz by ID (for admin UI - excludes deleted)
    public QuizDTO getActiveById(Integer id) {
        Quiz quiz = quizRepository.findById(id)
                .filter(q -> Boolean.TRUE.equals(q.getIsActive()) && q.getDeletedAt() == null)
                .orElseThrow(() -> new RuntimeException("Quiz not found or deleted"));
        return toDto(quiz);
    }
    
    // Get quiz by ID for editing (allows inactive quizzes but not deleted ones)
    public QuizDTO getByIdForEdit(Integer id) {
        Quiz quiz = quizRepository.findById(id)
                .filter(q -> q.getDeletedAt() == null) // Only exclude deleted quizzes
                .orElseThrow(() -> new RuntimeException("Quiz not found or deleted"));
        return toDto(quiz);
    }
    
    // Get quiz by ID ignoring deleted status (for assignments and attempts)
    public QuizDTO getByIdForAssignment(Integer id) {
        Quiz quiz = quizRepository.findByIdIgnoreDeleted(id)
                .orElseThrow(() -> new RuntimeException("Quiz not found"));
        return toDto(quiz);
    }
    
    // Check if quiz is deleted
    public boolean isQuizDeleted(Integer id) {
        return quizRepository.findById(id)
                .map(q -> q.getDeletedAt() != null)
                .orElse(true); // If not found, consider it deleted
    }

    public QuizDTO create(QuizDTO dto, Long createdBy) {
        Quiz quiz = new Quiz();
        quiz.setTitle(dto.getTitle());
        quiz.setDescription(dto.getDescription());
        quiz.setDurationMinutes(dto.getDurationMinutes());
        
        // Always set createdBy - it's required by the database
        if (createdBy != null) {
            quiz.setCreatedBy(createdBy);
        } else {
            throw new RuntimeException("User ID is required to create quiz");
        }
        
        // Quiz must be INACTIVE until assigned to at least one candidate
        quiz.setIsActive(Boolean.FALSE);
        return toDto(quizRepository.save(quiz));
    }

    public QuizDTO update(Integer id, QuizDTO details, Long updatedBy) {
        Quiz quiz = quizRepository.findById(id)
                .filter(q -> q.getDeletedAt() == null) // Allow inactive quizzes to be edited
                .orElseThrow(() -> new RuntimeException("Quiz not found or deleted. Cannot edit deleted quiz. Restore it to modify."));
        
        // Additional check: Block editing if quiz is deleted
        if (quiz.getDeletedAt() != null) {
            throw new RuntimeException("Cannot edit deleted quiz. Restore it to modify.");
        }
        
        // Check if quiz has archived questions - block editing if it does
        List<Integer> archivedQuestionIds = assignmentService.getArchivedQuestionIds(id);
        if (!archivedQuestionIds.isEmpty()) {
            throw new RuntimeException("Cannot edit quiz. Some questions in this quiz are archived. Remove or replace them before editing.");
        }
        
        quiz.setTitle(details.getTitle());
        quiz.setDescription(details.getDescription());
        quiz.setDurationMinutes(details.getDurationMinutes());
        
        quiz.setUpdatedAt(LocalDateTime.now());
        if (updatedBy != null) {
            quiz.setUpdatedBy(updatedBy);
        }
        return toDto(quizRepository.save(quiz));
    }

    public void softDelete(Integer id, Long deletedBy) {
        // Allow deleting inactive quizzes (only block already deleted ones)
        Quiz quiz = quizRepository.findById(id)
                .filter(q -> q.getDeletedAt() == null) // Only exclude already deleted quizzes
                .orElseThrow(() -> new RuntimeException("Quiz not found or already deleted"));
        
        // Mark as deleted
        quiz.setIsActive(false);
        quiz.setDeletedAt(LocalDateTime.now());
        if (deletedBy != null) {
            quiz.setDeletedBy(deletedBy);
        }
        quizRepository.save(quiz);
        log.info("Quiz {} soft deleted by user {}", id, deletedBy);
    }

    public QuizDTO restore(Integer id) {
        // Only restore quizzes that are actually deleted (have deletedAt set)
        Quiz quiz = quizRepository.findById(id)
                .filter(q -> q.getDeletedAt() != null) // Only restore actually deleted quizzes
                .orElseThrow(() -> new RuntimeException("Quiz not found or not deleted"));
        
        // Restore the quiz
        quiz.setIsActive(true);
        quiz.setDeletedAt(null);
        quiz.setDeletedBy(null);
        QuizDTO restored = toDto(quizRepository.save(quiz));
        log.info("Quiz {} restored", id);
        return restored;
    }

    private QuizListDTO toListDto(Quiz quiz) {
        QuizListDTO dto = new QuizListDTO();
        dto.setQuizId(quiz.getQuizId().intValue());
        dto.setTitle(quiz.getTitle());
        // Description excluded from list view
        dto.setDurationMinutes(quiz.getDurationMinutes());
        dto.setIsActive(quiz.getIsActive());
        dto.setUpdatedBy(quiz.getUpdatedBy() != null ? quiz.getUpdatedBy().intValue() : null);
        dto.setUpdatedAt(quiz.getUpdatedAt());
        dto.setDeletedAt(quiz.getDeletedAt());
        dto.setCreatedBy(quiz.getCreatedBy() != null ? quiz.getCreatedBy().intValue() : null);
        
        // Calculate assignment count and status
        // Status = ACTIVE if quiz has at least one active assignment OR if isActive = true
        int assignmentCount = 0;
        try {
            assignmentCount = assignmentRepository.findAllActiveByQuizId(quiz.getQuizId()).size();
        } catch (Exception e) {
            // Handle zero date or other database errors gracefully
            log.warn("Error counting assignments for quiz {}: {}", quiz.getQuizId(), e.getMessage());
            assignmentCount = 0;
        }
        dto.setAssignmentCount(assignmentCount);
        // Quiz is ACTIVE if it has assignments OR if isActive flag is true
        boolean isActive = Boolean.TRUE.equals(quiz.getIsActive());
        dto.setStatus((assignmentCount > 0 || isActive) ? "ACTIVE" : "INACTIVE");
        
        return dto;
    }

    /**
     * Get active and inactive quiz counts
     * Active = quizzes where is_active = 1
     * Inactive = quizzes where is_active = 0
     */
    public Map<String, Long> getActiveInactiveQuizCounts() {
        log.info("Getting active and inactive quiz counts");
        try {
            List<Quiz> allQuizzes = quizRepository.findAll();
            long activeCount = allQuizzes.stream()
                .filter(q -> Boolean.TRUE.equals(q.getIsActive()) && q.getDeletedAt() == null)
                .count();
            long inactiveCount = allQuizzes.stream()
                .filter(q -> !Boolean.TRUE.equals(q.getIsActive()) || q.getDeletedAt() != null)
                .count();
            
            Map<String, Long> counts = new HashMap<>();
            counts.put("active", activeCount);
            counts.put("inactive", inactiveCount);
            
            log.info("Quiz counts: {} active, {} inactive", activeCount, inactiveCount);
            return counts;
        } catch (Exception e) {
            log.error("Error getting quiz counts: {}", e.getMessage(), e);
            Map<String, Long> counts = new HashMap<>();
            counts.put("active", 0L);
            counts.put("inactive", 0L);
            return counts;
        }
    }
    
    /**
     * Recalculate and update quiz status based on assignments and attempts
     * A quiz is ACTIVE if:
     * - It is assigned to at least one candidate with an active or ongoing attempt, OR
     * - Any candidate has not finished all assigned attempts
     * A quiz is INACTIVE if:
     * - It is not assigned to any candidate, OR
     * - The quiz has been assigned but all candidates have completed their attempts AND no remaining attempts exist
     */
    @org.springframework.transaction.annotation.Transactional
    public void recalculateQuizStatus(Integer quizId) {
        log.info("Recalculating quiz status for quiz ID: {}", quizId);
        try {
            Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new RuntimeException("Quiz not found"));
            
            // Get all active assignments for this quiz
            List<QuizAssignment> assignments = assignmentRepository.findAllActiveByQuizId(quiz.getQuizId().longValue());
            
            if (assignments.isEmpty()) {
                // No assignments = INACTIVE
                quiz.setIsActive(Boolean.FALSE);
                quizRepository.save(quiz);
                log.info("Quiz {} set to INACTIVE (no assignments)", quizId);
                return;
            }
            
            // Check if there are any active/ongoing attempts via quiz-attempt-service
            // For now, we'll use assignment count as a proxy
            // If there are assignments, the quiz is ACTIVE
            // TODO: In a real implementation, we'd check the quiz-attempt-service for ongoing attempts
            quiz.setIsActive(Boolean.TRUE);
            quizRepository.save(quiz);
            log.info("Quiz {} set to ACTIVE (has {} assignments)", quizId, assignments.size());
        } catch (Exception e) {
            log.error("Error recalculating quiz status for quiz {}: {}", quizId, e.getMessage(), e);
        }
    }

    private QuizDTO toDto(Quiz quiz) {
        QuizDTO dto = new QuizDTO();
        dto.setQuizId(quiz.getQuizId().intValue());
        dto.setTitle(quiz.getTitle());
        dto.setDescription(quiz.getDescription());
        dto.setDurationMinutes(quiz.getDurationMinutes());
        dto.setIsActive(quiz.getIsActive());
        dto.setUpdatedBy(quiz.getUpdatedBy() != null ? quiz.getUpdatedBy().intValue() : null);
        dto.setUpdatedAt(quiz.getUpdatedAt());
        dto.setCreatedBy(quiz.getCreatedBy() != null ? quiz.getCreatedBy().intValue() : null);
        dto.setDeletedAt(quiz.getDeletedAt());
        return dto;
    }
}