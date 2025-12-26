package com.testmian.quiz_app.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.testmian.quiz_app.dto.LoginRequestDTO;
import com.testmian.quiz_app.dto.SessionDetailsDTO;
import com.testmian.quiz_app.dto.UserDetailsDTO;
import com.testmian.quiz_app.repository.UserRepository;
import com.testmian.quiz_app.service.AuthService;

import com.testmian.quiz_app.entity.User;

@CrossOrigin
@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private AuthService authService;
    
    @Autowired
    private UserRepository userRepository;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequestDTO loginRequest) {
        String token = authService.login(
            loginRequest.getEmail(),
            loginRequest.getPassword(),
            loginRequest.getDeviceInfo(),
            loginRequest.getIpAddress()
        );
        return ResponseEntity.ok(Map.of("token", token));
    }

    @GetMapping("/session")
    public ResponseEntity<SessionDetailsDTO> getSessionDetails(@RequestHeader("Authorization") String token) {
        SessionDetailsDTO sessionDetails = authService.getSessionDetails(token);
        return ResponseEntity.ok(sessionDetails);
    }
    
    @PostMapping("/magic-link/activate")
    public ResponseEntity<?> activateAdminAccount(@RequestBody Map<String, String> body) {
        String token = body.get("token");
        String password = body.get("password");
        
        if (token == null || token.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Magic token is required"));
        }
        
        if (password == null || password.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Password is required"));
        }

        Map<String, Object> response = authService.activateAdminAccount(token, password);
        return ResponseEntity.ok(response);
    }
    
    // admin send the request to super-admin for password.
   
    @PostMapping("/request-password-reset")
    public ResponseEntity<?> requestPasswordReset(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        if (email == null || email.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email is required"));
        }
        
        Map<String, Object> response = authService.createPasswordResetRequest(email);
        return ResponseEntity.ok(response);
    }

    
    /**
     * Public endpoint to validate magic link token
     * GET /auth/magic-link/validate/{token}
     */
    @GetMapping("/magic-link/validate/{token}")
    public ResponseEntity<?> validateMagicLink(@PathVariable String token) {
        Map<String, Object> response = authService.validateMagicLinkPublic(token);
        return ResponseEntity.ok(response);
    }

    
    // resert the password
    @PostMapping("/magic-link/reset-password")
    public ResponseEntity<?> resetPasswordWithMagicLink(@RequestBody Map<String, String> body) {
        String token = body.get("token");
        String newPassword = body.get("newPassword");
        
        if (token == null || token.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Magic token is required"));
        }
        
        if (newPassword == null || newPassword.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "New password is required"));
        }

        Map<String, Object> response = authService.resetAdminPasswordPublic(token, newPassword);
        return ResponseEntity.ok(response);
    }

    
    
  
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    @PostMapping("/update-name")
    public ResponseEntity<?> updateCandidateName(@RequestBody UpdateNameRequest request) {
        if (request.getCandidateId() == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Candidate ID is required"));
        }
        
        if (request.getFullName() == null || request.getFullName().trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Full name is required"));
        }
        
        try {
            User updatedUser = authService.updateCandidateName(
                request.getCandidateId(), 
                request.getFullName().trim()
            );
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Name updated successfully",
                "candidateId", updatedUser.getUserId(),
                "fullName", updatedUser.getFullName()
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "error", "Failed to update name: " + e.getMessage()
            ));
        }
    }

    public static class UpdateNameRequest {
        private Long candidateId;
        private String fullName;
        
        public Long getCandidateId() { return candidateId; }
        public void setCandidateId(Long candidateId) { this.candidateId = candidateId; }
        
        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
    }

   
    @GetMapping("/user/{userId}")
    public ResponseEntity<UserDetailsDTO> getUserDetails(@PathVariable Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with ID: " + userId));
        
        
        UserDetailsDTO userDetails = new UserDetailsDTO();
        userDetails.setUserId(user.getUserId());
        userDetails.setFullName(user.getFullName());
        userDetails.setEmail(user.getEmail());
        userDetails.setRoleName(user.getRole().getRoleName());
        userDetails.setCreatedAt(user.getCreatedAt());
        userDetails.setUpdatedAt(user.getUpdatedAt());
        
        return ResponseEntity.ok(userDetails);
    }

    @GetMapping("/validate-magic-link")
    public ResponseEntity<?> validateMagicLinkQuery(@RequestParam(required = false) String token) {
        if (token == null || token.trim().isEmpty()) {
            return ResponseEntity.ok(Map.of(
                "status", "INVALID_OR_EXPIRED",
                "error", "Token parameter is required",
                "valid", false
            ));
        }
        try {
            Map<String, Object> response = authService.validateMagicLinkPublic(token);
            if ("QUIZ_ASSIGNMENT".equals(response.get("purpose"))) {
                if (!response.containsKey("status")) {
                    response.put("status", "VALID");
                }
            }
            return ResponseEntity.ok(response);
        } catch (ResponseStatusException e) {
            return ResponseEntity.ok(Map.of(
                "status", "INVALID_OR_EXPIRED",
                "error", e.getReason() != null ? e.getReason() : "Invalid or expired magic link",
                "valid", false
            ));
        } catch (Exception e) {
            return ResponseEntity.ok(Map.of(
                "status", "INVALID_OR_EXPIRED",
                "error", "An error occurred while validating the magic link: " + e.getMessage(),
                "valid", false
            ));
        }
    }

   
}
