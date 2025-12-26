package com.testmian.quiz_app.service;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.testmian.quiz_app.config.JwtUtil;
import com.testmian.quiz_app.constants.Constant;
import com.testmian.quiz_app.dto.EmailEvent;
import com.testmian.quiz_app.dto.SessionDetailsDTO;
import com.testmian.quiz_app.dto.UserCreateRequestDTO;
import com.testmian.quiz_app.entity.AuthMethod;
import com.testmian.quiz_app.entity.DeliveryStatus;
import com.testmian.quiz_app.entity.InviteStatus;
import com.testmian.quiz_app.entity.MagicLink;
import com.testmian.quiz_app.entity.MagicLinkPurpose;
import com.testmian.quiz_app.entity.Role;
import com.testmian.quiz_app.entity.Session;
import com.testmian.quiz_app.entity.User;
import com.testmian.quiz_app.entity.UserStatus;
import com.testmian.quiz_app.exception.DuplicateUserException;
import com.testmian.quiz_app.exception.InvalidUserDataException;
import com.testmian.quiz_app.repository.AuthMethodRepository;
import com.testmian.quiz_app.repository.DeliveryStatusRepository;
import com.testmian.quiz_app.repository.InviteStatusRepository;
import com.testmian.quiz_app.repository.MagicLinkPurposeRepository;
import com.testmian.quiz_app.repository.MagicLinkRepository;
import com.testmian.quiz_app.repository.RoleRepository;
import com.testmian.quiz_app.repository.SessionRepository;
import com.testmian.quiz_app.repository.UserRepository;
import com.testmian.quiz_app.repository.UserStatusRepository;

import io.jsonwebtoken.Claims;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;

import org.springframework.http.HttpStatus;
import org.springframework.kafka.core.KafkaTemplate;

@Service
public class AuthService {

    @Autowired 
    private UserRepository userRepo;
    @Autowired 
    private RoleRepository roleRepo;
    @Autowired
    private PasswordEncoder passwordEncoder;
    @Autowired 
    private SessionRepository sessionRepo;
    @Autowired 
    private MagicLinkRepository magicLinkRepo;
    
    @Autowired
    private InviteStatusRepository inviteStatusRepo;
    @Autowired
    private AuthMethodRepository authMethodRepo;

    @Autowired
    private UserStatusRepository userStatusRepo;

    @Autowired
    private MagicLinkPurposeRepository magicLinkPurposeRepo;

    @Autowired
    private DeliveryStatusRepository deliveryStatusRepo;

    @Autowired
    private KafkaTemplate<String, String> kafkaTemplate;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired 
    private JwtUtil jwtUtil;

    @Autowired
    private KafkaProducerService kafkaProducer;

    

    public Map<String, String> createSuperAdmin(UserCreateRequestDTO request, String createdByEmail) {
        if (userRepo.findByEmail(request.getEmail()).isPresent()) {
            throw new DuplicateUserException("A user with this email already exists");
        }

        if (request.getPassword() == null || request.getPassword().isEmpty()) {
            throw new InvalidUserDataException("Password is required for SUPERADMIN");
        }
        

        Role superAdminRole = roleRepo.findByRoleName("SUPERADMIN")
                .orElseThrow(() -> new InvalidUserDataException("SUPERADMIN role not found"));

        User user = new User();
        user.setEmail(request.getEmail());
        user.setFullName(request.getFullName());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRole(superAdminRole);

        InviteStatus pendingStatus = inviteStatusRepo.findByStatusKey("PENDING")
                .orElseThrow(() -> new RuntimeException("Invite status PENDING not found"));
        user.setInviteStatus(pendingStatus);

        // Set default auth method to PASSWORD
        AuthMethod passwordMethod = authMethodRepo.findByMethodKey("PASSWORD")
                .orElseThrow(() -> new RuntimeException("Auth method PASSWORD not found"));
        user.setAuthMethod(passwordMethod);

        // Set default user status to ACTIVE
        UserStatus activeStatus = userStatusRepo.findByStatusKey("ACTIVE")
                .orElseThrow(() -> new RuntimeException("User status ACTIVE not found"));
        user.setStatus(activeStatus);

        // ✅ Set createdBy as numeric ID
        if (createdByEmail != null && !createdByEmail.equalsIgnoreCase("system")) {
            userRepo.findByEmail(createdByEmail)
                    .ifPresent(creator -> user.setCreatedBy(creator.getUserId()));
        } else {
            user.setCreatedBy(null); // first superadmin
        }

        user.setUpdatedBy(user.getCreatedBy());
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());

