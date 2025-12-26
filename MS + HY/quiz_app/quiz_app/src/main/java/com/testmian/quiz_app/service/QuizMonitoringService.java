package com.testmian.quiz_app.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.HashMap;
import java.util.List;
import java.util.ArrayList;
import java.util.Optional;
import java.io.File;
import com.testmian.quiz_app.entity.QuizViolation;
import com.testmian.quiz_app.entity.QuizWarning;
import com.testmian.quiz_app.entity.QuizAttemptEntity;
import com.testmian.quiz_app.entity.QuizSnapshot;
import com.testmian.quiz_app.repository.QuizViolationRepository;
import com.testmian.quiz_app.repository.QuizWarningRepository;
import com.testmian.quiz_app.repository.QuizPolicyRepository;
import com.testmian.quiz_app.repository.PolicyViolationTypeRepository;
import com.testmian.quiz_app.repository.QuizAttemptRepository;
import com.testmian.quiz_app.repository.QuizSnapshotRepository;
import com.testmian.quiz_app.entity.QuizPolicy;
import com.testmian.quiz_app.entity.PolicyViolationType;
import org.springframework.web.multipart.MultipartFile;

@Service
public class QuizMonitoringService {

    private static final Logger log = LoggerFactory.getLogger(QuizMonitoringService.class);

    private final AuditService auditService;
    private final ServiceCommunicationService serviceCommunicationService;
    private final QuizAttemptService quizAttemptService;
    private final QuizViolationRepository quizViolationRepository;
    private final QuizWarningRepository quizWarningRepository;
    private final QuizPolicyRepository quizPolicyRepository;
    private final PolicyViolationTypeRepository policyViolationTypeRepository;
    private final FileStorageService fileStorageService;
    private final QuizAttemptRepository quizAttemptRepository;
    private final QuizSnapshotRepository quizSnapshotRepository;
    private final FaceRecognitionService faceRecognitionService;

    public QuizMonitoringService(AuditService auditService,
                               ServiceCommunicationService serviceCommunicationService,
                               QuizAttemptService quizAttemptService,
                               QuizViolationRepository quizViolationRepository,
                               QuizWarningRepository quizWarningRepository,
                               QuizPolicyRepository quizPolicyRepository,
                               PolicyViolationTypeRepository policyViolationTypeRepository,
                               FileStorageService fileStorageService,
                               QuizAttemptRepository quizAttemptRepository,
                               QuizSnapshotRepository quizSnapshotRepository,
                               FaceRecognitionService faceRecognitionService) {
        this.auditService = auditService;
        this.serviceCommunicationService = serviceCommunicationService;
        this.quizAttemptService = quizAttemptService;
        this.quizViolationRepository = quizViolationRepository;
        this.quizWarningRepository = quizWarningRepository;
        this.quizPolicyRepository = quizPolicyRepository;
        this.policyViolationTypeRepository = policyViolationTypeRepository;
        this.fileStorageService = fileStorageService;
        this.quizAttemptRepository = quizAttemptRepository;
        this.quizSnapshotRepository = quizSnapshotRepository;
        this.faceRecognitionService = faceRecognitionService;
        log.info("QuizMonitoringService initialized with face recognition integration");
    }

    @org.springframework.transaction.annotation.Transactional(propagation = org.springframework.transaction.annotation.Propagation.REQUIRES_NEW)
    public void updateQuizAttemptCounts(Long attemptId, boolean isCritical) {
        try {
            Optional<QuizAttemptEntity> attemptOpt = quizAttemptRepository.findById(attemptId);
            if (attemptOpt.isPresent()) {
                QuizAttemptEntity attempt = attemptOpt.get();
                
                if (isCritical) {
                    int currentViolationCount = getCriticalViolationCountForAttempt(attemptId);
                    attempt.setViolationCount(currentViolationCount);
                    log.info("Updated violation_count for attempt {} to {} (isCritical=true)", attemptId, currentViolationCount);
                } else {
                    int currentWarningCount = getWarningCountForAttempt(attemptId);
                    attempt.setWarningCount(currentWarningCount);
                    log.info("Updated warning_count for attempt {} to {} (isCritical=false)", attemptId, currentWarningCount);
                }
                
                quizAttemptRepository.save(attempt);
                quizAttemptRepository.flush();
                log.info("Successfully persisted attempt counts to database for attempt {} (violation_count={}, warning_count={})", 
                        attemptId, attempt.getViolationCount(), attempt.getWarningCount());
            } else {
                log.error("Attempt not found for ID: {}", attemptId);
            }
        } catch (Exception e) {
            log.error("Failed to update quiz attempt counts for attempt {}: {}", attemptId, e.getMessage(), e);
        }
    }

