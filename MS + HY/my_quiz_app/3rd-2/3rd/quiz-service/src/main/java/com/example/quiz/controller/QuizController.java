package com.example.quiz.controller;

import com.example.quiz.dto.QuizDTO;
import com.example.quiz.dto.QuizListDTO;
import com.example.quiz.dto.QuizAssignmentDTO;
import com.example.quiz.dto.QuizStatsResponse;
import com.example.quiz.service.QuizService;
import com.example.quiz.service.AssignmentService;
import com.example.quiz.service.QuizQuestionService;
import com.example.quiz.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.RestClientException;

import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.ArrayList;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/quizzes")
@RequiredArgsConstructor
@Slf4j
public class QuizController {

	
    private final QuizService quizService;
    private final AssignmentService assignmentService;
    private final QuizQuestionService quizQuestionService;
    private final RestTemplate restTemplate;
    
    @Value("${app.services.attempt-url:http://localhost:8084}")
    private String attemptServiceUrl;
    private final JwtUtil jwtUtil;
    
    public QuizController(QuizService quizService, AssignmentService assignmentService, 
            QuizQuestionService quizQuestionService, RestTemplate restTemplate, JwtUtil jwtUtil) {
              this.quizService = quizService;
              this.assignmentService = assignmentService;
              this.quizQuestionService = quizQuestionService;
              this.restTemplate = restTemplate;
              this.jwtUtil = jwtUtil;
    }
    
    private static final Logger log = LoggerFactory.getLogger(QuizController.class);


    private String extractTokenFromHeader(String authorizationHeader) {
        if (authorizationHeader != null && authorizationHeader.startsWith("Bearer ")) {
                  return authorizationHeader.substring(7);
        }
                      return null;
    }

    private Long getUserIdFromToken(String authorizationHeader) {
        String token = extractTokenFromHeader(authorizationHeader);
        if (token != null) {
            return jwtUtil.getUserIdFromToken(token);
        }
                      return null;
    }

    @GetMapping
    public ResponseEntity<List<QuizListDTO>> getAllQuizzes(
            @RequestParam(required = false) Boolean includeDeleted,
            @RequestParam(required = false) Boolean forAssignment) {
        if (Boolean.TRUE.equals(includeDeleted)) {
            return ResponseEntity.ok(quizService.getAll());
        }
        // If forAssignment is true, return all non-deleted quizzes (both active and inactive)
        if (Boolean.TRUE.equals(forAssignment)) {
            return ResponseEntity.ok(quizService.getAllNonDeleted());
        }
        return ResponseEntity.ok(quizService.getAllActive());
    }

    @GetMapping("/{id}")
    public ResponseEntity<QuizDTO> getQuizById(@PathVariable Integer id) {
        // Use getByIdForEdit to allow inactive quizzes to be retrieved for editing
        return ResponseEntity.ok(quizService.getByIdForEdit(id));
    }

