package com.example.quiz.controller;

import com.example.quiz.dto.QuizAssignmentDTO;
import com.example.quiz.dto.QuizQuestionIdsResponse;
import com.example.quiz.dto.AssignmentValidationResponse;
import com.example.quiz.dto.CreateAssignmentRequest;
import com.example.quiz.dto.UpdateAssignmentRequest;
import com.example.quiz.service.AssignmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/assignments")
@RequiredArgsConstructor
@Slf4j
public class AssignmentController {

    private static final Logger log = LoggerFactory.getLogger(AssignmentController.class);

    private final AssignmentService assignmentService;

    public AssignmentController(AssignmentService assignmentService) {
        this.assignmentService = assignmentService;
    }
    
    @PostMapping
    public ResponseEntity<?> createAssignment(@Valid @RequestBody CreateAssignmentRequest request) {
        try {
            Long assignedBy = request.getAssignedBy() != null ? request.getAssignedBy() : 1L;
            QuizAssignmentDTO assignment = assignmentService.createAssignment(
                request.getQuizId(),
                request.getCandidateId(),
                assignedBy,
                request.getStartTime(),
                request.getEndTime()
            );
            return ResponseEntity.status(HttpStatus.CREATED).body(assignment);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(java.util.Map.of("error", e.getMessage()));
        }
    }
    
    @GetMapping("/quiz/{quizId}")
    public ResponseEntity<List<QuizAssignmentDTO>> getAssignmentsByQuiz(@PathVariable Integer quizId) {
        return ResponseEntity.ok(assignmentService.getAssignmentsByQuizId(quizId));
    }

    @GetMapping("/candidate/{candidateId}")
    public ResponseEntity<List<QuizAssignmentDTO>> getAssignmentsByCandidate(@PathVariable Long candidateId) {
        return ResponseEntity.ok(assignmentService.getAssignmentsByCandidateId(candidateId));
    }

    /**
     * Get soft-deleted assignments only (for restore purposes)
     * This must be defined BEFORE the generic {assignmentId} endpoint to avoid conflicts
     */
    @GetMapping("/deleted")
    public ResponseEntity<List<QuizAssignmentDTO>> getDeletedAssignments() {
        return ResponseEntity.ok(
        		assignmentService.getDeletedAssignments()
        );
    }

    @GetMapping("/{assignmentId}")
    public ResponseEntity<QuizAssignmentDTO> getAssignmentById(@PathVariable Long assignmentId) {
        return ResponseEntity.ok(
        		assignmentService.getAssignmentById(assignmentId)
        );
    }