    @Transactional(propagation = Propagation.REQUIRED)
    public void recordViolation(Long attemptId, Long candidateId, String violationKey,
                                String description, String ipAddress, String deviceInfo) {
        log.info("Recording violation: attemptId={}, candidateId={}, violationKey={}",
                 attemptId, candidateId, violationKey);
        
        try {
            Map<String, Object> attemptInfo = quizAttemptService.getAttemptStatus(attemptId);
            if (attemptInfo == null) {
                throw new RuntimeException("Attempt not found: " + attemptId);
            }
            
            Long assignmentId = ((Number) attemptInfo.get("assignmentId")).longValue();
            Long attemptCandidateId = ((Number) attemptInfo.get("candidateId")).longValue();

            if (!attemptCandidateId.equals(candidateId)) {
                log.warn("Candidate mismatch: attempt has candidateId={}, but request has candidateId={}",
                        attemptCandidateId, candidateId);
                throw new RuntimeException("Invalid candidate for attempt");
            }

            Map<String, Object> candidateInfo = serviceCommunicationService.getCandidateInfo(candidateId);
            String candidateName = candidateInfo != null ? (String) candidateInfo.get("candidateName") : "Unknown";

            Map<String, Object> quizPolicy = getQuizPolicy(assignmentId);
            int maxWarnings = getMaxWarningsFromPolicy(quizPolicy);

            int currentWarningCount = getWarningCountForAttempt(attemptId);
            int nextWarningNumber = currentWarningCount + 1;

            boolean isCriticalByNature = isCriticalViolation(violationKey);
            boolean maxWarningsWillBeReached = nextWarningNumber >= maxWarnings;
            boolean isCritical = isCriticalByNature || maxWarningsWillBeReached;
            
            log.info("Violation check: current={}, next={}, max={}, criticalByNature={}, willReachMax={}, isCritical={}",
                    currentWarningCount, nextWarningNumber, maxWarnings, isCriticalByNature, maxWarningsWillBeReached, isCritical);
            
            QuizViolation savedViolation = null;
            QuizWarning savedWarning = null;
            
            if (isCritical) {
                log.warn("Critical violation detected (nature: {}, maxWarningsWillBeReached: {}) - saving to both violations and warnings",
                        isCriticalByNature, maxWarningsWillBeReached);

                QuizViolation violation = new QuizViolation();
                violation.setAttemptId(attemptId);
                violation.setCandidateId(candidateId);
                violation.setViolationTypeId(getViolationTypeId(violationKey));
                violation.setViolationDescription(description);
                violation.setIpAddress(ipAddress);
                violation.setDeviceInfo(deviceInfo);
                violation.setIsCritical(true);
                violation.setTimestamp(LocalDateTime.now());
                
                savedViolation = quizViolationRepository.save(violation);
                quizViolationRepository.flush(); // Ensure violation is persisted before updating counts
                log.info("Critical violation saved to quiz_violations with ID: {}", savedViolation.getViolationId());

                savedWarning = createAndSaveWarning(attemptId, candidateId, getViolationTypeId(violationKey), 
                        description, nextWarningNumber, true, ipAddress, violationKey);

                updateQuizAttemptCounts(attemptId, true);
                
            } else {
                log.info("Non-critical violation detected - saving to quiz_warnings only. Current warnings: {}, max: {}",
                        currentWarningCount, maxWarnings);

                savedWarning = createAndSaveWarning(attemptId, candidateId, getViolationTypeId(violationKey), 
                        description, nextWarningNumber, false, ipAddress, violationKey);

                updateQuizAttemptCounts(attemptId, false);
            }

            // Perform non-critical operations asynchronously in separate transactions
            // This prevents audit/auto-submit failures from marking the main transaction as rollback-only
            if (isCritical) {
                log.warn("Auto-submitting quiz due to: {}", isCriticalByNature ? "CRITICAL_VIOLATION" : "MAX_WARNINGS_REACHED");
                performAutoSubmitAsync(attemptId, candidateId, assignmentId, 
                                     isCriticalByNature ? "CRITICAL_VIOLATION" : "MAX_WARNINGS_REACHED");
            }
            
            // Log audit event in separate transaction (non-critical - don't fail if this fails)
            performAuditLoggingAsync(candidateId, violationKey, attemptId, description, ipAddress, deviceInfo);
            
            log.info("Successfully processed violation for attempt {}", attemptId);
            
        } catch (Exception e) {
            log.error("Error recording violation for attempt {}: {}", attemptId, e.getMessage(), e);
            throw new RuntimeException("Failed to record violation: " + e.getMessage(), e);
        }
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void performAutoSubmitAsync(Long attemptId, Long candidateId, Long assignmentId, String reasonKey) {
        try {
            autoSubmitQuiz(attemptId, candidateId, assignmentId, reasonKey);
        } catch (Exception e) {
            log.error("Failed to auto-submit quiz in separate transaction: {}", e.getMessage(), e);
        }
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void performAutoSubmitInNewTransaction(Long attemptId, Long candidateId, Long assignmentId, String reasonKey) {
        try {
            log.info("=== Executing auto-submit in new transaction for attemptId: {}", attemptId);
            autoSubmitQuiz(attemptId, candidateId, assignmentId, reasonKey);
            log.info("=== Auto-submit completed successfully in new transaction");
        } catch (Exception e) {
            log.error("=== CRITICAL: Auto-submit failed in new transaction: {}", e.getMessage(), e);
            throw e;
        }
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void performAuditLoggingAsync(Long candidateId, String violationKey, Long attemptId, 
                                        String description, String ipAddress, String deviceInfo) {
        try {
            auditService.logViolation(candidateId, violationKey, attemptId, description, ipAddress, deviceInfo, "session123");
        } catch (Exception e) {
            log.warn("Failed to log audit event in separate transaction: {}", e.getMessage());
        }
    }

    public Map<String, Object> getMonitoringStatus(Long attemptId) {
        log.info("Getting monitoring status for attempt: {}", attemptId);
        
        int violationCount = getViolationCountForAttempt(attemptId);
        int warningCount = getWarningCountForAttempt(attemptId);
        int criticalViolationCount = getCriticalViolationCountForAttempt(attemptId);
        
        log.info("Monitoring status counts for attempt {} - violations: {}, warnings: {}, critical: {}", 
                 attemptId, violationCount, warningCount, criticalViolationCount);

        Long assignmentId = null;
        int maxWarnings = 3;
        
        try {
            Map<String, Object> attemptInfo = quizAttemptService.getAttemptStatus(attemptId);
            if (attemptInfo != null) {
                assignmentId = ((Number) attemptInfo.get("assignmentId")).longValue();
                Map<String, Object> policy = getQuizPolicy(assignmentId);
                maxWarnings = getMaxWarningsFromPolicy(policy);
            }
        } catch (Exception e) {
            log.warn("Could not get policy for attempt {}: {}", attemptId, e.getMessage());
        }
        
        boolean isAutoSubmitTriggered = warningCount >= maxWarnings;

        List<Map<String, Object>> violationsList = getViolationsWithDetails(attemptId);
        List<Map<String, Object>> warningsList = getWarningsWithDetails(attemptId);
        
        log.info("Fetched {} violations and {} warnings from database for attempt {}", 
                 violationsList.size(), warningsList.size(), attemptId);
        
        Map<String, Object> status = new HashMap<>();
        status.put("attemptId", attemptId);
        status.put("assignmentId", assignmentId);
        status.put("violationCount", violationCount);
        status.put("warningCount", warningCount);
        status.put("criticalViolationCount", criticalViolationCount);
        status.put("maxWarnings", maxWarnings);
        status.put("isAutoSubmitTriggered", isAutoSubmitTriggered);
        status.put("status", isAutoSubmitTriggered ? "CRITICAL" : "MONITORING");
        status.put("violations", violationsList);
        status.put("warnings", warningsList);
        
        return status;
    }

    private List<Map<String, Object>> getViolationsWithDetails(Long attemptId) {
        try {
            List<QuizViolation> violations = quizViolationRepository.findByAttemptId(attemptId);
            return violations.stream()
                .filter(v -> Boolean.TRUE.equals(v.getIsCritical())) // Only critical violations
                .map(v -> {
                    Map<String, Object> violationMap = new HashMap<>();
                    violationMap.put("violationId", v.getViolationId());
                    violationMap.put("timestamp", v.getTimestamp());
                    violationMap.put("createdAt", v.getCreatedAt());
                    violationMap.put("description", v.getViolationDescription());
                    violationMap.put("isCritical", v.getIsCritical());
                    violationMap.put("ipAddress", v.getIpAddress());

                    try {
                        PolicyViolationType violationType = policyViolationTypeRepository.findById(v.getViolationTypeId().intValue()).orElse(null);
                        if (violationType != null) {
                            violationMap.put("violationKey", violationType.getViolationKey());
                            violationMap.put("violationType", violationType.getDisplayName() != null ? violationType.getDisplayName() : violationType.getViolationKey());
                            violationMap.put("typeDescription", violationType.getDescription());
                        } else {
                            // Fallback to violation type ID if not found
                            violationMap.put("violationKey", "UNKNOWN");
                            violationMap.put("violationType", "Unknown Violation");
                        }
                    } catch (Exception e) {
                        log.warn("Could not get violation type for violation {}: {}", v.getViolationId(), e.getMessage());
                        violationMap.put("violationKey", "UNKNOWN");
                        violationMap.put("violationType", "Unknown Violation");
                    }
                    
                    return violationMap;
                })
                .collect(java.util.stream.Collectors.toList());
        } catch (Exception e) {
            log.error("Error getting violations with details for attempt {}: {}", attemptId, e.getMessage(), e);
            return new ArrayList<>();
        }
    }

    private List<Map<String, Object>> getWarningsWithDetails(Long attemptId) {
        try {
            List<QuizWarning> warnings = quizWarningRepository.findByAttemptId(attemptId);
            return warnings.stream()
                .map(w -> {
                    Map<String, Object> warningMap = new HashMap<>();
                    warningMap.put("warningId", w.getWarningId());
                    warningMap.put("message", w.getMessage());
                    warningMap.put("warningNumber", w.getWarningNumber());
                    warningMap.put("isFinalWarning", w.getIsFinalWarning());
                    warningMap.put("createdAt", w.getCreatedAt());
                    warningMap.put("timestamp", w.getTimestamp());
                    warningMap.put("ipAddress", w.getIpAddress());

                    if (w.getViolationTypeId() != null) {
                        try {
                            PolicyViolationType violationType = policyViolationTypeRepository.findById(w.getViolationTypeId().intValue()).orElse(null);
                            if (violationType != null) {
                                warningMap.put("violationTypeId", violationType.getViolationTypeId());
                                warningMap.put("violationType", violationType.getDisplayName() != null ? violationType.getDisplayName() : violationType.getViolationKey());
                                warningMap.put("violationKey", violationType.getViolationKey());
                                warningMap.put("typeDescription", violationType.getDescription());
                            } else {
                                warningMap.put("violationTypeId", w.getViolationTypeId());
                                warningMap.put("violationType", "Unknown");
                                warningMap.put("violationKey", "UNKNOWN");
                            }
                        } catch (Exception e) {
                            log.warn("Could not get violation type for warning {}: {}", w.getWarningId(), e.getMessage());
                            warningMap.put("violationTypeId", w.getViolationTypeId());
                            warningMap.put("violationType", "Unknown");
                            warningMap.put("violationKey", "UNKNOWN");
                        }
                    } else {
                        warningMap.put("violationTypeId", null);
                        warningMap.put("violationType", "Unknown");
                        warningMap.put("violationKey", "UNKNOWN");
                    }
                    
                    return warningMap;
                })
                .collect(java.util.stream.Collectors.toList());
        } catch (Exception e) {
            log.error("Error getting warnings with details for attempt {}: {}", attemptId, e.getMessage(), e);
            return new ArrayList<>();
        }
    }


    private int getViolationCountForAttempt(Long attemptId) {
        try {
            return getCriticalViolationCountForAttempt(attemptId);
        } catch (Exception e) {
            log.warn("Error getting violation count for attempt {}: {}", attemptId, e.getMessage());
            return 0;
        }
    }

    private int getWarningCountForAttempt(Long attemptId) {
        try {
            long count = quizWarningRepository.countByAttemptId(attemptId);
            log.info("Warning count for attempt {}: {} (from database)", attemptId, count);
            
            // Also verify by fetching the list
            List<QuizWarning> warningsList = quizWarningRepository.findByAttemptId(attemptId);
            log.info("Warning list size for attempt {}: {} (from database)", attemptId, warningsList.size());
            
            if (count != warningsList.size()) {
                log.warn("Count mismatch for attempt {}: countByAttemptId={}, listSize={}", attemptId, count, warningsList.size());
            }
            
            return (int) count;
        } catch (Exception e) {
            log.error("Error getting warning count for attempt {}: {}", attemptId, e.getMessage(), e);
            return 0;
        }
    }

    private int getCriticalViolationCountForAttempt(Long attemptId) {
        try {
            List<QuizViolation> violations = quizViolationRepository.findByAttemptId(attemptId);
            long count = violations.stream()
                .filter(v -> Boolean.TRUE.equals(v.getIsCritical()))
                .count();
            log.info("Critical violation count for attempt {}: {} (total violations: {}, critical violations: {})", 
                     attemptId, count, violations.size(), 
                     violations.stream().filter(v -> Boolean.TRUE.equals(v.getIsCritical())).map(v -> v.getViolationId()).toList());
            return (int) count;
        } catch (Exception e) {
            log.error("Error getting critical violation count for attempt {}: {}", attemptId, e.getMessage(), e);
            return 0;
        }
    }

    // Helper methods

    private boolean isCriticalViolation(String violationKey) {
        return switch (violationKey) {
            case "MULTI_DEVICE",
                 "COPY_PASTE",
                 "DEV_TOOLS",
                 "WEBCAM_DISABLED",
                 // FACE_MISMATCH removed - it should go through warning system but still count as critical
                 "RESTRICTED_APP",
                 "QUIZ_TIMEOUT",
                 "FULL_SCREEN_EXIT",
                 "FULLSCREEN_EXIT" -> true;
            default -> false;
        };
    }


    public String saveSnapshotImage(Long attemptId, String base64Image, String violationType) {
        return fileStorageService.saveBase64Image(base64Image, attemptId, violationType);
    }


    public String saveSnapshotImage(Long attemptId, MultipartFile image, String violationType) {
        return fileStorageService.saveMultipartFile(image, attemptId, violationType);
    }

    /**
     * Save a periodic snapshot (not a violation) to the quiz_snapshots table
     * This is used for regular monitoring snapshots captured during quiz attempts
     */
    public QuizSnapshot savePeriodicSnapshot(Long attemptId, Long candidateId, String base64Image, String snapshotType) {
        log.error("!!! savePeriodicSnapshot CALLED - attemptId={}, candidateId={}, snapshotType={}", attemptId, candidateId, snapshotType);
        try {
            // Validate attempt exists and candidate belongs to it
            Map<String, Object> attemptInfo = quizAttemptService.getAttemptStatus(attemptId);
            if (attemptInfo == null) {
                throw new RuntimeException("Attempt not found: " + attemptId);
            }
            
            Long attemptCandidateId = ((Number) attemptInfo.get("candidateId")).longValue();
            if (!attemptCandidateId.equals(candidateId)) {
                throw new RuntimeException("Invalid candidate for attempt");
            }

            // Save image to file system
            String snapshotUrl = fileStorageService.saveBase64Image(base64Image, attemptId, snapshotType);
            log.info("Image saved successfully to: {}", snapshotUrl);
            
            // Create and save snapshot record
            QuizSnapshot snapshot = new QuizSnapshot();
            snapshot.setAttemptId(attemptId);
            snapshot.setCandidateId(candidateId);
            snapshot.setSnapshotUrl(snapshotUrl);
            snapshot.setSnapshotType(snapshotType != null ? snapshotType : "PERIODIC_SNAPSHOT");
            snapshot.setTimestamp(LocalDateTime.now());
            
            QuizSnapshot savedSnapshot = quizSnapshotRepository.save(snapshot);
            log.info("Periodic snapshot saved to database: snapshotId={}, attemptId={}, candidateId={}, url={}", 
                    savedSnapshot.getSnapshotId(), attemptId, candidateId, snapshotUrl);
            
            // Check for face mismatch immediately after saving periodic snapshot
            log.error("!!! ABOUT TO TRIGGER FACE COMPARISON - attemptId={}, candidateId={}, snapshotUrl={}", attemptId, candidateId, snapshotUrl);
            try {
                log.error("!!! CALLING performFaceComparison NOW...");
                performFaceComparison(attemptId, candidateId, snapshotUrl);
                log.error("!!! performFaceComparison COMPLETED");
            } catch (Exception faceComparisonError) {
                log.error("!!! EXCEPTION in face comparison: {}", faceComparisonError.getMessage(), faceComparisonError);
            }
            
            return savedSnapshot;
        } catch (Exception e) {
            log.error("Failed to save periodic snapshot: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to save snapshot: " + e.getMessage(), e);
        }
    }

    public void performFaceComparison(Long attemptId, Long candidateId, String currentSnapshotUrl) {
        try {
            log.info("=== Starting async face comparison for attemptId={}, candidateId={}", attemptId, candidateId);
            
            // Skip if no current snapshot provided
            if (currentSnapshotUrl == null || currentSnapshotUrl.isEmpty()) {
                log.warn("Current snapshot URL is null or empty, skipping face comparison");
                return;
            }
            
            // Get initial snapshot for this attempt
            List<QuizSnapshot> snapshots = quizSnapshotRepository.findByAttemptIdOrderByTimestampDesc(attemptId);
            if (snapshots == null || snapshots.isEmpty()) {
                log.warn("=== No snapshots found for attempt {}", attemptId);
                return;
            }
            
            log.info("=== Total snapshots found: {}", snapshots.size());
            snapshots.forEach(s -> log.info("    Snapshot: type={}, url={}, timestamp={}", 
                    s.getSnapshotType(), s.getSnapshotUrl(), s.getTimestamp()));
            
            // Find initial snapshot
            QuizSnapshot initialSnapshot = snapshots.stream()
                .filter(s -> "INITIAL_SNAPSHOT".equals(s.getSnapshotType()))
                .findFirst()
                .orElse(null);
            
            if (initialSnapshot == null) {
                log.warn("=== No initial snapshot found for attempt {}", attemptId);
                return;
            }
            
            log.info("=== Found initial snapshot: url={}", initialSnapshot.getSnapshotUrl());
            log.info("=== Current snapshot URL: {}", currentSnapshotUrl);
            
            // Convert file paths to full paths
            String initialImagePath = fileStorageService.getFullImagePath(initialSnapshot.getSnapshotUrl());
            String currentImagePath = fileStorageService.getFullImagePath(currentSnapshotUrl);
            
            log.info("=== Full paths for comparison:");
            log.info("    Initial: {}", initialImagePath);
            log.info("    Current: {}", currentImagePath);
            
            // Verify files exist
            File initialFile = new File(initialImagePath);
            File currentFile = new File(currentImagePath);
            log.info("=== File existence check: initial={}, current={}", 
                    initialFile.exists(), currentFile.exists());
            
            if (!initialFile.exists() || !currentFile.exists()) {
                log.error("=== Cannot perform face comparison - one or both image files do not exist");
                return;
            }
            
            // Perform face comparison
            log.info("=== CALLING faceRecognitionService.compareFaces NOW...");
            FaceRecognitionService.FaceMatchResult result = null;
            try {
                result = faceRecognitionService.compareFaces(
                    initialImagePath, 
                    currentImagePath
                );
                log.info("=== Face comparison COMPLETED");
            } catch (Exception faceEx) {
                log.error("=== EXCEPTION in compareFaces: {}", faceEx.getMessage(), faceEx);
                throw faceEx;
            }
            
            if (result == null) {
                log.error("=== Face comparison returned NULL result!");
                return;
            }
            
            log.info("=== Face comparison result: isMatch={}, confidence={}, message={}", 
                    result.isMatch, result.confidenceScore, result.message);
            
            // If faces don't match, record violation exactly like TAB_SWITCH
            // Face mismatch should work exactly like TAB_SWITCH: go through warning system, auto-submit after 3 violations
            if (!result.isMatch) {
                log.warn("=== FACE MISMATCH DETECTED for attemptId: {}, candidateId: {}", attemptId, candidateId);
                log.warn("=== Recording FACE_MISMATCH violation - same behavior as TAB_SWITCH (auto-submit after 3)");
                
                try {
                    String description = String.format("Face mismatch detected. Initial face does not match current face. Confidence: %.2f%%", result.confidenceScore);
                    
                    // Use standard recordViolation method (same as TAB_SWITCH) - this handles warnings and auto-submit
                    // FACE_MISMATCH is not critical by nature, so it will go through warning system
                    // After max warnings (typically 3), it will auto-submit
                    recordViolation(attemptId, candidateId, "FACE_MISMATCH", description, "0.0.0.0", "Face Recognition Check");
                    
                } catch (Exception e) {
                    log.error("=== Error recording face mismatch violation: {}", e.getMessage(), e);
                }
            } else {
                log.info("=== Face match confirmed for attemptId: {}, confidenceScore: {}", attemptId, result.confidenceScore);
            }
            
        } catch (Exception e) {
            log.error("=== Error performing face comparison for attempt {}: {}", attemptId, e.getMessage(), e);
        }
    }

    public void recordViolationWithImage(Long attemptId, Long candidateId, String violationKey,
                                        String description, String imageUrl,
                                        String ipAddress, String deviceInfo) {
        log.info("Recording violation with image: attemptId={}, candidateId={}, violationKey={}, imageUrl={}",
                 attemptId, candidateId, violationKey, imageUrl);
        
        try {
            Map<String, Object> attemptInfo = quizAttemptService.getAttemptStatus(attemptId);
            if (attemptInfo == null) {
                throw new RuntimeException("Attempt not found: " + attemptId);
            }
            
            Long assignmentId = ((Number) attemptInfo.get("assignmentId")).longValue();
            Long attemptCandidateId = ((Number) attemptInfo.get("candidateId")).longValue();

            if (!attemptCandidateId.equals(candidateId)) {
                log.warn("Candidate mismatch: attempt has candidateId={}, but request has candidateId={}",
                        attemptCandidateId, candidateId);
                throw new RuntimeException("Invalid candidate for attempt");
            }

            Map<String, Object> candidateInfo = serviceCommunicationService.getCandidateInfo(candidateId);
            String candidateName = candidateInfo != null ? (String) candidateInfo.get("candidateName") : "Unknown";

            if ("INITIAL_SNAPSHOT".equals(violationKey) || "WEBCAM_SNAPSHOT".equals(violationKey)) {
                log.info("Snapshot violation recorded (no warning issued): {}", violationKey);

                // For initial and generic webcam snapshots, persist an entry in quiz_snapshots table
                // so that monitoring/face comparison logic can locate the initial reference image.
                try {
                    if (imageUrl != null && !imageUrl.isEmpty()) {
                        QuizSnapshot snapshot = new QuizSnapshot();
                        snapshot.setAttemptId(attemptId);
                        snapshot.setCandidateId(candidateId);
                        snapshot.setSnapshotUrl(imageUrl);
                        snapshot.setSnapshotType(violationKey);
                        snapshot.setTimestamp(LocalDateTime.now());
                        quizSnapshotRepository.save(snapshot);
                        log.info("Snapshot persisted to quiz_snapshots table for key {}: snapshotId={}, attemptId={}",
                                violationKey, snapshot.getSnapshotId(), attemptId);
                    } else {
                        log.warn("Image URL is null/empty for {}, skipping quiz_snapshots persistence", violationKey);
                    }
                } catch (Exception e) {
                    log.warn("Failed to persist {} snapshot to quiz_snapshots table (non-critical): {}", violationKey, e.getMessage());
                }

                return;
            }

            Map<String, Object> quizPolicy = getQuizPolicy(assignmentId);
            int maxWarnings = getMaxWarningsFromPolicy(quizPolicy);

            int currentWarningCount = getWarningCountForAttempt(attemptId);

            boolean isCriticalByNature = isCriticalViolation(violationKey);

            boolean maxWarningsWillBeReached = currentWarningCount >= maxWarnings;
            boolean isCritical = isCriticalByNature || maxWarningsWillBeReached;

            int nextWarningNumber = currentWarningCount + 1;
            
            QuizViolation savedViolation = null;
            QuizWarning savedWarning = null;
            
            if (isCritical) {
                log.warn("Critical violation detected (nature: {}, maxWarningsWillBeReached: {}) - saving to both violations and warnings",
                        isCriticalByNature, maxWarningsWillBeReached);

                QuizViolation violation = new QuizViolation();
                violation.setAttemptId(attemptId);
                violation.setCandidateId(candidateId);
                violation.setViolationTypeId(getViolationTypeId(violationKey));
                violation.setViolationDescription(description);
                violation.setIpAddress(ipAddress);
                violation.setDeviceInfo(deviceInfo);
                violation.setIsCritical(true);
                violation.setTimestamp(LocalDateTime.now());
                
                savedViolation = quizViolationRepository.save(violation);
                log.info("Critical violation saved to quiz_violations with ID: {}", savedViolation.getViolationId());

                savedWarning = createAndSaveWarning(attemptId, candidateId, getViolationTypeId(violationKey), 
                        description, nextWarningNumber, true, ipAddress, violationKey);

                updateQuizAttemptCounts(attemptId, true);
                
            } else {
                log.info("Non-critical violation detected - saving to quiz_warnings only. Current warnings: {}, max: {}",
                        currentWarningCount, maxWarnings);

                savedWarning = createAndSaveWarning(attemptId, candidateId, getViolationTypeId(violationKey), 
                        description, nextWarningNumber, false, ipAddress, violationKey);

                updateQuizAttemptCounts(attemptId, false);

                int updatedWarningCount = getWarningCountForAttempt(attemptId);
                if (updatedWarningCount >= maxWarnings) {
                    log.warn("Max warnings ({}) reached after this warning. Treating as critical violation.", maxWarnings);
                    isCritical = true;

                    QuizViolation violation = new QuizViolation();
                    violation.setAttemptId(attemptId);
                    violation.setCandidateId(candidateId);
                    violation.setViolationTypeId(getViolationTypeId(violationKey));
                    violation.setViolationDescription("Max warnings reached: " + description);
                    violation.setIpAddress(ipAddress);
                    violation.setDeviceInfo(deviceInfo);
                    violation.setIsCritical(true);
                    violation.setTimestamp(LocalDateTime.now());
                    
                    savedViolation = quizViolationRepository.save(violation);
                    log.info("Created violation record for max warnings reached, violation ID: {}", savedViolation.getViolationId());

                    updateQuizAttemptCounts(attemptId, true);
                }
            }

            if (isCritical) {
                log.warn("Auto-submitting quiz due to: {}", isCriticalByNature ? "CRITICAL_VIOLATION" : "MAX_WARNINGS_REACHED");
                autoSubmitQuiz(attemptId, candidateId, assignmentId, 
                             isCriticalByNature ? "CRITICAL_VIOLATION" : "MAX_WARNINGS_REACHED");
            }

            // Log audit event (non-critical - don't fail if this fails)
            try {
                auditService.logViolation(candidateId, violationKey, attemptId,
                    "Violation recorded with image: " + description, ipAddress, deviceInfo, "session123");
            } catch (Exception e) {
                log.warn("Failed to log audit event (non-critical): {}", e.getMessage());
            }
            
        } catch (Exception e) {
            log.error("Failed to record violation with image: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to record violation: " + e.getMessage(), e);
        }
    }

    private Long getViolationTypeId(String violationKey) {
        PolicyViolationType violationType = policyViolationTypeRepository.findByViolationKey(violationKey);
        if (violationType != null) {
            return violationType.getViolationTypeId();
        }

        violationType = policyViolationTypeRepository.findByViolationKey(violationKey.toUpperCase());
        if (violationType != null) {
            return violationType.getViolationTypeId();
        }

        return switch (violationKey.toUpperCase()) {
            case "TAB_SWITCH" -> 1L;
            case "BROWSER_MINIMIZE" -> 2L;
            case "MULTI_DEVICE" -> 3L;
            case "COPY_PASTE" -> 4L;
            case "RIGHT_CLICK" -> 5L;
            case "DEV_TOOLS" -> 6L;
            case "TIME_WARNING" -> 7L;
            case "QUIZ_TIMEOUT" -> 8L;
            case "FULL_SCREEN_EXIT", "FULLSCREEN_EXIT" -> {
                PolicyViolationType fsType = policyViolationTypeRepository.findByViolationKey("FULL_SCREEN_EXIT");
                if (fsType != null) {
                    yield fsType.getViolationTypeId();
                }
                log.warn("FULL_SCREEN_EXIT violation type not found in database, using default");
                yield 1L;
            }
            case "ALT_TAB" -> {
                PolicyViolationType altTabType = policyViolationTypeRepository.findByViolationKey("ALT_TAB");
                if (altTabType != null) {
                    yield altTabType.getViolationTypeId();
                }
                log.warn("ALT_TAB violation type not found in database, using default");
                yield 1L;
            }
            case "FACE_MISMATCH" -> {
                PolicyViolationType faceMismatchType = policyViolationTypeRepository.findByViolationKey("FACE_MISMATCH");
                if (faceMismatchType != null) {
                    yield faceMismatchType.getViolationTypeId();
                }
                log.warn("FACE_MISMATCH violation type not found in database, using default");
                yield 1L;
            }
            case "INITIAL_SNAPSHOT", "WEBCAM_SNAPSHOT", "WEBCAM_DISABLED" -> {
                log.warn("Violation type {} not found in database, using default", violationKey);
                yield 1L;
            }
            case "NORMAL_ACTIVITY" -> 0L;
            default -> {
                log.warn("Unknown violation key: {}, using default type", violationKey);
                yield 1L;
            }
        };
    }

    private QuizWarning createAndSaveWarning(Long attemptId, Long candidateId, Long violationTypeId,
                                            String description, int warningNumber,
                                            boolean isCritical, String ipAddress, String violationKey) {
        log.info("createAndSaveWarning called - attemptId: {}, candidateId: {}, violationTypeId: {}, warningNumber: {}",
                attemptId, candidateId, violationTypeId, warningNumber);
        try {
            if ("INITIAL_SNAPSHOT".equals(violationKey) || "WEBCAM_SNAPSHOT".equals(violationKey)) {
                log.debug("Skipping warning for snapshot violation: {}", violationKey);
                return null;
            }

            Map<String, Object> attemptInfo = quizAttemptService.getAttemptStatus(attemptId);
            Long assignmentId = attemptInfo != null ? ((Number) attemptInfo.get("assignmentId")).longValue() : null;
            Map<String, Object> assignmentDetails = assignmentId != null ? 
                serviceCommunicationService.getAssignmentById(assignmentId) : null;
            String quizTitle = assignmentDetails != null ? (String) assignmentDetails.get("quizTitle") : "Quiz";

            Map<String, Object> candidateInfo = serviceCommunicationService.getCandidateInfo(candidateId);
            String candidateName = candidateInfo != null ? (String) candidateInfo.get("candidateName") : "Unknown";

            String severityMessage = "";
            if (isCritical) {
                severityMessage = " [CRITICAL VIOLATION - IMMEDIATE ACTION REQUIRED]";
            } else if (warningNumber >= 2) {
                severityMessage = " [FINAL WARNING]";
            }

            QuizWarning warning = new QuizWarning();
            warning.setAttemptId(attemptId);
            warning.setViolationTypeId(violationTypeId); // Always set violation type ID
            warning.setCandidateId(candidateId);
            warning.setMessage(String.format("Warning %d: %s", warningNumber, description));
            warning.setWarningNumber(warningNumber);
            warning.setIsFinalWarning(isCritical || warningNumber >= 2);
            warning.setIpAddress(ipAddress);
            warning.setTimestamp(LocalDateTime.now());

            log.info("Attempting to save warning to database...");
            QuizWarning savedWarning = quizWarningRepository.save(warning);
            log.info("Warning entity saved, flushing to database...");
            quizWarningRepository.flush();
            log.info("Warning saved and flushed to database with ID: {}, warning number: {}, IP: {}", 
                    savedWarning.getWarningId(), warningNumber, ipAddress);

            try {
                auditService.logSecurityEvent(candidateId, "VIOLATION_WARNING",
                                             String.format("Warning %d issued for violation", warningNumber),
                                             ipAddress, "Web Browser", "session123");
            } catch (Exception e) {
                log.warn("Failed to log warning audit event: {}", e.getMessage());
            }
            
            log.info("Warning issued for candidate {} in quiz {}", candidateName, quizTitle);
            
            return savedWarning;
            
        } catch (Exception e) {
            log.error("Failed to create and save warning: {}", e.getMessage(), e);
            return null;
        }
    }

    private void autoSubmitQuiz(Long attemptId, Long candidateId, Long assignmentId, String reasonKey) {
        try {
            Map<String, Object> submitResult = quizAttemptService.autoSubmitQuiz(attemptId);
            
            if (submitResult != null && Boolean.TRUE.equals(submitResult.get("success"))) {
                log.info("Quiz auto-submitted successfully for attempt {}", attemptId);

                Map<String, Object> assignmentDetails = serviceCommunicationService.getAssignmentById(assignmentId);
                String quizTitle = assignmentDetails != null ? (String) assignmentDetails.get("quizTitle") : "Quiz";
                
                String reasonMessage = "Auto-submitted due to policy violation";
                if ("CRITICAL_VIOLATION".equals(reasonKey)) {
                    reasonMessage = "Auto-submitted due to critical violation";
                }

                auditService.logQuizAction(candidateId, "QUIZ_AUTO_SUBMIT", attemptId,
                    "Quiz auto-submitted due to: " + reasonKey, null, null, null);
                    
            } else {
                log.error("Failed to auto-submit quiz for attempt {}", attemptId);
            }
            
        } catch (Exception e) {
            log.error("Error auto-submitting quiz for attempt {}: {}", attemptId, e.getMessage(), e);
        }
    }

    private Map<String, Object> getQuizPolicy(Long assignmentId) {
        try {
            Map<String, Object> assignmentDetails = serviceCommunicationService.getAssignmentById(assignmentId);
            if (assignmentDetails == null) {
                log.warn("Assignment not found for assignmentId: {}", assignmentId);
                return getDefaultPolicy();
            }

            Object quizIdObj = assignmentDetails.get("quizId");
            if (quizIdObj == null) {
                log.warn("No quizId found in assignment details for assignmentId: {}", assignmentId);
                return getDefaultPolicy();
            }
            
            Long quizId = ((Number) quizIdObj).longValue();
            log.info("Looking up quiz policy for quizId: {}", quizId);

            Optional<QuizPolicy> policyOpt = quizPolicyRepository.findOptionalByQuizId(quizId);
            if (policyOpt.isEmpty()) {
                log.warn("No quiz policy found for quizId: {}, using default policy", quizId);
                return getDefaultPolicy();
            }
            
            QuizPolicy quizPolicy = policyOpt.get();

            Map<String, Object> policy = new HashMap<>();
            policy.put("maxWarnings", quizPolicy.getMaxWarningsBeforeAutoSubmit());
            policy.put("allowBacktracking", quizPolicy.getAllowBacktracking());
            policy.put("policyId", quizPolicy.getPolicyId());
            policy.put("quizId", quizPolicy.getQuizId());
            
            log.info("Loaded quiz policy for quizId {}: maxWarnings={}, allowBacktracking={}",
                    quizId, quizPolicy.getMaxWarningsBeforeAutoSubmit(), quizPolicy.getAllowBacktracking());
            
            return policy;
        } catch (Exception e) {
            log.error("Error getting quiz policy for assignment {}: {}", assignmentId, e.getMessage(), e);
            return getDefaultPolicy();
        }
    }
    
    private int getMaxWarningsFromPolicy(Map<String, Object> policy) {
        if (policy == null) return 3;
        
        Object maxWarnings = policy.get("maxWarnings");
        if (maxWarnings instanceof Integer) {
            return (Integer) maxWarnings;
        }
        return 3;
    }
    
    private Map<String, Object> getDefaultPolicy() {
        Map<String, Object> defaultPolicy = new HashMap<>();
        defaultPolicy.put("maxWarnings", 3);
        defaultPolicy.put("allowBacktracking", true);
        return defaultPolicy;
    }

    /**
     * Get the latest periodic snapshot URL for an attempt
     */
    public String getLatestPeriodicSnapshotUrl(Long attemptId) {
        try {
            List<QuizSnapshot> snapshots = quizSnapshotRepository.findByAttemptIdOrderByTimestampDesc(attemptId);
            if (snapshots == null || snapshots.isEmpty()) {
                log.warn("No snapshots found for attempt {}", attemptId);
                return null;
            }
            
            // Get the most recent periodic snapshot (not initial snapshot)
            QuizSnapshot latestSnapshot = snapshots.stream()
                .filter(s -> "PERIODIC_SNAPSHOT".equals(s.getSnapshotType()))
                .findFirst()
                .orElse(null);
            
            if (latestSnapshot == null) {
                log.warn("No periodic snapshots found for attempt {}", attemptId);
                return null;
            }
            
            log.info("Found latest periodic snapshot for attempt {}: {}", attemptId, latestSnapshot.getSnapshotUrl());
            return latestSnapshot.getSnapshotUrl();
        } catch (Exception e) {
            log.error("Error getting latest periodic snapshot URL for attempt {}: {}", attemptId, e.getMessage(), e);
            return null;
        }
    }
}
