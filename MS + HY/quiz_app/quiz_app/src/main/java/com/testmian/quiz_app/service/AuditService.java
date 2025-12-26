package com.testmian.quiz_app.service;

import com.testmian.quiz_app.entity.AuditLog;
import com.testmian.quiz_app.repository.AuditLogRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.ArrayList;
import java.util.Optional;
import java.util.Map;
import java.util.HashMap;
import java.util.stream.Collectors;

@Service
public class AuditService {

    private static final Logger log = LoggerFactory.getLogger(AuditService.class);

    private final AuditLogRepository auditLogRepository;
    
    public AuditService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    public void logAction(Long userId, String actionType, String entityType, Long entityId,
                         String description, String moduleName, String severity,
                         String ipAddress, String deviceInfo, String sessionId,
                         String oldValue, String newValue) {
        
        log.info("AuditService.logAction() - Recording audit action to database");
        log.info("User ID: {}, Action: {}, Entity: {}, Description: {}",
                 userId, actionType, entityType, description);
        
        // REAL DATABASE PERSISTENCE - FIXED!
        AuditLog auditLog = new AuditLog();
        auditLog.setUserId(userId);
        auditLog.setRole(userId != null ? "Candidate" : "System");
        auditLog.setActionType(actionType);
        auditLog.setEntityType(entityType);
        auditLog.setEntityId(entityId);
        auditLog.setDescription(description);
        auditLog.setModuleName(moduleName);
        auditLog.setSeverity(severity);
        auditLog.setIpAddress(ipAddress);
        auditLog.setDeviceInfo(deviceInfo);
        auditLog.setSessionId(sessionId);
        auditLog.setOldValue(oldValue);
        auditLog.setNewValue(newValue);
        auditLog.setCreatedAt(LocalDateTime.now());
        
        try {
            AuditLog savedLog = auditLogRepository.save(auditLog);
            log.info("SUCCESS: Audit log saved to database with ID: {}", savedLog.getLogId());
        } catch (Exception e) {
            log.error("FAILED: Could not save audit log to database: {}", e.getMessage(), e);
        }
    }

    // Convenience methods for common audit actions
    public void logQuizAction(Long userId, String action, Long attemptId, String description,
                             String ipAddress, String deviceInfo, String sessionId) {
        log.info("AuditService.logQuizAction() - Recording quiz action");
        log.info("User ID: {}, Action: {}, Attempt ID: {}, Description: {}", 
                 userId, action, attemptId, description);
        
        logAction(userId, action, "QuizAttempt", attemptId, description,
                  "QUIZ_MODULE", "INFO", ipAddress, deviceInfo, sessionId, null, null);
    }

    public void logSecurityEvent(Long userId, String eventType, String description,
                                String ipAddress, String deviceInfo, String sessionId) {
        log.info("AuditService.logSecurityEvent() - Recording security event");
        log.info("User ID: {}, Event: {}, Description: {}", 
                 userId, eventType, description);
        
        logAction(userId, eventType, "Security", null, description,
                  "SECURITY_MODULE", "WARNING", ipAddress, deviceInfo, sessionId, null, null);
    }

    public void logViolation(Long userId, String violationType, Long attemptId, String description,
                            String ipAddress, String deviceInfo, String sessionId) {
        log.info("AuditService.logViolation() - Recording violation");
        log.info("User ID: {}, Violation: {}, Attempt ID: {}, Description: {}", 
                 userId, violationType, attemptId, description);
        
        logAction(userId, violationType, "QuizAttempt", attemptId, description,
                  "VIOLATION_MODULE", "CRITICAL", ipAddress, deviceInfo, sessionId, null, null);
    }

    public void logScoreChange(Long userId, Long scoreId, String oldScore, String newScore,
                              String ipAddress, String deviceInfo, String sessionId) {
        log.info("AuditService.logScoreChange() - Recording score change");
        log.info("User ID: {}, Score ID: {}, Old: {}, New: {}", 
                 userId, scoreId, oldScore, newScore);
        
        logAction(userId, "SCORE_UPDATE", "Score", scoreId,
                  "Score updated from " + oldScore + " to " + newScore,
                  "SCORING_MODULE", "INFO", ipAddress, deviceInfo, sessionId, oldScore, newScore);
    }

    // Query methods (REAL DATABASE IMPLEMENTATION)
    public List<AuditLog> getUserAuditLogs(Long userId) {
        log.info("AuditService.getUserAuditLogs() - Getting audit logs for user: {}", userId);
        
        try {
            return auditLogRepository.findByUserIdOrderByCreatedAtDesc(userId);
        } catch (Exception e) {
            log.error("Failed to get audit logs for user: {}", userId, e);
            return new ArrayList<>();
        }
    }

