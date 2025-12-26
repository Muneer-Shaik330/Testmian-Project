package com.testmian.quiz_app.controller;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.testmian.quiz_app.dto.CandidateDetailsDTO;
import com.testmian.quiz_app.entity.AuthMethod;
import com.testmian.quiz_app.entity.InviteStatus;
import com.testmian.quiz_app.entity.Role;
import com.testmian.quiz_app.entity.User;
import com.testmian.quiz_app.entity.UserStatus;
import com.testmian.quiz_app.repository.AuthMethodRepository;
import com.testmian.quiz_app.repository.InviteStatusRepository;
import com.testmian.quiz_app.repository.RoleRepository;
import com.testmian.quiz_app.repository.UserRepository;
import com.testmian.quiz_app.repository.UserStatusRepository;
import com.testmian.quiz_app.service.AuthService;

import jakarta.validation.constraints.NotBlank;
import java.time.LocalDateTime;
import org.springframework.http.HttpStatus;

@RestController
@RequestMapping("/candidates")
@CrossOrigin
public class CandidateController {

    @Autowired
    private UserRepository userRepo;
    
    @Autowired
    private RoleRepository roleRepository;
    
    @Autowired
    private UserStatusRepository userStatusRepository;
    
    @Autowired
    private InviteStatusRepository inviteStatusRepository;
    
    @Autowired
    private AuthMethodRepository authMethodRepository;
    
    @Autowired
    private AuthService authService;

    // Create a new candidate with magic link authentication
    @PostMapping("/create")
    public ResponseEntity<?> createCandidate(
            @RequestParam @NotBlank String email,
            @RequestParam @NotBlank String fullName,
            @RequestHeader("Authorization") String token) throws JsonProcessingException {
        
        // Validate admin or super admin access
        String creatorEmail = authService.validateAndGetAdminOrSuperAdmin(token);
        
        // Create candidate
        Map<String, String> response = authService.createCandidate(email, fullName, creatorEmail);
        
        return ResponseEntity.ok(response);
    }

    // INTERNAL: Create candidate for quiz assignment (no auth required, called by quiz service)
    @PostMapping("/internal-create")
    public ResponseEntity<?> createCandidateForQuizAssignment(
            @RequestParam @NotBlank String email,
            @RequestParam @NotBlank String fullName,
            @RequestParam @NotBlank String assignedByEmail) throws JsonProcessingException {
        
        // Check if candidate already exists
        User existingUser = userRepo.findByEmail(email)
            .filter(u -> u.getDeletedAt() == null)
            .orElse(null);
        
        if (existingUser != null) {
            // Return existing candidate ID
            return ResponseEntity.ok(Map.of(
                "candidateId", existingUser.getUserId(),
                "email", existingUser.getEmail(),
                "fullName", existingUser.getFullName(),
                "message", "Candidate already exists"
            ));
        }
        
        // Try to find the assignedBy user, if not found, use system user or first admin
        User creator = userRepo.findActiveByEmail(assignedByEmail).orElse(null);
        if (creator == null) {
            // Try to find any active admin or superadmin as fallback
            creator = userRepo.findAll().stream()
                .filter(u -> u.getDeletedAt() == null && u.isActive())
                .filter(u -> {
                    String roleName = u.getRole() != null ? u.getRole().getRoleName() : "";
                    return "ADMIN".equalsIgnoreCase(roleName) || "SUPERADMIN".equalsIgnoreCase(roleName);
                })
                .findFirst()
                .orElse(null);
            
            // If still no creator found, we'll create without a creator (set to null)
            if (creator == null) {
                // Use a system user approach - create candidate without invitedBy
                return createCandidateWithoutCreator(email, fullName);
            }
        }
        
        // Create candidate with found creator
        Map<String, String> response = authService.createCandidate(email, fullName, creator.getEmail());
        
        // Get the created user to return the candidate ID
        User createdUser = userRepo.findByEmail(email)
            .filter(u -> u.getDeletedAt() == null)
            .orElseThrow(() -> new RuntimeException("Created candidate not found"));
        
        return ResponseEntity.ok(Map.of(
            "candidateId", createdUser.getUserId(),
            "email", createdUser.getEmail(),
            "fullName", createdUser.getFullName(),
            "message", response.get("message")
        ));
    }
    
