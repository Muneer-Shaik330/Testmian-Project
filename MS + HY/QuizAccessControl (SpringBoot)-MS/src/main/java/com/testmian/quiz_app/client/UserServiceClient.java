package com.testmian.quiz_app.client;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

/**
 * User Service Client Interface
 * This provides methods that can be called by other microservices
 * For now, this is an interface - actual implementation will be added later
 */
public interface UserServiceClient {

    /**
     * Validate if a user exists and is active
     */
    @GetMapping("/api/users/validate")
    ResponseEntity<Boolean> validateUser(@RequestParam Long userId);

    /**
     * Get basic user information by ID
     */
    @GetMapping("/api/users/{userId}/basic")
    ResponseEntity<UserBasicInfo> getUserBasicInfo(@PathVariable Long userId);

    /**
     * Get user email by ID
     */
    @GetMapping("/api/users/{userId}/email")
    ResponseEntity<String> getUserEmail(@PathVariable Long userId);

    /**
     * Check if user is active
     */
    @GetMapping("/api/users/{userId}/active")
    ResponseEntity<Boolean> isUserActive(@PathVariable Long userId);

    /**
     * Get user role
     */
    @GetMapping("/api/users/{userId}/role")
    ResponseEntity<String> getUserRole(@PathVariable Long userId);

    /**
     * Validate multiple users at once
     */
    @GetMapping("/api/users/validate-batch")
    ResponseEntity<Boolean> validateUsers(@RequestParam("userIds") String userIds);
}