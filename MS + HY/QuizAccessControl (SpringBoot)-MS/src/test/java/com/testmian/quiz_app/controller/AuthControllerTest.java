package com.testmian.quiz_app.controller;

import com.testmian.quiz_app.dto.LoginRequestDTO;
import com.testmian.quiz_app.service.AuthService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.http.ResponseEntity;

import java.util.HashMap;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.*;

class AuthControllerTest {

    @Mock
    private AuthService authService;

    @InjectMocks
    private AuthController authController;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void testLogin_Success() {
        // Arrange
        LoginRequestDTO request = new LoginRequestDTO();
        request.setEmail("user@example.com");
        request.setPassword("password123");
        request.setDeviceInfo("Chrome");
        request.setIpAddress("127.0.0.1");

        String mockedToken = "mocked-jwt-token";

        when(authService.login(
                request.getEmail(),
                request.getPassword(),
                request.getDeviceInfo(),
                request.getIpAddress()
        )).thenReturn(mockedToken);

        // Act
        ResponseEntity<?> response = authController.login(request);

        // Assert
        assertEquals(200, response.getStatusCodeValue());
        Map<String, String> expected = Map.of("token", mockedToken);
        assertEquals(expected, response.getBody());

        verify(authService, times(1))
                .login(request.getEmail(), request.getPassword(), request.getDeviceInfo(), request.getIpAddress());
    }

  
    @Test
    void testRequestPasswordReset_Success() {
        // Arrange
        Map<String, String> requestBody = new HashMap<>();
        requestBody.put("email", "admin@example.com");

        Map<String, Object> mockResponse = new HashMap<>();
        mockResponse.put("success", true);
        mockResponse.put("message", "Password reset request submitted successfully");
        mockResponse.put("requestId", 123L);
        mockResponse.put("status", "PENDING_APPROVAL");
        mockResponse.put("email", "admin@example.com");

        when(authService.createPasswordResetRequest("admin@example.com")).thenReturn(mockResponse);

        // Act
        ResponseEntity<?> response = authController.requestPasswordReset(requestBody);

        // Assert
        assertEquals(200, response.getStatusCodeValue());
        assertEquals(mockResponse, response.getBody());

        verify(authService, times(1)).createPasswordResetRequest("admin@example.com");
    }

    @Test
    void testRequestPasswordReset_MissingEmail() {
        // Arrange
        Map<String, String> requestBody = new HashMap<>();
        requestBody.put("email", "");

        // Act
        ResponseEntity<?> response = authController.requestPasswordReset(requestBody);

        // Assert
        assertEquals(400, response.getStatusCodeValue());
        assertTrue(response.getBody() instanceof Map);
        Map<String, String> body = (Map<String, String>) response.getBody();
        assertEquals("Email is required", body.get("error"));

        verify(authService, never()).createPasswordResetRequest(anyString());
    }

    @Test
    void testValidateMagicLinkQuery_Success() {
        // Arrange
        String token = "valid-magic-link-token";
        Map<String, Object> mockResponse = new HashMap<>();
        mockResponse.put("valid", true);
        mockResponse.put("email", "admin@example.com");
        mockResponse.put("fullName", "Admin User");
        mockResponse.put("role", "ADMIN");
        mockResponse.put("purpose", "RESET_PASSWORD");

        when(authService.validateMagicLinkPublic(token)).thenReturn(mockResponse);

        // Act
        ResponseEntity<?> response = authController.validateMagicLinkQuery(token);

        // Assert
        assertEquals(200, response.getStatusCodeValue());
        assertEquals(mockResponse, response.getBody());

        verify(authService, times(1)).validateMagicLinkPublic(token);
    }

    @Test
    void testValidateMagicLinkQuery_MissingToken() {
        // Act
        ResponseEntity<?> response = authController.validateMagicLinkQuery(null);

        // Assert
        assertEquals(200, response.getStatusCodeValue());
        assertTrue(response.getBody() instanceof Map);
        Map<String, Object> body = (Map<String, Object>) response.getBody();
        assertEquals("INVALID_OR_EXPIRED", body.get("status"));
        assertEquals("Token parameter is required", body.get("error"));
        assertEquals(false, body.get("valid"));

        verify(authService, never()).validateMagicLinkPublic(anyString());
    }

    @Test
    void testValidateMagicLinkQuery_EmptyToken() {
        // Act
        ResponseEntity<?> response = authController.validateMagicLinkQuery("   ");

        // Assert
        assertEquals(200, response.getStatusCodeValue());
        assertTrue(response.getBody() instanceof Map);
        Map<String, Object> body = (Map<String, Object>) response.getBody();
        assertEquals("INVALID_OR_EXPIRED", body.get("status"));
        assertEquals("Token parameter is required", body.get("error"));
        assertEquals(false, body.get("valid"));

        verify(authService, never()).validateMagicLinkPublic(anyString());
    }

