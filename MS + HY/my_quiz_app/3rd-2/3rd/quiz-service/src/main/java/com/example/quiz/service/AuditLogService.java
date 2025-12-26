package com.example.quiz.service;

import com.example.quiz.entity.AuditLog;
import com.example.quiz.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.RestClientException;

import java.time.LocalDateTime;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuditLogService {
    private static final Logger log = LoggerFactory.getLogger(AuditLogService.class);


    private final AuditLogRepository auditLogRepository;
    private final RestTemplate restTemplate;

    public AuditLogService(AuditLogRepository auditLogRepository, RestTemplate restTemplate) {
        this.auditLogRepository = auditLogRepository;
        this.restTemplate = restTemplate;
    }
    
    @Value("${app.services.auth-url:http://localhost:8081}")
    private String authServiceUrl;

    /**
     * Get user role from auth service
     */
    private String getUserRole(Long userId) {
        try {
            String url = authServiceUrl + "/auth/user/" + userId;
            Map<String, Object> userDetails = restTemplate.getForObject(url, Map.class);
            if (userDetails != null && userDetails.containsKey("roleName")) {
                return (String) userDetails.get("roleName");
            }
        } catch (RestClientException e) {
            log.warn("Failed to fetch user role for userId {}: {}", userId, e.getMessage());
        }
        return "UNKNOWN";
    }

    public void logAction(Long userId, String actionType, String entityType, Long entityId, String description) {
        AuditLog auditLog = new AuditLog();
        auditLog.setUserId(userId);
        auditLog.setRole(getUserRole(userId));
        auditLog.setActionType(actionType);
        auditLog.setEntityType(entityType);
        auditLog.setEntityId(entityId);
        auditLog.setDescription(description);
        auditLog.setCreatedAt(LocalDateTime.now());

        auditLogRepository.save(auditLog);
    }

    public void logAction(Long userId, String actionType, String entityType, Long entityId, String description, String ipAddress) {
        AuditLog auditLog = new AuditLog();
        auditLog.setUserId(userId);
        auditLog.setRole(getUserRole(userId));
        auditLog.setActionType(actionType);
        auditLog.setEntityType(entityType);
        auditLog.setEntityId(entityId);
        auditLog.setDescription(description);
        auditLog.setIpAddress(ipAddress);
        auditLog.setCreatedAt(LocalDateTime.now());

        auditLogRepository.save(auditLog);
    }
}