    // Helper method to create candidate without a creator (for system-initiated creation)
    private ResponseEntity<?> createCandidateWithoutCreator(String email, String fullName) {
        try {
            Role candidateRole = roleRepository.findByRoleName("CANDIDATE")
                    .orElseThrow(() -> new RuntimeException("Role 'CANDIDATE' not found"));
            
            User user = new User();
            user.setEmail(email);
            user.setFullName(fullName);
            user.setRole(candidateRole);
            
            // Set invite status to PENDING
            InviteStatus pendingStatus = inviteStatusRepository.findByStatusKey("PENDING")
                    .orElseThrow(() -> new RuntimeException("Invite status PENDING not found"));
            user.setInviteStatus(pendingStatus);
            
            UserStatus activeStatus = userStatusRepository.findByStatusKey("ACTIVE")
                    .orElseThrow(() -> new RuntimeException("User status ACTIVE not found"));
            user.setStatus(activeStatus);
            
            // No invitedBy for system-created candidates
            user.setInvitedBy(null);
            user.setCreatedBy(1L); // System user ID
            user.setCreatedAt(LocalDateTime.now());
            user.setUpdatedAt(LocalDateTime.now());
            
            // Set auth method to MAGIC_LINK for passwordless authentication
            AuthMethod magicLinkMethod = authMethodRepository.findByMethodKey("MAGIC_LINK")
                    .orElseThrow(() -> new RuntimeException("Auth method MAGIC_LINK not found"));
            user.setAuthMethod(magicLinkMethod);
            
            // Candidates are passwordless - no password hash set
            user.setPasswordHash(null);
            
            userRepo.save(user);
            
            return ResponseEntity.ok(Map.of(
                "candidateId", user.getUserId(),
                "email", user.getEmail(),
                "fullName", user.getFullName(),
                "message", "Candidate created successfully (system-initiated)"
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to create candidate: " + e.getMessage()));
        }
    }

    // Alternative endpoint for creating multiple candidates at once
    @PostMapping("/batch-create")
    public ResponseEntity<?> createMultipleCandidates(
            @RequestBody BatchCandidateCreateRequest request,
            @RequestHeader("Authorization") String token) throws JsonProcessingException {
        
        // Validate admin or super admin access
        String creatorEmail = authService.validateAndGetAdminOrSuperAdmin(token);
        
        // Create multiple candidates
        int count = 0;
        for (CandidateRequest candidate : request.getCandidates()) {
            authService.createCandidate(candidate.getEmail(), candidate.getName(), creatorEmail);
            count++;
        }
        
        return ResponseEntity.ok(Map.of(
            "message", "Candidates created successfully",
            "count", count
        ));
    }

    // Get all candidates with their details (accessible by both admin and superadmin)
    // Also accessible for inter-service communication (no auth required)
    @GetMapping
    public ResponseEntity<List<CandidateDetailsDTO>> getCandidates(
            @RequestHeader(value = "Authorization", required = false) String token,
            @RequestParam(required = false) Boolean includeDeleted) {
        // Validate admin or super admin access only if token is provided
        if (token != null && !token.isEmpty() && token.startsWith("Bearer ")) {
            try {
                authService.validateAndGetAdminOrSuperAdmin(token);
            } catch (Exception e) {
                // If validation fails, still allow access for inter-service calls
                // Log warning but continue
            }
        }
        
        List<CandidateDetailsDTO> candidateList = new ArrayList<>();
        
        try {
            // Get CANDIDATE role
            Role candidateRole = roleRepository.findByRoleName("CANDIDATE")
                    .orElseThrow(() -> new RuntimeException("CANDIDATE role not found"));
            
            List<User> candidates;
            
            if (Boolean.TRUE.equals(includeDeleted)) {
                // Get all candidates (including deleted) - filter by role from all users
                List<User> allUsers = userRepo.findAll();
                candidates = allUsers.stream()
                        .filter(user -> user.getRole() != null && "CANDIDATE".equals(user.getRole().getRoleName()))
                        .collect(java.util.stream.Collectors.toList());
            } else {
                // Get only active candidates (not deleted)
                // Use findByRole_RoleName which already filters by deletedAt IS NULL
                candidates = userRepo.findByRole_RoleName("CANDIDATE");
                // Further filter by active status if needed
                UserStatus activeStatus = userStatusRepository.findByStatusKey("ACTIVE").orElse(null);
                if (activeStatus != null) {
                    candidates = candidates.stream()
                            .filter(user -> user.getStatus() != null && activeStatus.equals(user.getStatus()))
                            .collect(java.util.stream.Collectors.toList());
                }
            }
            
            // Convert to DTOs
            for (User candidate : candidates) {
                CandidateDetailsDTO candidateDTO = new CandidateDetailsDTO();
                candidateDTO.setUserId(candidate.getUserId());
                candidateDTO.setFullName(candidate.getFullName());
                candidateDTO.setEmail(candidate.getEmail());
                candidateDTO.setRoleName(candidate.getRole().getRoleName());
                candidateDTO.setStatus(candidate.getStatus().getStatusKey());
                candidateDTO.setAuthMethod(candidate.getAuthMethod().getMethodKey());
                candidateDTO.setInviteStatus(candidate.getInviteStatus().getStatusKey());
                candidateDTO.setIsInvited(candidate.getIsInvited());
                
                // Handle invitedBy field
                if (candidate.getInvitedBy() != null) {
                    candidateDTO.setInvitedBy(candidate.getInvitedBy().getFullName());
                } else {
                    candidateDTO.setInvitedBy(null);
                }
                
                candidateDTO.setCreatedAt(candidate.getCreatedAt());
                candidateDTO.setUpdatedAt(candidate.getUpdatedAt());
                
                candidateList.add(candidateDTO);
            }
            
        } catch (Exception e) {
            throw new RuntimeException("Failed to retrieve candidate list: " + e.getMessage());
        }
        
        return ResponseEntity.ok(candidateList);
    }

    // Get a specific candidate by ID (for inter-service communication and frontend)
    @GetMapping("/{candidateId}")
    public ResponseEntity<?> getCandidateById(@PathVariable Long candidateId, 
                                             @RequestHeader("Authorization") String token) {
        // Validate super admin access
        authService.validateAndGetSuperAdmin(token);
        
        try {
            User candidate = userRepo.findById(candidateId)
                .filter(u -> u.getDeletedAt() == null) // Only active users
                .orElseThrow(() -> new RuntimeException("Candidate not found"));
            
            // Verify it's a candidate
            if (!"CANDIDATE".equals(candidate.getRole().getRoleName())) {
                return ResponseEntity.badRequest().body(Map.of("error", "User is not a candidate"));
            }
            
            // Convert to DTO
            CandidateDetailsDTO candidateDTO = new CandidateDetailsDTO();
            candidateDTO.setUserId(candidate.getUserId());
            candidateDTO.setFullName(candidate.getFullName());
            candidateDTO.setEmail(candidate.getEmail());
            candidateDTO.setRoleName(candidate.getRole().getRoleName());
            candidateDTO.setStatus(candidate.getStatus().getStatusKey());
            candidateDTO.setAuthMethod(candidate.getAuthMethod().getMethodKey());
            candidateDTO.setInviteStatus(candidate.getInviteStatus().getStatusKey());
            candidateDTO.setIsInvited(candidate.getIsInvited());
            
            // Handle invitedBy field
            if (candidate.getInvitedBy() != null) {
                candidateDTO.setInvitedBy(candidate.getInvitedBy().getFullName());
            } else {
                candidateDTO.setInvitedBy(null);
            }
            
            candidateDTO.setCreatedAt(candidate.getCreatedAt());
            candidateDTO.setUpdatedAt(candidate.getUpdatedAt());
            
            return ResponseEntity.ok(candidateDTO);
        } catch (Exception e) {
            return ResponseEntity.status(404).body(Map.of(
                "error", "Candidate not found: " + e.getMessage()
            ));
        }
    }

    // Get candidate user information (for inter-service communication - no auth required)
    @GetMapping("/{candidateId}/user")
    public ResponseEntity<?> getCandidateUserInfo(@PathVariable Long candidateId) {
        try {
            User user = userRepo.findById(candidateId)
                .filter(u -> u.getDeletedAt() == null) // Only active users
                .orElseThrow(() -> new RuntimeException("Candidate not found"));
                
            return ResponseEntity.ok(Map.of(
                "userId", user.getUserId(),
                "email", user.getEmail(),
                "fullName", user.getFullName(),
                "role", user.getRole().getRoleName()
            ));
        } catch (Exception e) {
            return ResponseEntity.status(404).body(Map.of(
                "candidateId", candidateId,
                "message", "Candidate not found: " + e.getMessage()
            ));
        }
    }

    // NEW: Get candidate by email (for assignment service to get candidate ID after creation)
    @GetMapping("/by-email/{email}")
    public ResponseEntity<?> getCandidateByEmail(@PathVariable String email) {
        try {
            User user = userRepo.findByEmail(email)
                .filter(u -> u.getDeletedAt() == null) // Only active users
                .filter(u -> "CANDIDATE".equals(u.getRole().getRoleName())) // Only candidates
                .orElseThrow(() -> new RuntimeException("Candidate not found"));
                
            return ResponseEntity.ok(Map.of(
                "userId", user.getUserId(),
                "email", user.getEmail(),
                "fullName", user.getFullName(),
                "role", user.getRole().getRoleName()
            ));
        } catch (Exception e) {
            return ResponseEntity.status(404).body(Map.of(
                "email", email,
                "message", "Candidate not found: " + e.getMessage()
            ));
        }
    }

    /**
     * Delete a candidate (soft delete) - SUPERADMIN only
     * DELETE /candidates/{candidateId}
     */
    @DeleteMapping("/{candidateId}")
    public ResponseEntity<?> deleteCandidate(@PathVariable Long candidateId,
                                           @RequestHeader("Authorization") String token) {
        try {
            String superAdminEmail = authService.validateAndGetSuperAdmin(token);
            authService.softDeleteCandidate(candidateId, superAdminEmail);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Candidate soft-deleted successfully",
                "candidateId", candidateId
            ));
        } catch (ResponseStatusException e) {
            return ResponseEntity.status(e.getStatusCode())
                .body(Map.of("error", e.getReason()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to delete candidate: " + e.getMessage()));
        }
    }

    /**
     * Restore a deleted candidate - SUPERADMIN only
     * PUT /candidates/{candidateId}/restore
     */
    @PutMapping("/{candidateId}/restore")
    public ResponseEntity<?> restoreCandidate(@PathVariable Long candidateId,
                                            @RequestHeader("Authorization") String token) {
        try {
            String superAdminEmail = authService.validateAndGetSuperAdmin(token);
            authService.restoreCandidate(candidateId, superAdminEmail);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Candidate restored successfully",
                "candidateId", candidateId
            ));
        } catch (ResponseStatusException e) {
            return ResponseEntity.status(e.getStatusCode())
                .body(Map.of("error", e.getReason()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to restore candidate: " + e.getMessage()));
        }
    }

    /**
     * Batch delete multiple candidates - SUPERADMIN only
     * DELETE /candidates/batch-delete
     */
    @DeleteMapping("/batch-delete")
    public ResponseEntity<?> batchDeleteCandidates(
            @RequestBody BatchDeleteRequest request,
            @RequestHeader("Authorization") String token) {
        try {
            String superAdminEmail = authService.validateAndGetSuperAdmin(token);
            
            if (request.getCandidateIds() == null || request.getCandidateIds().isEmpty()) {
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "Candidate IDs list cannot be empty"));
            }
            
            int successCount = 0;
            int failureCount = 0;
            List<Map<String, Object>> errors = new ArrayList<>();
            
            for (Long candidateId : request.getCandidateIds()) {
                try {
                    authService.softDeleteCandidate(candidateId, superAdminEmail);
                    successCount++;
                } catch (Exception e) {
                    failureCount++;
                    errors.add(Map.of(
                        "candidateId", candidateId,
                        "error", e.getMessage()
                    ));
                }
            }
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", failureCount == 0);
            response.put("message", String.format("Deleted %d candidate(s), %d failed", successCount, failureCount));
            response.put("successCount", successCount);
            response.put("failureCount", failureCount);
            if (!errors.isEmpty()) {
                response.put("errors", errors);
            }
            
            return ResponseEntity.ok(response);
        } catch (ResponseStatusException e) {
            return ResponseEntity.status(e.getStatusCode())
                .body(Map.of("error", e.getReason()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to delete candidates: " + e.getMessage()));
        }
    }

    // Request record class for batch candidate creation
    public static class BatchCandidateCreateRequest {
        private CandidateRequest[] candidates;

        // Getters and setters
        public CandidateRequest[] getCandidates() {
            return candidates;
        }

        public void setCandidates(CandidateRequest[] candidates) {
            this.candidates = candidates;
        }
    }
    
    // Individual candidate request class
    public static class CandidateRequest {
        private String email;
        private String name;
        private String role;

        // Getters and setters
        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getRole() {
            return role;
        }

        public void setRole(String role) {
            this.role = role;
        }
    }

    // Batch delete request class
    public static class BatchDeleteRequest {
        private List<Long> candidateIds;

        public List<Long> getCandidateIds() {
            return candidateIds;
        }

        public void setCandidateIds(List<Long> candidateIds) {
            this.candidateIds = candidateIds;
        }
    }
}