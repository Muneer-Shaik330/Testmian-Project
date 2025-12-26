package com.testmian.quiz_app.controller;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.testmian.quiz_app.dto.AdminListDTO;
import com.testmian.quiz_app.dto.InviteUserDto;
import com.testmian.quiz_app.dto.UserCreateRequestDTO;
import com.testmian.quiz_app.entity.MagicLink;
import com.testmian.quiz_app.entity.Role;
import com.testmian.quiz_app.entity.User;
import com.testmian.quiz_app.entity.UserStatus;
import com.testmian.quiz_app.repository.RoleRepository;
import com.testmian.quiz_app.repository.UserRepository;
import com.testmian.quiz_app.repository.UserStatusRepository;
import com.testmian.quiz_app.service.AuthService;

import jakarta.validation.Valid;

@CrossOrigin
@RestController
@RequestMapping("/super-admin")
public class SuperAdminController {

    @Autowired
    private AuthService authService;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private RoleRepository roleRepository;
    
    @Autowired
    private UserStatusRepository userStatusRepository;

    // ================== SUPERADMIN ONLY ACTIONS ==================

    @PostMapping("/create-user")
    public ResponseEntity<?> createUser(@Valid @RequestBody UserCreateRequestDTO request) {
    	
        if (!request.getRole().equalsIgnoreCase("SUPERADMIN")) {
            return ResponseEntity.status(403).body("Only SYSTEM can create SUPERADMIN");
        }
        Map<String, String> response = authService.createSuperAdmin(request, "SYSTEM");
        return ResponseEntity.ok(response);
    }

    
    @PostMapping("/invite-admin")
    public ResponseEntity<?> inviteAdmin(@Valid @RequestBody InviteUserDto user,
    		@RequestHeader("Authorization") String token) throws JsonProcessingException {

    	 String superAdminEmail = authService.validateAndGetSuperAdmin(token);
       
        String email = user.getEmail();
        String fullName = user.getFullName();
        
        String magicLink = authService.inviteAdmin(email, fullName, superAdminEmail);
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Admin invited successfully");
        response.put("magicLink", magicLink);
        
        return ResponseEntity.ok(response);
    }
    

    @DeleteMapping("/delete-admin/{id}")
    public ResponseEntity<?> deleteAdmin(@PathVariable Long id,
                                         @RequestHeader("Authorization") String token) {
    	String superAdminEmail = authService.validateAndGetSuperAdmin(token);
        authService.softDeleteAdmin(id, superAdminEmail);
        return ResponseEntity.ok("Admin soft-deleted");
    }

    @PutMapping("/restore-admin/{id}")
    public ResponseEntity<?> restoreAdmin(@PathVariable Long id,
                                          @RequestHeader("Authorization") String token) {
    	 String superAdminEmail = authService.validateAndGetSuperAdmin(token);
        authService.restoreAdmin(id, superAdminEmail);
        return ResponseEntity.ok("Admin restored");
    }

    @PostMapping("/send-admin-forgot-link")
    public ResponseEntity<?> sendAdminForgotPasswordLink(@RequestBody Map<String, String> body,
                                                         @RequestHeader("Authorization") String token) {
    	 String superAdminEmail = authService.validateAndGetSuperAdmin(token);
        MagicLink magicLink = authService.generateAdminForgotPasswordLink(
                body.get("adminEmail"),
                superAdminEmail,
                "127.0.0.1"
        );
        return ResponseEntity.ok(Map.of(
                "adminEmail", body.get("adminEmail"),
                "magicToken", magicLink.getTokenHash(),
                "expiresAt", magicLink.getExpiresAt().toString()
        ));
    }
    
    
 
    
    
    
    
    
    
    
    
    
    
    /**
     * Get all admins (both ADMIN and SUPERADMIN roles)
     * GET /super-admin/admins
     */
    @GetMapping("/admins")
    public ResponseEntity<List<AdminListDTO>> getAllAdmins(
            @RequestHeader("Authorization") String token,
            @RequestParam(required = false) Boolean includeDeleted) {
        // Validate super admin access
        authService.validateAndGetSuperAdmin(token);
        
        List<AdminListDTO> adminList = new ArrayList<>();
        
        try {
            // Get ADMIN role
            Role adminRole = roleRepository.findByRoleName("ADMIN")
                    .orElseThrow(() -> new RuntimeException("ADMIN role not found"));
            
            // Get SUPERADMIN role
            Role superAdminRole = roleRepository.findByRoleName("SUPERADMIN")
                    .orElseThrow(() -> new RuntimeException("SUPERADMIN role not found"));
            
            List<User> admins;
            List<User> superAdmins;
            
            if (Boolean.TRUE.equals(includeDeleted)) {
                // Get all admins (including deleted) - filter by role from all users
                List<User> allUsers = userRepository.findAll();
                admins = allUsers.stream()
                        .filter(user -> user.getRole().getRoleName().equals("ADMIN"))
                        .collect(java.util.stream.Collectors.toList());
                superAdmins = allUsers.stream()
                        .filter(user -> user.getRole().getRoleName().equals("SUPERADMIN"))
                        .collect(java.util.stream.Collectors.toList());
            } else {
                // Get only active admins
                UserStatus activeStatus = userStatusRepository.findByStatusKey("ACTIVE")
                        .orElseThrow(() -> new RuntimeException("ACTIVE status not found"));
                admins = userRepository.findByRoleAndStatus(adminRole, activeStatus);
                superAdmins = userRepository.findByRoleAndStatus(superAdminRole, activeStatus);
            }
            
            // Add regular admins
            for (User admin : admins) {
                AdminListDTO adminDTO = new AdminListDTO();
                adminDTO.setUserId(admin.getUserId());
                adminDTO.setFullName(admin.getFullName());
                adminDTO.setEmail(admin.getEmail());
                adminDTO.setRoleName(admin.getRole().getRoleName());
                adminDTO.setStatus(admin.getStatus().getStatusKey());
                adminDTO.setAuthMethod(admin.getAuthMethod().getMethodKey());
                adminDTO.setIsInvited(admin.getIsInvited());
                adminDTO.setInviteStatus(admin.getInviteStatus().getStatusKey());
                adminDTO.setCreatedAt(admin.getCreatedAt());
                adminDTO.setUpdatedAt(admin.getUpdatedAt());
                adminList.add(adminDTO);
            }
            
            // Add super admins
            for (User superAdmin : superAdmins) {
                AdminListDTO adminDTO = new AdminListDTO();
                adminDTO.setUserId(superAdmin.getUserId());
                adminDTO.setFullName(superAdmin.getFullName());
                adminDTO.setEmail(superAdmin.getEmail());
                adminDTO.setRoleName(superAdmin.getRole().getRoleName());
                adminDTO.setStatus(superAdmin.getStatus().getStatusKey());
                adminDTO.setAuthMethod(superAdmin.getAuthMethod().getMethodKey());
                adminDTO.setIsInvited(superAdmin.getIsInvited());
                adminDTO.setInviteStatus(superAdmin.getInviteStatus().getStatusKey());
                adminDTO.setCreatedAt(superAdmin.getCreatedAt());
                adminDTO.setUpdatedAt(superAdmin.getUpdatedAt());
                adminList.add(adminDTO);
            }
            
        } catch (Exception e) {
            throw new RuntimeException("Failed to retrieve admin list: " + e.getMessage());
        }
        
        return ResponseEntity.ok(adminList);
    }

   
}