    @PostMapping
    public ResponseEntity<QuizDTO> createQuiz(@RequestBody QuizDTO quizDTO,
                                             @RequestHeader("Authorization") String authorizationHeader) {
        Long userId = getUserIdFromToken(authorizationHeader);
        if (userId == null) {
            throw new RuntimeException("Invalid or missing JWT token");
        }
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(quizService.create(quizDTO, userId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<QuizDTO> updateQuiz(@PathVariable Integer id,
                                            @RequestBody QuizDTO quizDTO,
                                            @RequestHeader("Authorization") String authorizationHeader) {
        Long userId = getUserIdFromToken(authorizationHeader);
        if (userId == null) {
            throw new RuntimeException("Invalid or missing JWT token");
        }
        return ResponseEntity.ok(quizService.update(id, quizDTO, userId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteQuiz(@PathVariable Integer id,
                                          @RequestHeader("Authorization") String authorizationHeader) {
        Long userId = getUserIdFromToken(authorizationHeader);
        if (userId == null) {
            throw new RuntimeException("Invalid or missing JWT token");
        }
        quizService.softDelete(id, userId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/restore")
    public ResponseEntity<QuizDTO> restoreQuiz(@PathVariable Integer id,
                                             @RequestHeader("Authorization") String authorizationHeader) {
        Long userId = getUserIdFromToken(authorizationHeader);
        if (userId == null) {
            throw new RuntimeException("Invalid or missing JWT token");
        }
        return ResponseEntity.ok(quizService.restore(id));
    }
    
    /**
     * Check if quiz has archived questions
     * GET /api/quizzes/{id}/archived-questions
     */
    @GetMapping("/{id}/archived-questions")
    public ResponseEntity<Map<String, Object>> getArchivedQuestions(@PathVariable Integer id) {
        try {
            List<Integer> archivedIds = assignmentService.getArchivedQuestionIds(id);
            Map<String, Object> response = new HashMap<>();
            response.put("hasArchivedQuestions", archivedIds != null && !archivedIds.isEmpty());
            response.put("archivedQuestionIds", archivedIds != null ? archivedIds : new ArrayList<>());
            response.put("count", archivedIds != null ? archivedIds.size() : 0);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error checking archived questions for quiz {}: {}", id, e.getMessage(), e);
            // Return success with empty result instead of error to prevent UI blocking
            Map<String, Object> response = new HashMap<>();
            response.put("hasArchivedQuestions", false);
            response.put("archivedQuestionIds", new ArrayList<>());
            response.put("count", 0);
            return ResponseEntity.ok(response);
        }
    }

    /**
     * Get active and inactive quiz counts
     * GET /api/quizzes/counts
     */
    @GetMapping("/counts")
    public ResponseEntity<Map<String, Long>> getQuizCounts() {
        try {
            Map<String, Long> counts = quizService.getActiveInactiveQuizCounts();
            return ResponseEntity.ok(counts);
        } catch (Exception e) {
            log.error("Error getting quiz counts: {}", e.getMessage(), e);
            Map<String, Long> errorCounts = new HashMap<>();
            errorCounts.put("active", 0L);
            errorCounts.put("inactive", 0L);
            return ResponseEntity.ok(errorCounts);
        }
    }
    
    /**
     * Get quiz summary with assignments for analytics service
     * This endpoint is called by the quiz-attempt service to get assignment data
     */
    @GetMapping("/{id}/summary")
    public ResponseEntity<Map<String, Object>> getQuizSummary(@PathVariable Integer id) {
        log.info("QuizController.getQuizSummary() - Getting summary for quiz ID: {}", id);
        
        try {
            // Get quiz details
            QuizDTO quiz = quizService.getActiveById(id);
            
            // Get all assignments for this quiz
            List<QuizAssignmentDTO> assignments = assignmentService.getAssignmentsByQuizId(id);
            
            log.info("QuizController.getQuizSummary() - Found {} assignments for quiz ID: {}",
                    assignments.size(), id);
            
            // Build response
            Map<String, Object> response = new HashMap<>();
            response.put("quizId", id);
            response.put("quizTitle", quiz.getTitle());
            response.put("assignments", assignments.stream()
                    .map(assignment -> {
                        Map<String, Object> assignmentMap = new HashMap<>();
                        assignmentMap.put("assignmentId", assignment.getAssignmentId());
                        assignmentMap.put("candidateId", assignment.getCandidateId());
                        
                        // Calculate status based on time window
                        java.time.LocalDateTime now = java.time.LocalDateTime.now();
                        String status;
                        if (assignment.getStartTime() != null && now.isBefore(assignment.getStartTime())) {
                            status = "NOT_STARTED";
                        } else if (assignment.getEndTime() != null && now.isAfter(assignment.getEndTime())) {
                            status = "EXPIRED";
                        } else {
                            status = "ACTIVE";
                        }
                        assignmentMap.put("status", status);
                        assignmentMap.put("assignedAt", assignment.getAssignedAt());
                        assignmentMap.put("startTime", assignment.getStartTime());
                        assignmentMap.put("endTime", assignment.getEndTime());
                        return assignmentMap;
                    })
                    .collect(Collectors.toList()));
            
            log.info("QuizController.getQuizSummary() - Returning summary with {} assignments",
                    assignments.size());
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("QuizController.getQuizSummary() - Error getting quiz summary: {}", e.getMessage(), e);
            
            // Return empty response on error
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("quizId", id);
            errorResponse.put("assignments", new ArrayList<>());
            errorResponse.put("error", e.getMessage());
            
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    /**
     * Get total count of quizzes for analytics dashboard
     * Service-to-service endpoint - no authentication required
     */
    @GetMapping("/count")
    public ResponseEntity<Map<String, Object>> getTotalQuizzesCount() {
        log.info("QuizController.getTotalQuizzesCount() - Getting total quizzes count");
        
        try {
            long count = quizService.getAllActive().size();
            
            Map<String, Object> response = new HashMap<>();
            response.put("count", count);
            
            log.info("QuizController.getTotalQuizzesCount() - Returning count: {}", count);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("QuizController.getTotalQuizzesCount() - Error getting count: {}", e.getMessage(), e);
            
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("count", 0);
            errorResponse.put("error", e.getMessage());
            
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    /**
     * Get quiz details for candidate
     * GET /api/quizzes/{quizId}/details
     * Returns quiz metadata: title, totalMarks, totalQuestions, maxWarnings, durationMinutes
     */
    @GetMapping("/{quizId}/details")
    public ResponseEntity<Map<String, Object>> getQuizDetails(@PathVariable Integer quizId) {
        try {
            QuizDTO quiz = quizService.getActiveById(quizId);
            
            // Hardcoded: All quizzes have exactly 10 questions
            final int TOTAL_QUESTIONS = 10;
            
            // Total marks = number of questions (each question = 1 mark)
            int totalMarks = TOTAL_QUESTIONS;
            
            // Fetch max warnings from quiz attempt service
            int maxWarnings = 3; // Default value
            try {
                String policyUrl = attemptServiceUrl + "/api/quiz-policies/quiz/" + quizId;
                log.debug("Fetching quiz policy from: {}", policyUrl);
                
                ResponseEntity<Map> policyResponse = restTemplate.getForEntity(policyUrl, Map.class);
                if (policyResponse.getStatusCode().is2xxSuccessful() && policyResponse.getBody() != null) {
                    Map<String, Object> policyBody = policyResponse.getBody();
                    Object policyObj = policyBody.get("policy");
                    if (policyObj instanceof Map) {
                        Map<String, Object> policy = (Map<String, Object>) policyObj;
                        Object maxWarningsObj = policy.get("maxWarningsBeforeAutoSubmit");
                        if (maxWarningsObj instanceof Number) {
                            maxWarnings = ((Number) maxWarningsObj).intValue();
                            log.debug("Retrieved maxWarnings from policy: {}", maxWarnings);
                        }
                    }
                }
            } catch (RestClientException e) {
                log.warn("Failed to fetch quiz policy for quiz ID {}: {}. Using default maxWarnings=3", quizId, e.getMessage());
            } catch (Exception e) {
                log.warn("Error fetching quiz policy for quiz ID {}: {}. Using default maxWarnings=3", quizId, e.getMessage());
            }
            
            Map<String, Object> response = new HashMap<>();
            response.put("quizTitle", quiz.getTitle());
            response.put("totalMarks", totalMarks);
            response.put("totalQuestions", TOTAL_QUESTIONS);
            response.put("maxWarnings", maxWarnings);
            response.put("durationMinutes", quiz.getDurationMinutes() != null ? quiz.getDurationMinutes() : 0);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error getting quiz details for quiz ID {}: {}", quizId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of(
                "error", "Quiz not found: " + e.getMessage()
            ));
        }
    }
}