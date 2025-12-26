package com.testmian.quiz_app.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.beans.factory.annotation.Autowired;

import com.testmian.quiz_app.service.QuizAttemptService;
import com.testmian.quiz_app.service.ServiceCommunicationService;
import com.testmian.quiz_app.service.QuizMonitoringService;
import com.testmian.quiz_app.service.QuizTimerService;
import com.testmian.quiz_app.service.FileStorageService;
import com.testmian.quiz_app.entity.QuizAttemptEntity;
import com.testmian.quiz_app.entity.QuizSnapshot;
import com.testmian.quiz_app.repository.QuizSnapshotRepository;

import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.stream.Collectors;
import java.time.LocalDateTime;

@RestController
@RequestMapping("/attempts")
public class QuizAttemptController {
    
    private static final Logger log = LoggerFactory.getLogger(QuizAttemptController.class);

    @Autowired
    private QuizAttemptService quizAttemptService;

    @Autowired
    private ServiceCommunicationService serviceCommunicationService;

    @Autowired
    private QuizMonitoringService quizMonitoringService;

    @Autowired
    private QuizTimerService quizTimerService;

    @Autowired
    private FileStorageService fileStorageService;

    @Autowired
    private QuizSnapshotRepository quizSnapshotRepository;

    @PostMapping("/start-by-assignment")
    public ResponseEntity<Map<String, Object>> startQuizAttemptByAssignment(
            @RequestParam Long assignmentId,
            @RequestParam Long candidateId) {
        log.info("Received request to start quiz attempt - assignmentId: {}, candidateId: {}", assignmentId, candidateId);
        
        try {
            if (assignmentId == null) {
                log.error("AssignmentId is null in request");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "Assignment ID is required", "message", "Assignment ID is required"));
            }
            