    @Test
    void testValidateMagicLinkQuery_InvalidToken() {
        // Arrange
        String token = "invalid-token";
        
        org.springframework.web.server.ResponseStatusException exception = 
            new org.springframework.web.server.ResponseStatusException(
                org.springframework.http.HttpStatus.NOT_FOUND, 
                "Invalid or expired magic link"
            );

        when(authService.validateMagicLinkPublic(token)).thenThrow(exception);

        // Act
        ResponseEntity<?> response = authController.validateMagicLinkQuery(token);

        // Assert
        assertEquals(200, response.getStatusCodeValue());
        assertTrue(response.getBody() instanceof Map);
        Map<String, Object> body = (Map<String, Object>) response.getBody();
        assertEquals("INVALID_OR_EXPIRED", body.get("status"));
        assertEquals(false, body.get("valid"));

        verify(authService, times(1)).validateMagicLinkPublic(token);
    }

    @Test
    void testActivateAdminAccount_Success() {
        // Arrange
        Map<String, String> requestBody = new HashMap<>();
        requestBody.put("token", "activation-token-123");
        requestBody.put("password", "newPassword123");

        Map<String, Object> mockResponse = new HashMap<>();
        mockResponse.put("success", true);
        mockResponse.put("message", "Account activated successfully");
        mockResponse.put("email", "admin@example.com");
        mockResponse.put("role", "ADMIN");
        mockResponse.put("token", "jwt-token-123");

        when(authService.activateAdminAccount("activation-token-123", "newPassword123"))
                .thenReturn(mockResponse);

        // Act
        ResponseEntity<?> response = authController.activateAdminAccount(requestBody);

        // Assert
        assertEquals(200, response.getStatusCodeValue());
        assertEquals(mockResponse, response.getBody());

        verify(authService, times(1)).activateAdminAccount("activation-token-123", "newPassword123");
    }

    @Test
    void testActivateAdminAccount_MissingToken() {
        // Arrange
        Map<String, String> requestBody = new HashMap<>();
        requestBody.put("password", "newPassword123");

        // Act
        ResponseEntity<?> response = authController.activateAdminAccount(requestBody);

        // Assert
        assertEquals(400, response.getStatusCodeValue());
        assertTrue(response.getBody() instanceof Map);
        Map<String, String> body = (Map<String, String>) response.getBody();
        assertEquals("Magic token is required", body.get("error"));

        verify(authService, never()).activateAdminAccount(anyString(), anyString());
    }

    @Test
    void testActivateAdminAccount_MissingPassword() {
        // Arrange
        Map<String, String> requestBody = new HashMap<>();
        requestBody.put("token", "activation-token-123");

        // Act
        ResponseEntity<?> response = authController.activateAdminAccount(requestBody);

        // Assert
        assertEquals(400, response.getStatusCodeValue());
        assertTrue(response.getBody() instanceof Map);
        Map<String, String> body = (Map<String, String>) response.getBody();
        assertEquals("Password is required", body.get("error"));

        verify(authService, never()).activateAdminAccount(anyString(), anyString());
    }

    @Test
    void testResetPasswordWithMagicLink_Success() {
        // Arrange
        Map<String, String> requestBody = new HashMap<>();
        requestBody.put("token", "reset-token-123");
        requestBody.put("newPassword", "newPassword123");

        Map<String, Object> mockResponse = new HashMap<>();
        mockResponse.put("success", true);
        mockResponse.put("message", "Password reset successfully");

        when(authService.resetAdminPasswordPublic("reset-token-123", "newPassword123"))
                .thenReturn(mockResponse);

        // Act
        ResponseEntity<?> response = authController.resetPasswordWithMagicLink(requestBody);

        // Assert
        assertEquals(200, response.getStatusCodeValue());
        assertEquals(mockResponse, response.getBody());

        verify(authService, times(1)).resetAdminPasswordPublic("reset-token-123", "newPassword123");
    }

    @Test
    void testResetPasswordWithMagicLink_MissingToken() {
        // Arrange
        Map<String, String> requestBody = new HashMap<>();
        requestBody.put("newPassword", "newPassword123");

        // Act
        ResponseEntity<?> response = authController.resetPasswordWithMagicLink(requestBody);

        // Assert
        assertEquals(400, response.getStatusCodeValue());
        assertTrue(response.getBody() instanceof Map);
        Map<String, String> body = (Map<String, String>) response.getBody();
        assertEquals("Magic token is required", body.get("error"));

        verify(authService, never()).resetAdminPasswordPublic(anyString(), anyString());
    }

    @Test
    void testResetPasswordWithMagicLink_MissingPassword() {
        // Arrange
        Map<String, String> requestBody = new HashMap<>();
        requestBody.put("token", "reset-token-123");

        // Act
        ResponseEntity<?> response = authController.resetPasswordWithMagicLink(requestBody);

        // Assert
        assertEquals(400, response.getStatusCodeValue());
        assertTrue(response.getBody() instanceof Map);
        Map<String, String> body = (Map<String, String>) response.getBody();
        assertEquals("New password is required", body.get("error"));

        verify(authService, never()).resetAdminPasswordPublic(anyString(), anyString());
    }
}
