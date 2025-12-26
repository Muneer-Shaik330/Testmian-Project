package com.testmian.quiz_app.controller;

import com.testmian.quiz_app.dto.ImportResult;
import com.testmian.quiz_app.dto.CategoryQuestionCountDTO;
import com.testmian.quiz_app.entity.Question;
import com.testmian.quiz_app.entity.Option;
import com.testmian.quiz_app.entity.User;
import com.testmian.quiz_app.repository.UserRepository;
import com.testmian.quiz_app.service.QuestionService;
import com.testmian.quiz_app.service.OptionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.Optional;
import java.util.Collections;

@RestController
@RequestMapping("/api/questions")
public class QuestionController {

    @Autowired
    private QuestionService questionService;
    
    @Autowired
    private OptionService optionService;
    
    @Autowired
    private UserRepository userRepository;
    
    /**
     * Helper method to get current user ID from SecurityContext
     */
    private Integer getCurrentUserId() {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication != null && authentication.getName() != null) {
                String email = authentication.getName();
                Optional<User> user = userRepository.findByEmail(email);
                if (user.isPresent()) {
                    Long userId = user.get().getUserId();
                    // Convert Long to Integer
                    return userId != null ? userId.intValue() : null;
                }
            }
        } catch (Exception e) {
            // Log error but don't fail
        }
        return null;
    }

    // Get all questions with pagination and search (including deleted ones if includeDeleted=true)
    @GetMapping
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('SUPERADMIN')")
    public ResponseEntity<?> getAllQuestions(
            @RequestParam(required = false) Boolean includeDeleted,
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer limit,
            @RequestParam(required = false) String search) {
        try {
            // If page and limit are provided, use pagination with optional search
            if (page != null && limit != null) {
                Map<String, Object> paginatedResponse = questionService.getPaginatedQuestions(page, limit, includeDeleted, search);
                return ResponseEntity.ok(paginatedResponse);
            }
            
            // Fallback to non-paginated for backward compatibility (when page/limit not provided)
            // Note: For better performance, consider always using pagination
            List<Question> questions;
            if (Boolean.TRUE.equals(includeDeleted)) {
                questions = questionService.getAllQuestions();
            } else {
                questions = questionService.getAllActiveQuestions();
            }
            
            // Apply client-side search filter for backward compatibility (not recommended for large datasets)
            if (search != null && !search.trim().isEmpty()) {
                String searchLower = search.trim().toLowerCase();
                questions = questions.stream()
                    .filter(q -> 
                        (q.getQuestionText() != null && q.getQuestionText().toLowerCase().contains(searchLower)) ||
                        (q.getCategory() != null && q.getCategory().getCategoryName() != null && 
                         q.getCategory().getCategoryName().toLowerCase().contains(searchLower)) ||
                        (q.getDifficulty() != null && q.getDifficulty().getDisplayName() != null && 
                         q.getDifficulty().getDisplayName().toLowerCase().contains(searchLower)) ||
                        (q.getDifficulty() != null && q.getDifficulty().getDifficultyKey() != null && 
                         q.getDifficulty().getDifficultyKey().toLowerCase().contains(searchLower)) ||
                        (q.getQuestionType() != null && q.getQuestionType().getDisplayName() != null && 
                         q.getQuestionType().getDisplayName().toLowerCase().contains(searchLower)) ||
                        String.valueOf(q.getQuestionId()).contains(searchLower)
                    )
                    .toList();
            }
            
            return ResponseEntity.ok(questions);
        } catch (Exception e) {
            return ResponseEntity.status(org.springframework.http.HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    // Get a single question by ID
    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('SUPERADMIN')")
    public ResponseEntity<Question> getQuestionById(@PathVariable Integer id) {
        return questionService.getQuestionById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Create a new question
    @PostMapping
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('SUPERADMIN')")
    public ResponseEntity<Question> createQuestion(@RequestBody Map<String, Object> requestData) {
        Question created = questionService.createQuestionFromMap(requestData);
        return ResponseEntity.ok(created);
    }

    // Update existing question
    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('SUPERADMIN')")
    public ResponseEntity<Question> updateQuestion(@PathVariable Integer id, @RequestBody Map<String, Object> requestData) {
        Question updatedQuestion = questionService.updateQuestionFromMap(id, requestData);
        return ResponseEntity.ok(updatedQuestion);
    }

    // Soft delete (mark deleted + inactive)
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('SUPERADMIN')")
    public ResponseEntity<String> deleteQuestion(@PathVariable Integer id) {
        questionService.softDeleteQuestion(id);
        return ResponseEntity.ok("Question deleted successfully.");
    }

    // Restore soft-deleted question
    @PatchMapping("/{id}/restore")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('SUPERADMIN')")
    public ResponseEntity<Question> restoreQuestion(@PathVariable Integer id) {
        Question restored = questionService.restoreQuestion(id);
        return ResponseEntity.ok(restored);
    }

    // Get options for a question (for inter-service communication)
    @GetMapping("/{questionId}/options")
    public List<Option> getQuestionOptions(@PathVariable Integer questionId) {
        return optionService.getOptionsByQuestion(questionId);
    }

    /**
     * Imports questions from an Excel file.
     * Returns structured validation results: success count, failed count, and row-level errors.
     */
    @PostMapping("/import")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('SUPERADMIN')")
    public ResponseEntity<?> importQuestions(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body("Please upload a valid Excel file.");
        }

        Integer createdBy = getCurrentUserId();
        if (createdBy == null) {
            return ResponseEntity.status(401).body("User authentication required. Please log in again.");
        }
        
        ImportResult result = questionService.importQuestionsFromExcel(file, createdBy);
        return ResponseEntity.ok(result);
    }

    
    
    // Batch get questions by IDs (for inter-service communication)
    @PostMapping("/batch")
    public List<Question> getQuestionsByIds(@RequestBody List<Long> questionIds) {
        return questionService.getQuestionsByIds(questionIds);
    }
    
    /**
     * Check if questions are deleted by their IDs (for inter-service communication)
     * Returns a map of questionId -> isDeleted status (based on deletedAt)
     * POST /api/questions/check-archived
     */
    @PostMapping("/check-archived")
    public ResponseEntity<Map<Integer, Boolean>> checkQuestionsArchivedStatus(@RequestBody List<Integer> questionIds) {
        try {
            Map<Integer, Boolean> statusMap = questionService.checkQuestionsArchivedStatus(questionIds);
            return ResponseEntity.ok(statusMap);
        } catch (Exception e) {
            return ResponseEntity.status(org.springframework.http.HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new HashMap<>());
        }
    }

    /**
     * Get total count of questions for analytics dashboard
     * Service-to-service endpoint - no authentication required
     */
    @GetMapping("/count")
    public ResponseEntity<java.util.Map<String, Object>> getQuestionsCount() {
        try {
            long count = questionService.getAllActiveQuestions().size();
            
            java.util.Map<String, Object> response = new java.util.HashMap<>();
            response.put("count", count);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            java.util.Map<String, Object> errorResponse = new java.util.HashMap<>();
            errorResponse.put("count", 0);
            errorResponse.put("error", e.getMessage());
            
            return ResponseEntity.status(org.springframework.http.HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    /**
     * Fetch randomized questions for quiz attempt start
     * GET /api/questions/randomized?categoryId={categoryId}&difficultyKey={difficultyKey}&limit={limit}
     * Service-to-service endpoint - no authentication required
     */
    @GetMapping("/randomized")
    public ResponseEntity<List<Question>> getRandomizedQuestions(
            @RequestParam(required = false) Integer categoryId,
            @RequestParam(required = false) String difficultyKey,
            @RequestParam(defaultValue = "10") int limit) {
        try {
            System.out.println("GET /api/questions/randomized - categoryId: " + categoryId + ", difficultyKey: " + difficultyKey + ", limit: " + limit);
            List<Question> questions = questionService.getRandomizedQuestions(categoryId, difficultyKey, limit);
            System.out.println("Returning " + questions.size() + " questions");
            return ResponseEntity.ok(questions);
        } catch (Exception e) {
            System.err.println("Error in getRandomizedQuestions endpoint: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(org.springframework.http.HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Collections.emptyList());
        }
    }

    /**
     * Get question count by category - only accessible by ADMIN and SUPERADMIN
     * Returns: Math: 10, Science: 25, etc.
     */
    @GetMapping("/count-by-category")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('SUPERADMIN')")
    public ResponseEntity<List<CategoryQuestionCountDTO>> getQuestionsCountByCategory() {
        try {
            List<CategoryQuestionCountDTO> categoryCounts = questionService.getQuestionsCountByCategory();
            return ResponseEntity.ok(categoryCounts);
        } catch (Exception e) {
            return ResponseEntity.status(org.springframework.http.HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }


}