            if (candidateId == null) {
                log.error("CandidateId is null in request");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "Candidate ID is required", "message", "Candidate ID is required"));
            }
            
            Map<String, Object> attemptResponse = quizAttemptService.startQuizAttempt(assignmentId, candidateId);
            
            if (attemptResponse == null) {
                log.error("Service returned null response for assignmentId: {}, candidateId: {}", assignmentId, candidateId);
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Service returned null response", "message", "Failed to start quiz attempt"));
            }
            
            // Check if there's an error in the response (non-throwing error handling)
            if (attemptResponse.containsKey("error")) {
                String errorMessage = (String) attemptResponse.get("error");
                log.warn("Quiz attempt started but with error: {}", errorMessage);
                // Still return 200 OK but with error message - attempt was created successfully
                return ResponseEntity.ok(attemptResponse);
            }
            
            log.info("Successfully started quiz attempt - assignmentId: {}, candidateId: {}, attemptId: {}", 
                    assignmentId, candidateId, attemptResponse.get("attemptId"));
            return ResponseEntity.ok(attemptResponse);
        } catch (RuntimeException e) {
            log.error("RuntimeException starting quiz attempt - assignmentId: {}, candidateId: {}, error: {}", 
                     assignmentId, candidateId, e.getMessage(), e);
            String errorMessage = e.getMessage();
            if (errorMessage != null && (errorMessage.contains("not yet active") || 
                                         errorMessage.contains("expired") || 
                                         errorMessage.contains("not found"))) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", errorMessage, "message", errorMessage));
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", errorMessage != null ? errorMessage : "Failed to start quiz attempt", 
                            "message", errorMessage != null ? errorMessage : "Failed to start quiz attempt"));
        } catch (Exception e) {
            log.error("Unexpected exception starting quiz attempt - assignmentId: {}, candidateId: {}, error: {}", 
                     assignmentId, candidateId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to start quiz attempt: " + e.getMessage(),
                            "message", "Failed to start quiz attempt: " + e.getMessage()));
        }
    }

    @PostMapping("/answer")
    public ResponseEntity<Map<String, Object>> submitAnswer(
            @RequestParam Long attemptId,
            @RequestParam Long questionId,
            @RequestParam Long selectedOptionId) {
        try {
            Map<String, Object> serviceResponse = quizAttemptService.submitAnswer(attemptId, questionId, selectedOptionId);
            
            return ResponseEntity.ok(serviceResponse);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to submit answer: " + e.getMessage()));
        }
    }

    @PostMapping("/submit/{attemptId}")
    public ResponseEntity<Map<String, Object>> submitQuizAttempt(@PathVariable Long attemptId) {
        try {
            Map<String, Object> submitResult = quizAttemptService.submitQuizAttempt(attemptId);
            
            // If quiz was already auto-submitted, return the status from getAttemptStatus
            if (submitResult.containsKey("autoSubmitted") && Boolean.TRUE.equals(submitResult.get("autoSubmitted"))) {
                return ResponseEntity.ok(submitResult);
            }
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("attemptId", attemptId);
            response.put("message", "Quiz submitted successfully");
            response.put("status", "SUBMITTED");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to submit quiz: " + e.getMessage()));
        }
    }

    @PostMapping("/auto-submit/{attemptId}")
    public ResponseEntity<Map<String, Object>> autoSubmitQuizAttempt(@PathVariable Long attemptId) {
        try {
            Map<String, Object> submitResult = quizAttemptService.autoSubmitQuiz(attemptId);
            return ResponseEntity.ok(submitResult);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to auto-submit quiz: " + e.getMessage()));
        }
    }

    @GetMapping("/{attemptId}/status")
    public ResponseEntity<Map<String, Object>> getAttemptStatus(@PathVariable Long attemptId) {
        try {
            Map<String, Object> status = quizAttemptService.getAttemptStatus(attemptId);
            
            Map<String, Object> timerStatus = quizTimerService.getTimerStatus(attemptId);
            status.put("timer", timerStatus);
            
            Map<String, Object> monitoringStatus = quizMonitoringService.getMonitoringStatus(attemptId);
            status.put("monitoring", monitoringStatus);
            
            Integer violationCount = (Integer) monitoringStatus.get("violationCount");
            Integer warningCount = (Integer) monitoringStatus.get("warningCount");
            
            status.put("violationCount", violationCount != null ? violationCount : 0);
            status.put("warningCount", warningCount != null ? warningCount : 0);
            status.put("violations", monitoringStatus.get("violations"));
            status.put("warnings", monitoringStatus.get("warnings"));
            
            log.info("Attempt {} status - violations: {}, warnings: {}", attemptId, violationCount, warningCount);
            
            return ResponseEntity.ok(status);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to get attempt status: " + e.getMessage()));
        }
    }

    @GetMapping("/{attemptId}/questions")
    public ResponseEntity<?> getQuestionHistory(@PathVariable Long attemptId) {
        try {
            log.info("GET /attempts/{}/questions - Getting question history for attempt", attemptId);
            
            List<Map<String, Object>> questions = quizAttemptService.getQuestionHistory(attemptId);
            
            if (questions == null || questions.isEmpty()) {
                log.warn("No questions found for attempt {}", attemptId);
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "No questions found", "message", "No questions found for this attempt"));
            }
            
            log.info("Successfully returning {} questions with answer details for attempt {}", questions.size(), attemptId);
            return ResponseEntity.ok(questions);
        } catch (RuntimeException e) {
            log.error("Error getting questions for attempt {}: {}", attemptId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("error", e.getMessage(), "message", e.getMessage()));
        } catch (Exception e) {
            log.error("Unexpected error getting questions for attempt {}: {}", attemptId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to get questions: " + e.getMessage(), "message", "Failed to get questions: " + e.getMessage()));
        }
    }

    @GetMapping("/{attemptId}/timer")
    public ResponseEntity<Map<String, Object>> getTimerInfo(@PathVariable Long attemptId) {
        try {
            Map<String, Object> timerInfo = quizTimerService.getTimerStatus(attemptId);
            return ResponseEntity.ok(timerInfo);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to get timer info: " + e.getMessage()));
        }
    }

    @GetMapping("/{attemptId}/snapshots")
    public ResponseEntity<?> getAttemptSnapshots(@PathVariable Long attemptId) {
        try {
            log.info("GET /attempts/{}/snapshots - Fetching periodic snapshots for attempt", attemptId);
            
            // Fetch snapshots ordered by timestamp (newest first)
            List<QuizSnapshot> snapshots = quizSnapshotRepository.findByAttemptIdOrderByTimestampDesc(attemptId);
            
            if (snapshots == null || snapshots.isEmpty()) {
                log.info("No snapshots found for attempt {}", attemptId);
                return ResponseEntity.ok(List.of());
            }
            
            // Convert to DTO format with url and timestamp
            List<Map<String, Object>> snapshotList = snapshots.stream()
                .map(snapshot -> {
                    Map<String, Object> snapshotMap = new HashMap<>();
                    snapshotMap.put("url", snapshot.getSnapshotUrl());
                    snapshotMap.put("snapshotUrl", snapshot.getSnapshotUrl());
                    snapshotMap.put("timestamp", snapshot.getTimestamp().toString());
                    snapshotMap.put("createdAt", snapshot.getCreatedAt().toString());
                    snapshotMap.put("snapshotId", snapshot.getSnapshotId());
                    snapshotMap.put("snapshotType", snapshot.getSnapshotType());
                    return snapshotMap;
                })
                .collect(Collectors.toList());
            
            log.info("Successfully returning {} snapshots for attempt {}", snapshotList.size(), attemptId);
            return ResponseEntity.ok(snapshotList);
        } catch (Exception e) {
            log.error("Error fetching snapshots for attempt {}: {}", attemptId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to fetch snapshots: " + e.getMessage()));
        }
    }

    @PostMapping("/{attemptId}/snapshot")
    public ResponseEntity<Map<String, Object>> saveSnapshot(
            @PathVariable Long attemptId,
            @RequestBody Map<String, Object> request) {
        try {
            Long candidateId = null;
            if (request.get("candidateId") instanceof Number) {
                candidateId = ((Number) request.get("candidateId")).longValue();
            } else if (request.get("candidateId") instanceof String) {
                candidateId = Long.valueOf((String) request.get("candidateId"));
            }
            
            if (candidateId == null) {
                Map<String, Object> attemptStatus = quizAttemptService.getAttemptStatus(attemptId);
                Object candidateIdObj = attemptStatus.get("candidateId");
                if (candidateIdObj instanceof Number) {
                    candidateId = ((Number) candidateIdObj).longValue();
                } else if (candidateIdObj instanceof String) {
                    candidateId = Long.valueOf((String) candidateIdObj);
                }
            }
            
            if (candidateId == null) {
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "candidateId is required and could not be extracted from attempt"));
            }
            
            String base64Image = (String) request.get("image");
            if (base64Image == null || base64Image.isEmpty()) {
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "Image data is required"));
            }
            
            log.debug("Snapshot endpoint called - attemptId: {}, candidateId: {}, imageDataLength: {}", 
                     attemptId, candidateId, base64Image != null ? base64Image.length() : 0);
            
            String snapshotUrl = fileStorageService.saveBase64Image(base64Image, attemptId, "INITIAL_SNAPSHOT");
            log.info("Image saved to file system. Path: {}", snapshotUrl);
            
            // Persist initial snapshot to quiz_snapshots table so that monitoring/face comparison can find it
            try {
                QuizSnapshot initialSnapshot = new QuizSnapshot();
                initialSnapshot.setAttemptId(attemptId);
                initialSnapshot.setCandidateId(candidateId);
                initialSnapshot.setSnapshotUrl(snapshotUrl);
                initialSnapshot.setSnapshotType("INITIAL_SNAPSHOT");
                initialSnapshot.setTimestamp(LocalDateTime.now());
                // createdAt will be set automatically by @PrePersist if null
                quizSnapshotRepository.save(initialSnapshot);
                log.info("Initial snapshot persisted to quiz_snapshots table: snapshotId={}, attemptId={}",
                        initialSnapshot.getSnapshotId(), attemptId);
            } catch (Exception e) {
                log.warn("Failed to persist initial snapshot to quiz_snapshots table (non-critical): {}", e.getMessage());
            }
            
            try {
                QuizAttemptEntity updatedAttempt = quizAttemptService.saveSnapshot(attemptId, snapshotUrl, candidateId);
                log.info("Snapshot URL saved to database. Attempt ID: {}, Snapshot URL: {}", 
                        updatedAttempt.getAttemptId(), updatedAttempt.getSnapshotUrl());
            } catch (Exception e) {
                log.error("Failed to save snapshot URL to database: {}", e.getMessage(), e);
            }
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("attemptId", attemptId);
            response.put("snapshotUrl", snapshotUrl);
            response.put("message", "Snapshot saved successfully");
            response.put("verified", true);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Failed to save snapshot: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to save snapshot: " + e.getMessage()));
        }
    }
}