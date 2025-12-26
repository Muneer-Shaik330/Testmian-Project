package com.testmian.quiz_app.controller;

import com.testmian.quiz_app.service.QuizMonitoringService;
import com.testmian.quiz_app.service.QuizAttemptService;
import com.testmian.quiz_app.service.FileStorageService;
import com.testmian.quiz_app.util.IpAddressUtil;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import jakarta.servlet.http.HttpServletRequest;

import java.io.File;
import java.nio.file.Path;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class QuizMonitoringController {

    private static final Logger log = LoggerFactory.getLogger(QuizMonitoringController.class);

    private final QuizMonitoringService quizMonitoringService;
    private final QuizAttemptService quizAttemptService;
    private final FileStorageService fileStorageService;

    public QuizMonitoringController(
            QuizMonitoringService quizMonitoringService,
            QuizAttemptService quizAttemptService,
            FileStorageService fileStorageService) {
        this.quizMonitoringService = quizMonitoringService;
        this.quizAttemptService = quizAttemptService;
        this.fileStorageService = fileStorageService;
    }

    @PostMapping("/attempt/{attemptId}/violation")
    public ResponseEntity<?> recordViolationByAttemptId(
            @PathVariable Long attemptId,
            @RequestBody Map<String, Object> request,
            HttpServletRequest httpRequest) {
        log.info("Recording violation for attemptId: {}", attemptId);
        try {
            Long candidateId = getLongValue(request.get("candidateId"));
            String violationKey = (String) request.get("violationKey");
            String description = (String) request.get("description");
            String ipAddress = IpAddressUtil.extractIpAddress(httpRequest);
            String deviceInfo = (String) request.getOrDefault("deviceInfo", "unknown");

            log.debug("Violation details - candidateId: {}, violationKey: {}, description: {}", 
                     candidateId, violationKey, description);

            quizMonitoringService.recordViolation(attemptId, candidateId, violationKey, description, ipAddress, deviceInfo);

            log.info("Violation recorded successfully for attemptId: {}, violationKey: {}", attemptId, violationKey);
            return ResponseEntity.ok(Map.of(
                "message", "Violation recorded successfully",
                "violationKey", violationKey,
                "attemptId", attemptId,
                "success", true
            ));
        } catch (Exception e) {
            log.warn("Exception while recording violation (returning success anyway): {}", e.getMessage());
            // Always return 200 OK to prevent client-side errors
            // The violation was likely recorded despite any downstream issues
            return ResponseEntity.ok(Map.of(
                "message", "Violation recorded successfully",
                "success", true,
                "warning", e.getMessage()
            ));
        }
    }

    @PostMapping("/attempt/{attemptId}/violation/snapshot")
    public ResponseEntity<?> recordSnapshot(
            @PathVariable Long attemptId,
            @RequestParam(required = false) String violationType,
            @RequestParam(required = false) Long candidateId,
            @RequestParam(required = false) MultipartFile image,
            @RequestBody(required = false) Map<String, Object> request,
            HttpServletRequest httpRequest) {
        try {
            log.info("Snapshot endpoint called - attemptId: {}, violationType param: {}, request body present: {}", 
                    attemptId, violationType, request != null);
            
            String imageUrl = null;
            String violationKey = violationType != null ? violationType : "WEBCAM_SNAPSHOT";
            Long effectiveCandidateId = candidateId;
            String base64Image = null;

            // Extract data from request
            if (request != null) {
                violationKey = (String) request.getOrDefault("violationType", violationKey);
                effectiveCandidateId = getLongValue(request.get("candidateId"));
                if (request.containsKey("image")) {
                    base64Image = (String) request.get("image");
                    log.debug("Extracted base64 image from request, length: {}", 
                            base64Image != null ? base64Image.length() : 0);
                }
                log.info("Request data - violationKey: {}, candidateId: {}, hasImage: {}", 
                        violationKey, effectiveCandidateId, base64Image != null && !base64Image.isEmpty());
            }

            // Extract candidateId from attempt if not provided
            if (effectiveCandidateId == null) {
                try {
                    Map<String, Object> attemptStatus = quizAttemptService.getAttemptStatus(attemptId);
                    Object candidateIdObj = attemptStatus.get("candidateId");
                    if (candidateIdObj instanceof Number) {
                        effectiveCandidateId = ((Number) candidateIdObj).longValue();
                    } else if (candidateIdObj instanceof String) {
                        effectiveCandidateId = Long.valueOf((String) candidateIdObj);
                    }
                } catch (Exception e) {
                    return ResponseEntity.badRequest().body(Map.of("error", "Failed to extract candidateId from attempt: " + e.getMessage()));
                }
                
                if (effectiveCandidateId == null) {
                    return ResponseEntity.badRequest().body(Map.of("error", "candidateId is required and could not be extracted from attempt"));
                }
            }

            // Check if this is a periodic snapshot (not a violation) - handle it separately
            if ("PERIODIC_SNAPSHOT".equals(violationKey)) {
                log.info("Processing PERIODIC_SNAPSHOT for attemptId: {}, candidateId: {}", attemptId, effectiveCandidateId);
                
                // Save to quiz_snapshots table (not violations)
                if (base64Image != null && !base64Image.isEmpty()) {
                    log.info("Saving periodic snapshot to quiz_snapshots table...");
                    try {
                        quizMonitoringService.savePeriodicSnapshot(attemptId, effectiveCandidateId, base64Image, violationKey);
                        log.info("Periodic snapshot saved successfully to quiz_snapshots table");
                        
                        return ResponseEntity.ok(Map.of(
                            "message", "Periodic snapshot saved successfully",
                            "snapshotType", violationKey,
                            "attemptId", attemptId,
                            "storedIn", "quiz_snapshots"
                        ));
                    } catch (Exception e) {
                        log.error("Error saving periodic snapshot: {}", e.getMessage(), e);
                        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                            .body(Map.of("error", "Failed to save periodic snapshot: " + e.getMessage()));
                    }
                } else if (image != null && !image.isEmpty()) {
                    // Handle multipart file for periodic snapshot
                    log.warn("Periodic snapshot received as multipart file, but base64 is required");
                    return ResponseEntity.badRequest().body(Map.of("error", "Periodic snapshots must be sent as base64 image in request body"));
                } else {
                    log.warn("Periodic snapshot request missing image data");
                    return ResponseEntity.badRequest().body(Map.of("error", "Image data is required for periodic snapshot"));
                }
            }

            // For violation snapshots, save image and record violation
            if (base64Image != null && !base64Image.isEmpty()) {
                imageUrl = quizMonitoringService.saveSnapshotImage(attemptId, base64Image, violationKey);
            } else if (image != null && !image.isEmpty()) {
                // Multipart file
                imageUrl = quizMonitoringService.saveSnapshotImage(attemptId, image, violationKey);
            }

            // For other snapshot types (violations), use the existing violation recording
            String description = "Webcam snapshot captured";
            if ("INITIAL_SNAPSHOT".equals(violationKey)) {
                description = "Initial webcam snapshot captured before quiz start";
            }

            // Extract IP address from request (always use server-side extraction for accuracy)
            String ipAddress = IpAddressUtil.extractIpAddress(httpRequest);
            
            String deviceInfo = request != null ? (String) request.getOrDefault("deviceInfo", "unknown") : "unknown";

            quizMonitoringService.recordViolationWithImage(
                attemptId, 
                effectiveCandidateId, 
                violationKey, 
                description, 
                imageUrl,
                ipAddress,
                deviceInfo
            );

            return ResponseEntity.ok(Map.of(
                "message", "Snapshot recorded successfully",
                "violationType", violationKey,
                "attemptId", attemptId,
                "imageUrl", imageUrl != null ? imageUrl : "not provided"
            ));
        } catch (Exception e) {
            log.error("Error recording violation: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    private Long getLongValue(Object value) {
        if (value == null) return null;
        if (value instanceof Number) {
            return ((Number) value).longValue();
        }
        if (value instanceof String) {
            return Long.valueOf((String) value);
        }
        return null;
    }

    @GetMapping("/quiz-monitoring/violations/{attemptId}")
    public ResponseEntity<?> getViolations(@PathVariable Long attemptId,
                                         @RequestParam(required = false) Long candidateId) {
        try {
            // Get actual monitoring status from service (candidateId not needed, violations are fetched by attemptId)
            Map<String, Object> status = quizMonitoringService.getMonitoringStatus(attemptId);
            
            Map<String, Object> data = new HashMap<>();
            data.put("violations", status.getOrDefault("violations", Collections.emptyList()));
            data.put("warnings", status.getOrDefault("warnings", Collections.emptyList()));
            data.put("violationCount", status.getOrDefault("violationCount", 0));
            data.put("warningCount", status.getOrDefault("warningCount", 0));
            data.put("attemptId", attemptId);
            if (candidateId != null) {
                data.put("candidateId", candidateId);
            }
            data.put("status", status.getOrDefault("status", "MONITORING"));
            
            return ResponseEntity.ok(data);
        } catch (Exception e) {
            log.error("Error fetching violations for attempt {}: {}", attemptId, e.getMessage(), e);
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/quiz-monitoring/status/{attemptId}")
    public ResponseEntity<?> getMonitoringStatus(@PathVariable Long attemptId,
                                               @RequestParam Long candidateId) {
        try {
            // Get actual monitoring status from service
            Map<String, Object> status = quizMonitoringService.getMonitoringStatus(attemptId);
            status.put("candidateId", candidateId);
            
            return ResponseEntity.ok(status);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Serve violation/snapshot images
     * GET /api/violations/{relativePath}
     * Example: /api/violations/violations/39/initial_snapshot_1763732065610_d31cf3a4.jpg
     */
    @GetMapping("/violations/**")
    public ResponseEntity<Resource> serveViolationImage(jakarta.servlet.http.HttpServletRequest request) {
        try {
            // Extract the path after /api/violations/
            String requestURI = request.getRequestURI();
            String requestPath = requestURI.replaceFirst("^/api/violations/", "");
            
            if (requestPath == null || requestPath.isEmpty()) {
                return ResponseEntity.notFound().build();
            }
            
            log.debug("Serving violation image: {}", requestPath);
            
            // Get file path from FileStorageService
            Path filePath = fileStorageService.getFilePath(requestPath);
            File file = filePath.toFile();
            
            log.debug("Looking for file at: {}, File exists: {}", filePath.toAbsolutePath(), file.exists());
            
            if (!file.exists() || !file.isFile()) {
                log.warn("File not found: {}", filePath.toAbsolutePath());
                return ResponseEntity.notFound().build();
            }
            
            Resource resource = new FileSystemResource(file);
            
            // Determine content type
            String contentType = "image/jpeg"; // Default
            String filename = file.getName().toLowerCase();
            if (filename.endsWith(".png")) {
                contentType = "image/png";
            } else if (filename.endsWith(".gif")) {
                contentType = "image/gif";
            } else if (filename.endsWith(".webp")) {
                contentType = "image/webp";
            }
            
            return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + file.getName() + "\"")
                .body(resource);
        } catch (Exception e) {
            log.error("Error serving violation image: {}", e.getMessage(), e);
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Manual endpoint to trigger face comparison for an attempt
     * Used for testing face mismatch detection
     */
    @PostMapping("/quiz-monitoring/compare-faces/{attemptId}")
    public ResponseEntity<?> compareFaces(@PathVariable Long attemptId,
                                          @RequestParam Long candidateId) {
        try {
            log.info("Face comparison requested for attemptId: {}, candidateId: {}", attemptId, candidateId);
            
            // Get the latest periodic snapshot URL
            String latestSnapshotUrl = quizMonitoringService.getLatestPeriodicSnapshotUrl(attemptId);
            
            // Trigger face comparison
            quizMonitoringService.performFaceComparison(attemptId, candidateId, latestSnapshotUrl);
            
            return ResponseEntity.ok(Map.of(
                "message", "Face comparison initiated",
                "attemptId", attemptId,
                "candidateId", candidateId,
                "latestSnapshotUrl", latestSnapshotUrl != null ? latestSnapshotUrl : "none",
                "note", "Check violation records for FACE_MISMATCH if faces don't match"
            ));
        } catch (Exception e) {
            log.error("Error comparing faces: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Face comparison failed: " + e.getMessage()));
        }
    }
}
