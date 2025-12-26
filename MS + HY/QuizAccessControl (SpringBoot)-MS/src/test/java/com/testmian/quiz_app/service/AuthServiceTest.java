package com.testmian.quiz_app.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.testmian.quiz_app.config.JwtUtil;
import com.testmian.quiz_app.entity.*;
import com.testmian.quiz_app.exception.DuplicateUserException;
import com.testmian.quiz_app.repository.*;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.http.HttpStatus;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class AuthServiceTest {

    @Mock
    private UserRepository userRepo;
    
    @Mock
    private RoleRepository roleRepo;
    
    @Mock
    private PasswordEncoder passwordEncoder;
    
    @Mock
    private SessionRepository sessionRepo;
    
    @Mock
    private MagicLinkRepository magicLinkRepo;
    
    @Mock
    private InviteStatusRepository inviteStatusRepo;
    
    @Mock
    private AuthMethodRepository authMethodRepo;
    
    @Mock
    private UserStatusRepository userStatusRepo;
    
    @Mock
    private MagicLinkPurposeRepository magicLinkPurposeRepo;
    
    @Mock
    private DeliveryStatusRepository deliveryStatusRepo;
    
    @Mock
    private KafkaTemplate<String, String> kafkaTemplate;
    
    @Mock
    private JwtUtil jwtUtil;
    
    @Mock
    private KafkaProducerService kafkaProducer;
    
    @Mock
    private com.fasterxml.jackson.databind.ObjectMapper objectMapper;

    @InjectMocks
    private AuthService authService;

    private User testUser;
    private Role adminRole;
    private Role superAdminRole;
    private UserStatus activeStatus;
    private UserStatus inactiveStatus;
    private InviteStatus pendingStatus;
    private InviteStatus activatedStatus;
    private AuthMethod magicLinkMethod;
    private AuthMethod passwordMethod;
    private MagicLinkPurpose invitePurpose;
    private MagicLinkPurpose resetPasswordPurpose;
    private DeliveryStatus sentStatus;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        
        // Setup test entities
        adminRole = new Role();
        adminRole.setRoleName("ADMIN");
        
        superAdminRole = new Role();
        superAdminRole.setRoleName("SUPERADMIN");
        
        activeStatus = new UserStatus();
        activeStatus.setStatusKey("ACTIVE");
        
        inactiveStatus = new UserStatus();
        inactiveStatus.setStatusKey("INACTIVE");
        
        pendingStatus = new InviteStatus();
        pendingStatus.setStatusKey("PENDING");
        
        activatedStatus = new InviteStatus();
        activatedStatus.setStatusKey("ACTIVATED");
        
        magicLinkMethod = new AuthMethod();
        magicLinkMethod.setMethodKey("MAGIC_LINK");
        
        passwordMethod = new AuthMethod();
        passwordMethod.setMethodKey("PASSWORD");
        
        invitePurpose = new MagicLinkPurpose();
        invitePurpose.setPurposeKey("INVITE");
        
        resetPasswordPurpose = new MagicLinkPurpose();
        resetPasswordPurpose.setPurposeKey("RESET_PASSWORD");
        
        sentStatus = new DeliveryStatus();
        sentStatus.setStatusKey("SENT");
        
        testUser = new User();
        testUser.setUserId(1L);
        testUser.setEmail("admin@example.com");
        testUser.setFullName("Admin User");
        testUser.setRole(adminRole);
        testUser.setStatus(activeStatus);
        testUser.setPasswordHash("$2a$10$encodedPasswordHash");
    }

    @Test
    void testLogin_Success() {
        // Arrange
        String email = "admin@example.com";
        String password = "password123";
        String deviceInfo = "Chrome";
        String ipAddress = "127.0.0.1";
        String expectedToken = "jwt-token-123";

        when(userRepo.findActiveByEmail(email)).thenReturn(Optional.of(testUser));
        when(passwordEncoder.matches(password, testUser.getPasswordHash())).thenReturn(true);
        when(jwtUtil.generateToken(testUser)).thenReturn(expectedToken);
        when(sessionRepo.save(any(Session.class))).thenReturn(new Session());

        // Act
        String token = authService.login(email, password, deviceInfo, ipAddress);

        // Assert
        assertEquals(expectedToken, token);
        verify(userRepo, times(1)).findActiveByEmail(email);
        verify(passwordEncoder, times(1)).matches(password, testUser.getPasswordHash());
        verify(jwtUtil, times(1)).generateToken(testUser);
        verify(sessionRepo, times(1)).save(any(Session.class));
    }

    @Test
    void testLogin_UserNotFound() {
        // Arrange
        String email = "nonexistent@example.com";
        when(userRepo.findActiveByEmail(email)).thenReturn(Optional.empty());

        // Act & Assert
        ResponseStatusException exception = assertThrows(ResponseStatusException.class, 
            () -> authService.login(email, "password", "Chrome", "127.0.0.1"));
        
        assertEquals(HttpStatus.NOT_FOUND, exception.getStatusCode());
        assertEquals("User not found", exception.getReason());
        verify(userRepo, times(1)).findActiveByEmail(email);
        verify(passwordEncoder, never()).matches(anyString(), anyString());
    }

    @Test
    void testLogin_InvalidCredentials() {
        // Arrange
        String email = "admin@example.com";
        String password = "wrongPassword";

        when(userRepo.findActiveByEmail(email)).thenReturn(Optional.of(testUser));
        when(passwordEncoder.matches(password, testUser.getPasswordHash())).thenReturn(false);

        // Act & Assert
        ResponseStatusException exception = assertThrows(ResponseStatusException.class, 
            () -> authService.login(email, password, "Chrome", "127.0.0.1"));
        
        assertEquals(HttpStatus.UNAUTHORIZED, exception.getStatusCode());
        assertEquals("Invalid credentials", exception.getReason());
        verify(userRepo, times(1)).findActiveByEmail(email);
        verify(passwordEncoder, times(1)).matches(password, testUser.getPasswordHash());
        verify(jwtUtil, never()).generateToken(any());
    }

    @Test
    void testLogin_PasswordlessUser() {
        // Arrange
        String email = "admin@example.com";
        testUser.setPasswordHash(null);

        when(userRepo.findActiveByEmail(email)).thenReturn(Optional.of(testUser));

        // Act & Assert
        ResponseStatusException exception = assertThrows(ResponseStatusException.class, 
            () -> authService.login(email, "password", "Chrome", "127.0.0.1"));
        
        assertEquals(HttpStatus.UNAUTHORIZED, exception.getStatusCode());
        assertTrue(exception.getReason().contains("magic link authentication"));
        verify(userRepo, times(1)).findActiveByEmail(email);
        verify(passwordEncoder, never()).matches(anyString(), anyString());
    }

    @Test
    void testValidateAndGetSuperAdmin_Success() {
        // Arrange
        String token = "Bearer jwt-token";
        String email = "superadmin@example.com";
        User superAdmin = new User();
        superAdmin.setEmail(email);
        superAdmin.setRole(superAdminRole);

        doNothing().when(jwtUtil).validateToken(token);
        when(jwtUtil.extractEmail("jwt-token")).thenReturn(email);
        when(userRepo.findActiveByEmail(email)).thenReturn(Optional.of(superAdmin));

        // Act
        String result = authService.validateAndGetSuperAdmin(token);

        // Assert
        assertEquals(email, result);
        verify(jwtUtil, times(1)).validateToken(token);
        verify(jwtUtil, times(1)).extractEmail("jwt-token");
    }

    @Test
    void testCheckSuperAdminAccess_Success() {
        // Arrange
        String email = "superadmin@example.com";
        User superAdmin = new User();
        superAdmin.setEmail(email);
        superAdmin.setRole(superAdminRole);

        when(userRepo.findActiveByEmail(email)).thenReturn(Optional.of(superAdmin));

        // Act & Assert - Should not throw exception
        assertDoesNotThrow(() -> authService.checkSuperAdminAccess(email));
        verify(userRepo, times(1)).findActiveByEmail(email);
    }

    @Test
    void testCheckSuperAdminAccess_NonSuperAdmin() {
        // Arrange
        String email = "admin@example.com";
        User admin = new User();
        admin.setEmail(email);
        admin.setRole(adminRole);

        when(userRepo.findActiveByEmail(email)).thenReturn(Optional.of(admin));

        // Act & Assert
        ResponseStatusException exception = assertThrows(ResponseStatusException.class, 
            () -> authService.checkSuperAdminAccess(email));
        
        assertEquals(HttpStatus.FORBIDDEN, exception.getStatusCode());
        assertTrue(exception.getReason().contains("SUPERADMIN only"));
        verify(userRepo, times(1)).findActiveByEmail(email);
    }

    @Test
    void testInviteAdmin_Success() throws JsonProcessingException {
        // Arrange
        String email = "newadmin@example.com";
        String fullName = "New Admin";
        String createdByEmail = "superadmin@example.com";
        User creator = new User();
        creator.setUserId(2L);
        creator.setEmail(createdByEmail);
        creator.setRole(superAdminRole);

        when(roleRepo.findByRoleName("ADMIN")).thenReturn(Optional.of(adminRole));
        when(userRepo.findByEmail(email)).thenReturn(Optional.empty());
        when(userRepo.findActiveByEmail(createdByEmail)).thenReturn(Optional.of(creator));
        when(inviteStatusRepo.findByStatusKey("PENDING")).thenReturn(Optional.of(pendingStatus));
        when(userStatusRepo.findByStatusKey("ACTIVE")).thenReturn(Optional.of(activeStatus));
        when(authMethodRepo.findByMethodKey("MAGIC_LINK")).thenReturn(Optional.of(magicLinkMethod));
        when(magicLinkPurposeRepo.findByPurposeKey("INVITE")).thenReturn(Optional.of(invitePurpose));
        when(deliveryStatusRepo.findByStatusKey("SENT")).thenReturn(Optional.of(sentStatus));
        when(userRepo.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(magicLinkRepo.save(any(MagicLink.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // Act
        String magicToken = authService.inviteAdmin(email, fullName, createdByEmail);

        // Assert
        assertNotNull(magicToken);
        verify(roleRepo, times(1)).findByRoleName("ADMIN");
        verify(userRepo, times(1)).findByEmail(email);
        verify(userRepo, times(1)).save(any(User.class)); // Save user once
        verify(magicLinkRepo, times(1)).save(any(MagicLink.class));
    }

    @Test
    void testInviteAdmin_DuplicateEmail() {
        // Arrange
        String email = "existing@example.com";
        when(roleRepo.findByRoleName("ADMIN")).thenReturn(Optional.of(adminRole));
        when(userRepo.findByEmail(email)).thenReturn(Optional.of(testUser));

        // Act & Assert
        assertThrows(DuplicateUserException.class, 
            () -> authService.inviteAdmin(email, "Admin", "superadmin@example.com"));
        
        verify(userRepo, times(1)).findByEmail(email);
        verify(userRepo, never()).save(any(User.class));
    }

    @Test
    void testGenerateAdminForgotPasswordLink_Success() {
        // Arrange
        String adminEmail = "admin@example.com";
        String senderEmail = "superadmin@example.com";
        String ipAddress = "127.0.0.1";

        when(userRepo.findActiveByEmail(adminEmail)).thenReturn(Optional.of(testUser));
        when(magicLinkPurposeRepo.findByPurposeKey("RESET_PASSWORD")).thenReturn(Optional.of(resetPasswordPurpose));
        when(deliveryStatusRepo.findByStatusKey("SENT")).thenReturn(Optional.of(sentStatus));
        when(magicLinkRepo.save(any(MagicLink.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // Act
        MagicLink magicLink = authService.generateAdminForgotPasswordLink(adminEmail, senderEmail, ipAddress);

        // Assert
        assertNotNull(magicLink);
        assertEquals(testUser, magicLink.getUser());
        assertEquals(resetPasswordPurpose, magicLink.getPurpose());
        assertFalse(magicLink.getUsed());
        verify(userRepo, times(1)).findActiveByEmail(adminEmail);
        verify(magicLinkRepo, times(1)).save(any(MagicLink.class));
    }

    @Test
    void testSoftDeleteAdmin_Success() {
        // Arrange
        Long adminId = 1L;
        String deletedByEmail = "superadmin@example.com";
        User deletedByUser = new User();
        deletedByUser.setUserId(2L);
        deletedByUser.setEmail(deletedByEmail);

        when(userRepo.findActiveById(adminId)).thenReturn(Optional.of(testUser));
        when(userRepo.findActiveByEmail(deletedByEmail)).thenReturn(Optional.of(deletedByUser));
        when(userStatusRepo.findByStatusKey("INACTIVE")).thenReturn(Optional.of(inactiveStatus));
        when(userRepo.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // Act
        authService.softDeleteAdmin(adminId, deletedByEmail);

        // Assert
        verify(userRepo, times(1)).findActiveById(adminId);
        verify(userRepo, times(1)).findActiveByEmail(deletedByEmail);
        verify(userStatusRepo, times(1)).findByStatusKey("INACTIVE");
        verify(userRepo, times(1)).save(any(User.class));
        assertNotNull(testUser.getDeletedAt());
        assertEquals(inactiveStatus, testUser.getStatus());
    }

    @Test
    void testRestoreAdmin_Success() {
        // Arrange
        Long adminId = 1L;
        String restoredByEmail = "superadmin@example.com";
        User restoredByUser = new User();
        restoredByUser.setUserId(2L);
        testUser.setDeletedAt(LocalDateTime.now());
        testUser.setStatus(inactiveStatus);

        when(userRepo.findById(adminId)).thenReturn(Optional.of(testUser));
        when(userRepo.findActiveByEmail(restoredByEmail)).thenReturn(Optional.of(restoredByUser));
        when(userStatusRepo.findByStatusKey("ACTIVE")).thenReturn(Optional.of(activeStatus));
        when(userRepo.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // Act
        authService.restoreAdmin(adminId, restoredByEmail);

        // Assert
        verify(userRepo, times(1)).findById(adminId);
        verify(userRepo, times(1)).findActiveByEmail(restoredByEmail);
        verify(userStatusRepo, times(1)).findByStatusKey("ACTIVE");
        verify(userRepo, times(1)).save(any(User.class));
        assertNull(testUser.getDeletedAt());
        assertEquals(activeStatus, testUser.getStatus());
    }

    @Test
    void testValidateMagicLinkPublic_Success() {
        // Arrange
        String token = "valid-token";
        MagicLink magicLink = new MagicLink();
        magicLink.setTokenHash(token);
        magicLink.setExpiresAt(LocalDateTime.now().plusHours(24));
        magicLink.setUsed(false);
        magicLink.setPurpose(resetPasswordPurpose);
        magicLink.setUser(testUser);

        when(magicLinkRepo.findByTokenHashAndUsedFalse(token)).thenReturn(Optional.of(magicLink));

        // Act
        Map<String, Object> response = authService.validateMagicLinkPublic(token);

        // Assert
        assertNotNull(response);
        assertEquals(true, response.get("valid"));
        assertEquals(testUser.getEmail(), response.get("email"));
        assertEquals(testUser.getFullName(), response.get("fullName"));
        assertEquals("ADMIN", response.get("role"));
        assertEquals("RESET_PASSWORD", response.get("purpose"));
        verify(magicLinkRepo, times(1)).findByTokenHashAndUsedFalse(token);
    }

    @Test
    void testValidateMagicLinkPublic_EmptyToken() {
        // Act & Assert
        ResponseStatusException exception = assertThrows(ResponseStatusException.class, 
            () -> authService.validateMagicLinkPublic(""));
        
        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatusCode());
        assertEquals("Token is required", exception.getReason());
        verify(magicLinkRepo, never()).findByTokenHashAndUsedFalse(anyString());
    }

    @Test
    void testValidateMagicLinkPublic_Expired() {
        // Arrange
        String token = "expired-token";
        MagicLink magicLink = new MagicLink();
        magicLink.setTokenHash(token);
        magicLink.setExpiresAt(LocalDateTime.now().minusHours(1));
        magicLink.setUsed(false);

        when(magicLinkRepo.findByTokenHashAndUsedFalse(token)).thenReturn(Optional.of(magicLink));

        // Act & Assert
        ResponseStatusException exception = assertThrows(ResponseStatusException.class, 
            () -> authService.validateMagicLinkPublic(token));
        
        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatusCode());
        assertTrue(exception.getReason().contains("expired"));
        verify(magicLinkRepo, times(1)).findByTokenHashAndUsedFalse(token);
    }

    @Test
    void testActivateAdminAccount_Success() {
        // Arrange
        String token = "activation-token";
        String password = "newPassword123";
        MagicLink magicLink = new MagicLink();
        magicLink.setTokenHash(token);
        magicLink.setExpiresAt(LocalDateTime.now().plusHours(24));
        magicLink.setUsed(false);
        magicLink.setPurpose(invitePurpose);
        magicLink.setUser(testUser);

        when(magicLinkRepo.findByTokenHashAndUsedFalse(token)).thenReturn(Optional.of(magicLink));
        when(passwordEncoder.encode(password)).thenReturn("$2a$10$encoded");
        when(inviteStatusRepo.findByStatusKey("ACTIVATED")).thenReturn(Optional.of(activatedStatus));
        when(userStatusRepo.findByStatusKey("ACTIVE")).thenReturn(Optional.of(activeStatus));
        when(authMethodRepo.findByMethodKey("PASSWORD")).thenReturn(Optional.of(passwordMethod));
        when(userRepo.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(magicLinkRepo.save(any(MagicLink.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(jwtUtil.generateToken(any(User.class))).thenReturn("jwt-token-123");

        // Act
        Map<String, Object> response = authService.activateAdminAccount(token, password);

        // Assert
        assertNotNull(response);
        assertEquals(true, response.get("success"));
        assertEquals("Account activated successfully", response.get("message"));
        assertNotNull(response.get("token"));
        verify(magicLinkRepo, times(1)).findByTokenHashAndUsedFalse(token);
        verify(userRepo, times(1)).save(any(User.class));
        verify(magicLinkRepo, times(1)).save(any(MagicLink.class));
        verify(jwtUtil, times(1)).generateToken(any(User.class));
    }

    @Test
    void testResetAdminPasswordPublic_Success() {
        // Arrange
        String token = "reset-token";
        String newPassword = "newPassword123";
        MagicLink magicLink = new MagicLink();
        magicLink.setTokenHash(token);
        magicLink.setExpiresAt(LocalDateTime.now().plusHours(24));
        magicLink.setUsed(false);
        magicLink.setPurpose(resetPasswordPurpose);
        magicLink.setUser(testUser);

        when(magicLinkRepo.findByTokenHashAndUsedFalse(token)).thenReturn(Optional.of(magicLink));
        when(passwordEncoder.encode(newPassword)).thenReturn("$2a$10$encoded");
        when(userRepo.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(magicLinkRepo.save(any(MagicLink.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // Act
        Map<String, Object> response = authService.resetAdminPasswordPublic(token, newPassword);

        // Assert
        assertNotNull(response);
        assertEquals(true, response.get("success"));
        assertEquals("Password reset successfully", response.get("message"));
        verify(magicLinkRepo, times(1)).findByTokenHashAndUsedFalse(token);
        verify(userRepo, times(1)).save(any(User.class));
        verify(magicLinkRepo, times(1)).save(any(MagicLink.class));
        assertTrue(magicLink.getUsed());
    }

    @Test
    void testCreatePasswordResetRequest_Success() {
        // Arrange
        String email = "admin@example.com";
        testUser.setEmail(email);
        testUser.setFullName("Admin User");
        MagicLinkPurpose requestPurpose = new MagicLinkPurpose();
        requestPurpose.setPurposeKey("PASSWORD_RESET_REQUEST");
        DeliveryStatus pendingDeliveryStatus = new DeliveryStatus();
        pendingDeliveryStatus.setStatusKey("PENDING");

        // Create a mock superadmin user for notifications
        User superAdminUser = new User();
        superAdminUser.setEmail("superadmin@example.com");
        superAdminUser.setFullName("Super Admin");
        superAdminUser.setRole(superAdminRole);
        superAdminUser.setStatus(activeStatus);
        List<User> superAdmins = Arrays.asList(superAdminUser);

        when(userRepo.findActiveByEmail(email)).thenReturn(Optional.of(testUser));
        when(magicLinkPurposeRepo.findByPurposeKey("PASSWORD_RESET_REQUEST"))
            .thenReturn(Optional.of(requestPurpose));
        when(deliveryStatusRepo.findByStatusKey("PENDING")).thenReturn(Optional.of(pendingDeliveryStatus));
        when(magicLinkRepo.save(any(MagicLink.class))).thenAnswer(invocation -> {
            MagicLink magicLink = invocation.getArgument(0);
            magicLink.setMagicLinkId(123L);
            magicLink.setCreatedAt(LocalDateTime.now());
            return magicLink;
        });
        
        // Mock the notification-related calls
        when(roleRepo.findByRoleName("SUPERADMIN")).thenReturn(Optional.of(superAdminRole));
        when(userStatusRepo.findByStatusKey("ACTIVE")).thenReturn(Optional.of(activeStatus));
        when(userRepo.findByRoleAndStatus(superAdminRole, activeStatus)).thenReturn(superAdmins);
        
        // Mock Kafka and ObjectMapper calls
        try {
            when(objectMapper.writeValueAsString(any())).thenReturn("{}");
        } catch (JsonProcessingException e) {
            // This should not happen in tests
        }
        // Mock KafkaTemplate.send() - it returns ListenableFuture but we don't need to use the return value
        // Using doAnswer to avoid issues with return type
        doAnswer(invocation -> null).when(kafkaTemplate).send(anyString(), anyString());

        // Act
        Map<String, Object> response = authService.createPasswordResetRequest(email);

        // Assert
        assertNotNull(response);
        assertEquals(true, response.get("success"));
        assertEquals("Password reset request submitted successfully", response.get("message"));
        assertEquals("PENDING_APPROVAL", response.get("status"));
        assertNotNull(response.get("requestId"));
        assertNotNull(response.get("email"));
        assertNotNull(response.get("fullName"));
        assertNotNull(response.get("createdAt"));
        verify(userRepo, times(1)).findActiveByEmail(email);
        verify(magicLinkRepo, times(1)).save(any(MagicLink.class));
    }

    @Test
    void testCreatePasswordResetRequest_NonAdmin() {
        // Arrange
        String email = "candidate@example.com";
        Role candidateRole = new Role();
        candidateRole.setRoleName("CANDIDATE");
        User candidate = new User();
        candidate.setEmail(email);
        candidate.setRole(candidateRole);

        when(userRepo.findActiveByEmail(email)).thenReturn(Optional.of(candidate));

        // Act & Assert
        ResponseStatusException exception = assertThrows(ResponseStatusException.class, 
            () -> authService.createPasswordResetRequest(email));
        
        assertEquals(HttpStatus.FORBIDDEN, exception.getStatusCode());
        assertTrue(exception.getReason().contains("Only ADMINs can request password reset"));
        verify(userRepo, times(1)).findActiveByEmail(email);
        verify(magicLinkRepo, never()).save(any(MagicLink.class));
    }

//    @Test
//    void testCreatePasswordResetRequest_EmptyEmail() {
//        // Act & Assert
//        ResponseStatusException exception = assertThrows(ResponseStatusException.class, 
//            () -> authService.createPasswordResetRequest(""));
//        
//        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatusCode());
//        assertEquals("Email is required", exception.getReason());
//        verify(userRepo, never()).findActiveByEmail(anyString());
//    }
}