    public List<AuditLog> getEntityAuditLogs(String entityType, Long entityId) {
        log.info("AuditService.getEntityAuditLogs() - Getting audit logs for entity: {}:{}",
                 entityType, entityId);
        
        try {
            return auditLogRepository.findByEntityTypeAndEntityIdOrderByCreatedAtDesc(entityType, entityId);
        } catch (Exception e) {
            log.error("Failed to get audit logs for entity: {}:{}", entityType, entityId, e);
            return new ArrayList<>();
        }
    }

    public List<AuditLog> getActionAuditLogs(String actionType) {
        log.info("AuditService.getActionAuditLogs() - Getting audit logs for action: {}", actionType);
        
        try {
            return auditLogRepository.findByActionTypeOrderByCreatedAtDesc(actionType);
        } catch (Exception e) {
            log.error("Failed to get audit logs for action: {}", actionType, e);
            return new ArrayList<>();
        }
    }

    public List<AuditLog> getModuleAuditLogs(String moduleName) {
        log.info("AuditService.getModuleAuditLogs() - Getting audit logs for module: {}", moduleName);
        
        try {
            return auditLogRepository.findByModuleNameOrderByCreatedAtDesc(moduleName);
        } catch (Exception e) {
            log.error("Failed to get audit logs for module: {}", moduleName, e);
            return new ArrayList<>();
        }
    }

    public List<AuditLog> getSeverityAuditLogs(String severity) {
        log.info("AuditService.getSeverityAuditLogs() - Getting audit logs for severity: {}", severity);
        
        try {
            return auditLogRepository.findBySeverityOrderByCreatedAtDesc(severity);
        } catch (Exception e) {
            log.error("Failed to get audit logs for severity: {}", severity, e);
            return new ArrayList<>();
        }
    }

    public List<AuditLog> getAuditLogsByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        log.info("AuditService.getAuditLogsByDateRange() - Getting audit logs from {} to {}",
                 startDate, endDate);
        
        try {
            return auditLogRepository.findByCreatedAtBetweenOrderByCreatedAtDesc(startDate, endDate);
        } catch (Exception e) {
            log.error("Failed to get audit logs for date range: {} to {}", startDate, endDate, e);
            return new ArrayList<>();
        }
    }

    // DIAGNOSTIC METHOD: Test audit log insertion
    public Map<String, Object> testAuditLogInsertion() {
        log.info("=== DIAGNOSTIC: Testing audit log insertion ===");
        
        Map<String, Object> result = new HashMap<>();
        result.put("timestamp", LocalDateTime.now());
        
        try {
            // Create a test audit log
            AuditLog testLog = new AuditLog();
            testLog.setUserId(999L); // Test user ID
            testLog.setRole("Test");
            testLog.setActionType("DIAGNOSTIC_TEST");
            testLog.setEntityType("TestEntity");
            testLog.setEntityId(1L);
            testLog.setDescription("Diagnostic test audit log entry");
            testLog.setModuleName("DIAGNOSTIC");
            testLog.setSeverity("INFO");
            testLog.setCreatedAt(LocalDateTime.now());
            
            // Try to save to database
            AuditLog savedLog = auditLogRepository.save(testLog);
            
            result.put("success", true);
            result.put("message", "Test audit log saved successfully");
            result.put("savedLogId", savedLog.getLogId());
            result.put("timestamp", savedLog.getCreatedAt());
            
            log.info("SUCCESS: Diagnostic test log saved with ID: {}", savedLog.getLogId());
            
            // Verify it can be retrieved
            List<AuditLog> retrievedLogs = auditLogRepository.findByActionTypeOrderByCreatedAtDesc("DIAGNOSTIC_TEST");
            result.put("retrievedCount", retrievedLogs.size());
            
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
            log.error("FAILED: Diagnostic test audit log insertion failed: {}", e.getMessage(), e);
        }
        
        return result;
    }

    // DIAGNOSTIC METHOD: Get recent quiz audit logs
    public List<AuditLog> getRecentQuizAuditLogs(int limit) {
        log.info("=== DIAGNOSTIC: Getting recent quiz audit logs (limit: {}) ===", limit);
        
        try {
            // Get all QUIZ_START actions from the last hour
            LocalDateTime oneHourAgo = LocalDateTime.now().minusHours(1);
            List<AuditLog> recentLogs = getAuditLogsByDateRange(oneHourAgo, LocalDateTime.now());
            
            // Filter for quiz-related actions
            return recentLogs.stream()
                .filter(log -> "QUIZ_START".equals(log.getActionType()) ||
                              "QUIZ_SUBMIT".equals(log.getActionType()) ||
                              "ANSWER_SUBMIT".equals(log.getActionType()))
                .limit(limit)
                .collect(Collectors.toList());
                
        } catch (Exception e) {
            log.error("FAILED: Could not retrieve recent quiz audit logs: {}", e.getMessage(), e);
            return new ArrayList<>();
        }
    }
}