        userRepo.save(user);

        return Map.of(
            "message", "User created successfully",
            "role", "SUPERADMIN",
            "createdBy", createdByEmail != null ? createdByEmail : "SYSTEM"
        );
    }
  
    public String login(String email, String password, String deviceInfo, String ipAddress) {
        User user = userRepo.findActiveByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        if (user.getPasswordHash() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User uses magic link authentication");
        }

        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }

        String token = jwtUtil.generateToken(user);

        Session session = new Session();
        session.setUser(user);
        session.setJwtToken(token);
        session.setIssuedAt(LocalDateTime.now());
        session.setExpiresAt(LocalDateTime.now().plusDays(1));
        session.setIsActive(true);
        session.setDeviceInfo(deviceInfo);
        session.setIpAddress(ipAddress);
        sessionRepo.save(session);

        return token;
    }

    
    public String validateAndGetSuperAdmin(String token) {
    	 jwtUtil.validateToken(token);
        String email = jwtUtil.extractEmail(token.replace("Bearer ", ""));
        checkSuperAdminAccess(email);
        return email;
    }
    
    public String validateAndGetAdminOrSuperAdmin(String token) {
        jwtUtil.validateToken(token);
        String email = jwtUtil.extractEmail(token.replace("Bearer ", ""));
        checkAdminOrSuperAdminAccess(email);
        return email;
    }

    public Long getCurrentUserId(String token) {
        String jwt = token.replace("Bearer ", "");
        return jwtUtil.extractUserId(jwt);
    }

  
    public SessionDetailsDTO getSessionDetails(String token) {
        try {
           
            String currentUserEmail = validateAndGetAdminOrSuperAdmin(token);
            
       
            User user = userRepo.findByEmail(currentUserEmail)
                    .filter(u -> u.getDeletedAt() == null) 
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
            
            
            SessionDetailsDTO sessionDetails = new SessionDetailsDTO();
            sessionDetails.setUserId(user.getUserId());
            sessionDetails.setFullName(user.getFullName());
            sessionDetails.setEmail(user.getEmail());
            sessionDetails.setRoleName(user.getRole().getRoleName());
            sessionDetails.setStatus(user.getStatus().getStatusKey());
            sessionDetails.setAuthMethod(user.getAuthMethod().getMethodKey());
            sessionDetails.setIsInvited(user.getIsInvited());
            sessionDetails.setInviteStatus(user.getInviteStatus().getStatusKey());
            sessionDetails.setCreatedAt(user.getCreatedAt());
            sessionDetails.setUpdatedAt(user.getUpdatedAt());
            
         
            String jwtToken = token.startsWith("Bearer ") ? token.substring(7) : token;
            sessionDetails.setSessionToken(jwtToken);
            sessionDetails.setLoginTime(LocalDateTime.now().toString());
            
            // Extract token expiration date
            try {
                Claims claims = io.jsonwebtoken.Jwts.parserBuilder()
                    .setSigningKey(jwtUtil.getKey())
                    .build()
                    .parseClaimsJws(jwtToken)
                    .getBody();
                
                java.util.Date expirationDate = claims.getExpiration();
                sessionDetails.setExpireAt(expirationDate.toInstant().toString());
            } catch (Exception e) {
            
                LocalDateTime defaultExpiry = LocalDateTime.now().plusDays(1);
                sessionDetails.setExpireAt(defaultExpiry.toString());
            }
            
            sessionDetails.setUserAgent("Current Session"); 
            sessionDetails.setIpAddress("Current IP"); 
            
            return sessionDetails;
            
        } catch (ResponseStatusException e) {
    
            throw e;
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, 
                "Failed to get session details: " + e.getMessage());
        }
    }

    
    public String inviteAdmin(String email, String fullName, String createdByEmail) throws JsonProcessingException {
        Role adminRole = roleRepo.findByRoleName(Constant.ADMIN)
                .orElseThrow(() -> new RuntimeException("Role 'ADMIN' not found"));

        if (userRepo.findByEmail(email).isPresent()) {
            throw new DuplicateUserException("User with this email already exists");
        }
       
        User creator = getActiveUserOrThrow(createdByEmail);
        User user = new User();
        user.setEmail(email);
        user.setFullName(fullName);
        user.setRole(adminRole);

        // Set invite status to PENDING
        InviteStatus pendingStatus = inviteStatusRepo.findByStatusKey("PENDING")
                .orElseThrow(() -> new RuntimeException("Invite status PENDING not found"));
        user.setInviteStatus(pendingStatus);

        // Set user status to INACTIVE until they activate their account
        // If an INACTIVE status isn't present in the DB (e.g., tests), fall back to ACTIVE
        UserStatus inactiveStatus = userStatusRepo.findByStatusKey("INACTIVE").orElseGet(() ->
            userStatusRepo.findByStatusKey("ACTIVE")
                .orElseThrow(() -> new RuntimeException("User status INACTIVE not found"))
        );
        user.setStatus(inactiveStatus);
        
        // inviteAdmin()
        AuthMethod magicLinkMethod = authMethodRepo.findByMethodKey("MAGIC_LINK")
                .orElseThrow(() -> new RuntimeException("Auth method MAGIC_LINK not found"));
        user.setAuthMethod(magicLinkMethod);
        
        user.setInvitedBy(creator);
        user.setCreatedBy(creator.getUserId());
        user.setCreatedAt(LocalDateTime.now(ZoneId.of("Asia/Kolkata")));
        user.setUpdatedAt(LocalDateTime.now(ZoneId.of("Asia/Kolkata")));
        
        userRepo.save(user);

        String token = UUID.randomUUID().toString();

        MagicLink magicLinkEntity = new MagicLink();
        magicLinkEntity.setUser(user);
        magicLinkEntity.setTokenHash(token);
        MagicLinkPurpose invitePurpose = magicLinkPurposeRepo.findByPurposeKey("INVITE")
                .orElseThrow(() -> new RuntimeException("Magic link purpose INVITE not found"));
        magicLinkEntity.setPurpose(invitePurpose);
        magicLinkEntity.setExpiresAt(LocalDateTime.now().plusHours(24));	
        magicLinkEntity.setUsed(false);
        magicLinkEntity.setCreatedAt(LocalDateTime.now(ZoneId.of("Asia/Kolkata")));
        DeliveryStatus sentStatus = deliveryStatusRepo.findByStatusKey("SENT")
                .orElseThrow(() -> new RuntimeException("Delivery status SENT not found"));
        magicLinkEntity.setDeliveryStatus(sentStatus);
        magicLinkRepo.save(magicLinkEntity);

        // Send Kafka email event
        EmailEvent event = new EmailEvent();
        event.setEmail(email);
        event.setFullName(fullName);
        event.setMagicToken(token);
        event.setType("INVITE");
        event.setExpiresAt(magicLinkEntity.getExpiresAt());

        //event send to kafka
        ObjectMapper mapper = new ObjectMapper();
        mapper.registerModule(new JavaTimeModule());
        String payload = mapper.writeValueAsString(event);
        try {
            kafkaProducer.sendEmailEvent(payload);
        } catch (Exception e) {
            // Log the error but don't fail the user creation
            System.err.println("Failed to send email event to Kafka: " + e.getMessage());
        }

        return token; 
    }

   
    public Map<String, Object> activateAdminAccount(String token, String password) {
        MagicLink magicLink = magicLinkRepo.findByTokenHashAndUsedFalse(token)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Invalid or already used magic link"));

        if (magicLink.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Magic link has expired");
        }

        User user = magicLink.getUser();
        
       
        user.setPasswordHash(passwordEncoder.encode(password));

        InviteStatus activatedStatus = inviteStatusRepo.findByStatusKey("ACTIVATED")
                .orElseThrow(() -> new RuntimeException("Invite status ACTIVATED not found"));
        user.setInviteStatus(activatedStatus);

        UserStatus activeStatus = userStatusRepo.findByStatusKey("ACTIVE")
                .orElseThrow(() -> new RuntimeException("User status ACTIVE not found"));
        user.setStatus(activeStatus);

        AuthMethod passwordMethod = authMethodRepo.findByMethodKey("PASSWORD")
                .orElseThrow(() -> new RuntimeException("Auth method PASSWORD not found"));
        user.setAuthMethod(passwordMethod);

        user.setUpdatedAt(LocalDateTime.now());
        User savedUser = userRepo.save(user);

        magicLink.setUsed(true);
        magicLinkRepo.save(magicLink);

        String jwtToken = jwtUtil.generateToken(savedUser);

        return Map.of(
            "success", true,
            "message", "Account activated successfully",
            "email", savedUser.getEmail(),
            "role", savedUser.getRole().getRoleName(),
            "token", jwtToken
        );
    }
    
    
    public MagicLink generateAdminForgotPasswordLink(String adminEmail, String senderEmail, String ipAddress) {
      
    	User admin = userRepo.findActiveByEmail(adminEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Admin not found"));

        String token = UUID.randomUUID().toString();

        MagicLink magicLink = new MagicLink();
        magicLink.setUser(admin);
        magicLink.setTokenHash(token);
        MagicLinkPurpose resetPasswordPurpose = magicLinkPurposeRepo.findByPurposeKey("RESET_PASSWORD")
        	    .orElseThrow(() -> new RuntimeException("Magic link purpose RESET_PASSWORD not found"));
        	magicLink.setPurpose(resetPasswordPurpose);
        magicLink.setExpiresAt(LocalDateTime.now().plusHours(24));
        magicLink.setUsed(false);
        magicLink.setCreatedAt(LocalDateTime.now());
        DeliveryStatus sentStatus = deliveryStatusRepo.findByStatusKey("SENT")
                .orElseThrow(() -> new RuntimeException("Delivery status SENT not found"));
        magicLink.setDeliveryStatus(sentStatus);

        magicLink.setIpAddress(ipAddress);

        magicLinkRepo.save(magicLink);

        // ✅ Produce Kafka message for email
        try {
            Map<String, Object> payload = Map.of(
                    "email", admin.getEmail(),
                    "fullName", admin.getFullName(),
                    "magicToken", token,
                    "type", "RESET_PASSWORD",
                    "expiresAt", magicLink.getExpiresAt()
            );
            String message = objectMapper.writeValueAsString(payload);
            kafkaTemplate.send("password-reset-topic", message);
            System.out.println("✅ Password reset email message sent to Kafka");
        } catch (Exception e) {
            e.printStackTrace();
        }

        return magicLink;
    }




  
    public void softDeleteAdmin(Long id, String deletedByEmail) {
        User user = userRepo.findActiveById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Admin not found"));
        User deletedByUser = userRepo.findActiveByEmail(deletedByEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Deleting user not found"));

        // ✅ Update status to INACTIVE
        UserStatus inactiveStatus = userStatusRepo.findByStatusKey("INACTIVE")
                .orElseThrow(() -> new RuntimeException("User status INACTIVE not found"));
        user.setStatus(inactiveStatus);
        
        // Set deletion info
        user.setDeletedAt(LocalDateTime.now(ZoneId.of("Asia/Kolkata")));
        user.setUpdatedAt(LocalDateTime.now(ZoneId.of("Asia/Kolkata")));
        user.setDeletedBy(deletedByUser);
        user.setUpdatedBy(deletedByUser.getUserId());
        userRepo.save(user);
    }


    public void restoreAdmin(Long id, String restoredByEmail) {
        User user = userRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Admin not found"));
        User restoredBy = userRepo.findActiveByEmail(restoredByEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Restoring user not found"));


        // ✅ Set status back to ACTIVE
        UserStatus activeStatus = userStatusRepo.findByStatusKey("ACTIVE")
                .orElseThrow(() -> new RuntimeException("User status ACTIVE not found"));
        user.setStatus(activeStatus);
        
        // Clear deletion info
        user.setDeletedAt(null);
        user.setUpdatedBy(restoredBy.getUserId());
        user.setUpdatedAt(LocalDateTime.now());

        userRepo.save(user);
    }

    /**
     * Soft delete a candidate (SUPERADMIN only)
     * @param candidateId The ID of the candidate to delete
     * @param deletedByEmail The email of the superadmin performing the deletion
     */
    public void softDeleteCandidate(Long candidateId, String deletedByEmail) {
        User candidate = userRepo.findActiveById(candidateId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Candidate not found"));
        
        // Verify that the user is actually a candidate
        if (!"CANDIDATE".equalsIgnoreCase(candidate.getRole().getRoleName())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "User is not a candidate");
        }
        
        User deletedByUser = userRepo.findActiveByEmail(deletedByEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Deleting user not found"));

        // ✅ Update status to INACTIVE
        UserStatus inactiveStatus = userStatusRepo.findByStatusKey("INACTIVE")
                .orElseThrow(() -> new RuntimeException("User status INACTIVE not found"));
        candidate.setStatus(inactiveStatus);
        
        // Set deletion info
        candidate.setDeletedAt(LocalDateTime.now(ZoneId.of("Asia/Kolkata")));
        candidate.setUpdatedAt(LocalDateTime.now(ZoneId.of("Asia/Kolkata")));
        candidate.setDeletedBy(deletedByUser);
        candidate.setUpdatedBy(deletedByUser.getUserId());
        userRepo.save(candidate);
    }

    /**
     * Restore a deleted candidate (SUPERADMIN only)
     * @param candidateId The ID of the candidate to restore
     * @param restoredByEmail The email of the superadmin performing the restoration
     */
    public void restoreCandidate(Long candidateId, String restoredByEmail) {
        User candidate = userRepo.findById(candidateId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Candidate not found"));
        
        // Verify that the user is actually a candidate
        if (!"CANDIDATE".equalsIgnoreCase(candidate.getRole().getRoleName())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "User is not a candidate");
        }
        
        User restoredBy = userRepo.findActiveByEmail(restoredByEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Restoring user not found"));

        // ✅ Set status back to ACTIVE
        UserStatus activeStatus = userStatusRepo.findByStatusKey("ACTIVE")
                .orElseThrow(() -> new RuntimeException("User status ACTIVE not found"));
        candidate.setStatus(activeStatus);
        
        // Clear deletion info
        candidate.setDeletedAt(null);
        candidate.setUpdatedBy(restoredBy.getUserId());
        candidate.setUpdatedAt(LocalDateTime.now());

        userRepo.save(candidate);
    }


    public void checkSuperAdminAccess(String email) {
    	User user = getActiveUserOrThrow(email);
        if (!user.getRole().getRoleName().equalsIgnoreCase("SUPERADMIN")) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied. SUPERADMIN only.");
        }
    }
  
    private User getActiveUserOrThrow(String email) {
        return userRepo.findActiveByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    
    public void checkAdminOrSuperAdminAccess(String email) {
        User user = getActiveUserOrThrow(email);
        String roleName = user.getRole().getRoleName();
        if (!roleName.equalsIgnoreCase("ADMIN") && !roleName.equalsIgnoreCase("SUPERADMIN")) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied. ADMIN or SUPERADMIN only.");
        }
    }
    
    // 🔓 PUBLIC APIs - No JWT Required
    
    /**
     * Generate magic link for quiz assignment
     * Called by quiz-service when assigning quiz to candidate
     * Note: candidateId is the userId for candidates, quizId is not stored in auth service
     */
    
    public Map<String, String> createCandidate(String email, String fullName, String createdByEmail) throws JsonProcessingException {
        if (userRepo.findByEmail(email).isPresent()) {
            throw new DuplicateUserException("A user with this email already exists");
        }

        Role candidateRole = roleRepo.findByRoleName("CANDIDATE")
                .orElseThrow(() -> new RuntimeException("Role 'CANDIDATE' not found"));

        User creator = getActiveUserOrThrow(createdByEmail);
        User user = new User();
        user.setEmail(email);
        user.setFullName(fullName);
        user.setRole(candidateRole);

        // Set invite status to PENDING
        InviteStatus pendingStatus = inviteStatusRepo.findByStatusKey("PENDING")
                .orElseThrow(() -> new RuntimeException("Invite status PENDING not found"));
        user.setInviteStatus(pendingStatus);

        UserStatus activeStatus = userStatusRepo.findByStatusKey("ACTIVE")
                .orElseThrow(() -> new RuntimeException("User status ACTIVE not found"));
        user.setStatus(activeStatus);

        user.setInvitedBy(creator);
        user.setCreatedBy(creator.getUserId());
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());
        
        // Set auth method to MAGIC_LINK for passwordless authentication
        AuthMethod magicLinkMethod = authMethodRepo.findByMethodKey("MAGIC_LINK")
                .orElseThrow(() -> new RuntimeException("Auth method MAGIC_LINK not found"));
        user.setAuthMethod(magicLinkMethod);
        
        // Candidates are passwordless - no password hash set
        user.setPasswordHash(null);
        
        userRepo.save(user);

        // NO magic token generation for candidates - removed per user request
        return Map.of(
            "message", "Candidate created successfully",
            "role", "CANDIDATE",
            "note", "No magic link generated - candidate will be invited separately"
        );
    }
    
   
    public Map<String, Object> resetAdminPasswordPublic(String token, String newPassword) {
        MagicLink magicLink = magicLinkRepo.findByTokenHashAndUsedFalse(token)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Invalid or already used magic link"));

        if (magicLink.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Magic link has expired");
        }

        User admin = magicLink.getUser();
        admin.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepo.save(admin);

        // Mark magic link as used (one-time use)
        magicLink.setUsed(true);
        magicLinkRepo.save(magicLink);

        return Map.of(
            "success", true,
            "message", "Password reset successfully"
        );
    }

    /**
     * Public method to validate magic link token - Used when user clicks magic link
     */
    public Map<String, Object> validateMagicLinkPublic(String token) {
        if (token == null || token.trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Token is required");
        }

        MagicLink magicLink = magicLinkRepo.findByTokenHashAndUsedFalse(token)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Invalid or already used magic link"));

        if (magicLink.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Magic link has expired");
        }

        User user = magicLink.getUser();
        
        // Return user info and purpose of magic link (using HashMap for mutability)
        Map<String, Object> response = new HashMap<>();
        response.put("valid", true);
        response.put("email", user.getEmail());
        response.put("fullName", user.getFullName());
        response.put("role", user.getRole().getRoleName());
        response.put("purpose", magicLink.getPurpose().getPurposeKey());
        response.put("userId", user.getUserId());
        return response;
    }

  
    public Map<String, Object> createPasswordResetRequest(String email) {
        
        // Find the admin by email
        User admin = userRepo.findActiveByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Admin not found with this email"));
        
        if (!admin.getRole().getRoleName().equalsIgnoreCase("ADMIN")) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only ADMINs can request password reset");
        }
        
        String requestToken = UUID.randomUUID().toString();
        
        MagicLink passwordRequest = new MagicLink();
        passwordRequest.setUser(admin);
        passwordRequest.setTokenHash(requestToken);
        
        // Use special purpose for password reset requests
        MagicLinkPurpose requestPurpose = magicLinkPurposeRepo.findByPurposeKey("PASSWORD_RESET_REQUEST")
                .orElseGet(() -> {
                    // Create if doesn't exist
                    MagicLinkPurpose newPurpose = new MagicLinkPurpose("PASSWORD_RESET_REQUEST", "Password reset request from admin");
                    return magicLinkPurposeRepo.save(newPurpose);
                });
        passwordRequest.setPurpose(requestPurpose);
        
        passwordRequest.setExpiresAt(LocalDateTime.now().plusDays(7));
        passwordRequest.setUsed(false);
        passwordRequest.setCreatedAt(LocalDateTime.now());
        
        DeliveryStatus pendingStatus = deliveryStatusRepo.findByStatusKey("PENDING")
                .orElseGet(() -> {
                    DeliveryStatus newStatus = new DeliveryStatus("PENDING", "Pending");
                    return deliveryStatusRepo.save(newStatus);
                });
        passwordRequest.setDeliveryStatus(pendingStatus);
        
        magicLinkRepo.save(passwordRequest);
                sendPasswordResetRequestNotification(admin, requestToken);
        
        return Map.of(
            "success", true,
            "message", "Password reset request submitted successfully",
            "requestId", passwordRequest.getMagicLinkId(),
            "status", "PENDING_APPROVAL",
            "email", admin.getEmail(),
            "fullName", admin.getFullName(),
            "createdAt", passwordRequest.getCreatedAt()
        );
    }
    
  
    private void sendPasswordResetRequestNotification(User admin, String requestToken) {
        try {
           
            Role superAdminRole = roleRepo.findByRoleName("SUPERADMIN")
                    .orElseThrow(() -> new RuntimeException("SUPERADMIN role not found"));
            
            UserStatus activeStatus = userStatusRepo.findByStatusKey("ACTIVE")
                    .orElseThrow(() -> new RuntimeException("User status ACTIVE not found"));
            
            List<User> superAdmins = userRepo.findByRoleAndStatus(superAdminRole, activeStatus);
            
            if (superAdmins.isEmpty()) {
                System.out.println("No superadmins found to notify");
                return;
            }
            
            System.out.println("Found " + superAdmins.size() + " superadmins to notify");
            
            // Prepare notification data for dashboard
            String dashboardMessage = String.format(
                "Admin %s (%s) has requested password reset. Request ID: %s. Please review and approve.",
                admin.getFullName(),
                admin.getEmail(),
                requestToken
            );
            
            for (User superAdmin : superAdmins) {
                try {
                    EmailEvent emailEvent = new EmailEvent();
                    emailEvent.setEmail(superAdmin.getEmail());
                    emailEvent.setFullName(superAdmin.getFullName());
                    emailEvent.setAdminName(admin.getFullName()); // Add admin name
                    emailEvent.setAdminEmail(admin.getEmail()); // Add admin email
                    emailEvent.setMagicToken(requestToken); // Using magicToken field for request ID
                    emailEvent.setType("PASSWORD_RESET_REQUEST_NOTIFICATION");
                    emailEvent.setExpiresAt(LocalDateTime.now().plusDays(7)); // Valid for 7 days

                    String emailPayload = objectMapper.writeValueAsString(emailEvent);
                    kafkaTemplate.send("email-events", emailPayload);
                    
                    System.out.println("Password reset notification sent to superadmin: " + superAdmin.getEmail());
                    
                } catch (Exception emailError) {
                    System.err.println("Failed to send notification to superadmin " + superAdmin.getEmail() + ": " + emailError.getMessage());
                }
            }
            
            // Send dashboard notification via admin-notifications-topic
            try {
                Map<String, Object> dashboardPayload = Map.of(
                    "type", "PASSWORD_RESET_REQUEST",
                    "adminEmail", admin.getEmail(),
                    "adminName", admin.getFullName(),
                    "requestId", requestToken,
                    "message", dashboardMessage,
                    "timestamp", LocalDateTime.now().toString(),
                    "actionRequired", true,
                    "urgency", "MEDIUM",
                    "superadminCount", superAdmins.size(),
                    "emailSent", true
                );
                
                String dashboardMessageStr = objectMapper.writeValueAsString(dashboardPayload);
                kafkaTemplate.send("admin-notifications-topic", dashboardMessageStr);
                System.out.println("Dashboard notification sent to admin-notifications-topic");
                
            } catch (Exception dashboardError) {
                System.out.println("Dashboard notification failed, but emails were sent: " + dashboardError.getMessage());
            }
        } catch (Exception e) {
            System.err.println("Failed to send password reset request notifications: " + e.getMessage());
            e.printStackTrace();
            // Don't fail the request creation if notification fails
        }
    }
    
 
    /**
     * Update candidate name
     */
    public User updateCandidateName(Long candidateId, String newFullName) {
        User user = userRepo.findActiveById(candidateId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Candidate not found"));
        
        // Update the full name
        user.setFullName(newFullName);
        user.setUpdatedAt(LocalDateTime.now());
        
        return userRepo.save(user);
    }
    

    /**
     * Public method to validate magic link token - Used when user clicks magic link
     */
    public Map<String, Object> validateMagicLink(String token) {
        if (token == null || token.trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Token is required");
        }

        MagicLink magicLink = magicLinkRepo.findByTokenHashAndUsedFalseWithRelations(token)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Invalid or already used magic link"));

        if (magicLink.getExpiresAt() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Magic link has invalid expiration date");
        }

        if (magicLink.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Magic link has expired");
        }

        User user = magicLink.getUser();
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Magic link is not associated with a user");
        }

        if (user.getRole() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "User role is not set");
        }

        if (magicLink.getPurpose() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Magic link purpose is not set");
        }
        
        // Return user info and purpose of magic link
        Map<String, Object> response = new java.util.HashMap<>();
        response.put("valid", true);
        response.put("email", user.getEmail() != null ? user.getEmail() : "");
        response.put("fullName", user.getFullName() != null ? user.getFullName() : "");
        response.put("role", user.getRole().getRoleName());
        response.put("purpose", magicLink.getPurpose().getPurposeKey());
        response.put("userId", user.getUserId());
        
        // For QUIZ_ASSIGNMENT purpose, candidateId is the userId
        if ("QUIZ_ASSIGNMENT".equals(magicLink.getPurpose().getPurposeKey())) {
            response.put("candidateId", user.getUserId());
            response.put("status", "VALID");
        }
        
        return response;
    }
    

}
