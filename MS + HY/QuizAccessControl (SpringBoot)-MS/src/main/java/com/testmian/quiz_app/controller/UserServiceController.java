package com.testmian.quiz_app.controller;

import com.testmian.quiz_app.dto.UserBasicInfoDTO;
import com.testmian.quiz_app.entity.User;
import com.testmian.quiz_app.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

/**
 * Controller to provide endpoints for other microservices
 * This enables inter-service communication
 */
@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
public class UserServiceController {

    @Autowired
    private UserRepository userRepository;

    /**
     * Validate if a user exists and is active
     */
    @GetMapping("/validate")
    public ResponseEntity<Boolean> validateUser(@RequestParam Long userId) {
        try {
            Optional<User> user = userRepository.findById(userId);
            boolean isValid = user.isPresent() && user.get().isActive();
            return ResponseEntity.ok(isValid);
        } catch (Exception e) {
            return ResponseEntity.ok(false);
        }
    }

    /**
     * Get basic user information by ID
     */
    @GetMapping("/{userId}/basic")
    public ResponseEntity<UserBasicInfoDTO> getUserBasicInfo(@PathVariable Long userId) {
        try {
            Optional<User> user = userRepository.findById(userId);
            if (user.isPresent() && user.get().isActive()) {
                UserBasicInfoDTO dto = new UserBasicInfoDTO(
                    user.get().getUserId(),
                    user.get().getFullName(),
                    user.get().getEmail(),
                    user.get().getRole() != null ? user.get().getRole().getRoleName() : null,
                    user.get().isActive()
                );
                return ResponseEntity.ok(dto);
            }
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Get user email by ID
     */
    @GetMapping("/{userId}/email")
    public ResponseEntity<String> getUserEmail(@PathVariable Long userId) {
        try {
            Optional<User> user = userRepository.findById(userId);
            if (user.isPresent() && user.get().isActive()) {
                return ResponseEntity.ok(user.get().getEmail());
            }
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Check if user is active
     */
    @GetMapping("/{userId}/active")
    public ResponseEntity<Boolean> isUserActive(@PathVariable Long userId) {
        try {
            Optional<User> user = userRepository.findById(userId);
            boolean isActive = user.isPresent() && user.get().isActive();
            return ResponseEntity.ok(isActive);
        } catch (Exception e) {
            return ResponseEntity.ok(false);
        }
    }

    /**
     * Get user role
     */
    @GetMapping("/{userId}/role")
    public ResponseEntity<String> getUserRole(@PathVariable Long userId) {
        try {
            Optional<User> user = userRepository.findById(userId);
            if (user.isPresent() && user.get().isActive()) {
                String roleName = user.get().getRole() != null ?
                    user.get().getRole().getRoleName() : null;
                return ResponseEntity.ok(roleName);
            }
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Validate multiple users at once
     */
    @GetMapping("/validate-batch")
    public ResponseEntity<Boolean> validateUsers(@RequestParam("userIds") String userIds) {
        try {
            String[] userIdArray = userIds.split(",");
            for (String userIdStr : userIdArray) {
                try {
                    Long userId = Long.parseLong(userIdStr.trim());
                    Optional<User> user = userRepository.findById(userId);
                    if (user.isEmpty() || !user.get().isActive()) {
                        return ResponseEntity.ok(false);
                    }
                } catch (NumberFormatException e) {
                    return ResponseEntity.ok(false);
                }
            }
            return ResponseEntity.ok(true);
        } catch (Exception e) {
            return ResponseEntity.ok(false);
        }
    }

    // Note: /api/users/count is used internally by ServiceCommunicationService for analytics, keeping it
    @GetMapping("/count")
    public ResponseEntity<java.util.Map<String, Object>> getUsersCount(@RequestParam(required = false) String role) {
        try {
            long count;
            if (role != null && !role.isEmpty()) {
                // Count users by specific role
                count = userRepository.findAll().stream()
                    .filter(user -> user.getRole() != null &&
                           role.equalsIgnoreCase(user.getRole().getRoleName()) &&
                           user.isActive())
                    .count();
            } else {
                // Count all active users
                count = userRepository.findAll().stream()
                    .filter(User::isActive)
                    .count();
            }
            
            java.util.Map<String, Object> response = new java.util.HashMap<>();
            response.put("count", count);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            java.util.Map<String, Object> errorResponse = new java.util.HashMap<>();
            errorResponse.put("count", 0);
            errorResponse.put("error", e.getMessage());
            
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }
}