    @PutMapping("/{assignmentId}")
    public ResponseEntity<?> updateAssignment(@PathVariable Long assignmentId,
                                             @Valid @RequestBody UpdateAssignmentRequest request) {
        try {
            QuizAssignmentDTO assignment = assignmentService.updateAssignment(
                assignmentId,
                request.getStartTime(),
                request.getEndTime(),
                request.getUpdatedBy()
            );
            return ResponseEntity.ok(assignment);
        } catch (IllegalStateException | IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(java.util.Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/{assignmentId}")
    public ResponseEntity<Void> deleteAssignment(@PathVariable Long assignmentId,
                                                @RequestParam Long deletedBy) {
        assignmentService.softDeleteAssignment(assignmentId, deletedBy);
        return ResponseEntity.noContent().build();
    }

    /**
     * Restore a soft-deleted assignment
     * PATCH /api/assignments/{assignmentId}/restore?restoredBy=1
     */
    @PatchMapping("/{assignmentId}/restore")
    public ResponseEntity<QuizAssignmentDTO> restoreAssignment(@PathVariable Long assignmentId,
                                                              @RequestParam Long restoredBy) {
        return ResponseEntity.ok(assignmentService.restoreAssignment(assignmentId, restoredBy));
    }

    // NEW ENDPOINT: Create assignment by email only (creates candidate during assignment)
    @PostMapping("/assign-by-email")
    public ResponseEntity<?> assignQuizToCandidateByEmail(@RequestParam Integer quizId,
                                                          @RequestParam String candidateEmail,
                                                          @RequestParam Long assignedBy,
                                                          @RequestParam(required = false) String startTime,
                                                          @RequestParam(required = false) String endTime) {
        try {
            LocalDateTime start = startTime != null 
                ? LocalDateTime.parse(startTime) 
                : LocalDateTime.now();
            LocalDateTime end = endTime != null 
                ? LocalDateTime.parse(endTime) 
                : start.plusDays(7);
            
            QuizAssignmentDTO assignment = assignmentService.createAssignmentByEmail(
                quizId, candidateEmail, assignedBy, start, end
            );
            return ResponseEntity.ok(assignment);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(java.util.Map.of("error", e.getMessage()));
        }
    }

    // === NEW: Assignment Management Endpoints ===

    /**
     * Get all assignments including deleted ones (for admin purposes)
     */
    @GetMapping("/all")
    public ResponseEntity<List<QuizAssignmentDTO>> getAllAssignmentsIncludingDeleted() {
        return ResponseEntity.ok(assignmentService.getAllAssignmentsIncludingDeleted());
    }
    
    /**
     * Get all active assignments (for inter-service communication)
     * GET /api/assignments
     */
    @GetMapping
    public ResponseEntity<List<QuizAssignmentDTO>> getAllAssignments() {
        return ResponseEntity.ok(assignmentService.getAllActiveAssignments());
    }

    // === NEW APIs for Inter-Service Communication ===

    @GetMapping("/validate/{assignmentId}")
    public ResponseEntity<AssignmentValidationResponse> validateAssignment(@PathVariable Long assignmentId) {
        try {
            QuizAssignmentDTO assignment = assignmentService.getAssignmentById(assignmentId);
            
            // Validate time window
            LocalDateTime now = LocalDateTime.now();
            boolean isValid = !now.isBefore(assignment.getStartTime()) && !now.isAfter(assignment.getEndTime());
            String message = isValid 
                ? "Assignment is valid" 
                : now.isBefore(assignment.getStartTime()) 
                    ? "Quiz is not yet active. It will open at " + assignment.getStartTime()
                    : "Quiz time window has expired. It closed at " + assignment.getEndTime();
            
                      AssignmentValidationResponse response =
                                   new AssignmentValidationResponse(
                    assignmentId,
                    assignment.getQuizId(),
                    assignment.getCandidateId(),
                    assignment.getQuizTitle(),
                    isValid ? "ACTIVE" : (now.isBefore(assignment.getStartTime()) ? "NOT_STARTED" : "EXPIRED"),
                    isValid,
                    message
                );
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
           AssignmentValidationResponse response =
                new AssignmentValidationResponse(
                    assignmentId, null, null, null, null, false,
                    "Assignment not found: " + e.getMessage()
                );
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }

    @GetMapping("/{assignmentId}/questions")
    public ResponseEntity<QuizQuestionIdsResponse> getAssignmentQuestions(@PathVariable Long assignmentId) {
        try {
            QuizAssignmentDTO assignment = assignmentService.getAssignmentById(assignmentId);
            List<Long> questionIds = assignmentService.getQuestionIdsByAssignment(assignmentId);
            
            QuizQuestionIdsResponse response = new QuizQuestionIdsResponse(questionIds, questionIds.size());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                new QuizQuestionIdsResponse(List.of(), 0)
            );
        }
    }

    /**
     * Validate magic link token for quiz assignment
     * GET /api/assignments/validate-magic-link?token=xxxx
     */
    @GetMapping("/validate-magic-link")
    public ResponseEntity<?> validateMagicLink(@RequestParam(required = false) String token) {
        if (token == null || token.trim().isEmpty()) {
            return ResponseEntity.ok(java.util.Map.of(
                "status", "INVALID_OR_EXPIRED",
                "error", "Token parameter is required",
                "valid", false
            ));
        }
        try {
            java.util.Map<String, Object> response = assignmentService.validateMagicLink(token);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.ok(java.util.Map.of(
                "status", "INVALID_OR_EXPIRED",
                "error", e.getMessage() != null ? e.getMessage() : "Invalid or expired magic link",
                "valid", false
            ));
        }
    }

    /**
     * Mark magic link as used when quiz attempt is successfully started
     * This endpoint is called by quiz-attempt-service after successfully starting a quiz attempt
     * PUT /api/assignments/{assignmentId}/mark-magic-link-used
     */
    @PutMapping("/{assignmentId}/mark-magic-link-used")
    public ResponseEntity<Map<String, Object>> markMagicLinkAsUsed(@PathVariable Long assignmentId) {
        try {
            assignmentService.markMagicLinkAsUsed(assignmentId);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Magic link marked as used successfully"
            ));
        } catch (Exception e) {
            log.error("Failed to mark magic link as used for assignment {}: {}", assignmentId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "success", false,
                    "error", e.getMessage() != null ? e.getMessage() : "Failed to mark magic link as used"
                ));
        }
    }
}