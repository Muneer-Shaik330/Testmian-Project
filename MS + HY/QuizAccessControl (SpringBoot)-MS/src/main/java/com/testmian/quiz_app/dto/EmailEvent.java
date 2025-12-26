package com.testmian.quiz_app.dto;

import java.time.LocalDateTime;

public class EmailEvent {
    private String email;
    private String fullName;
    private String magicToken;
    private String type; // INVITE, FORGOT_PASSWORD, PASSWORD_RESET_REQUEST_NOTIFICATION, etc.
    private LocalDateTime expiresAt;
    
    // Additional fields for admin password reset requests
    private String adminName;
    private String adminEmail;
    private String subject;
    private String message;
    
    
    public String getEmail() {
        return email;
    }
    public void setEmail(String email) {
        this.email = email;
    }
    public String getFullName() {
        return fullName;
    }
    public void setFullName(String fullName) {
        this.fullName = fullName;
    }
    public String getMagicToken() {
        return magicToken;
    }
    public void setMagicToken(String magicToken) {
        this.magicToken = magicToken;
    }
    public String getType() {
        return type;
    }
    public void setType(String type) {
        this.type = type;
    }
    public LocalDateTime getExpiresAt() {
        return expiresAt;
    }
    public void setExpiresAt(LocalDateTime expiresAt) {
        this.expiresAt = expiresAt;
    }
    
    // New getter and setter methods for admin details
    public String getAdminName() {
        return adminName;
    }
    public void setAdminName(String adminName) {
        this.adminName = adminName;
    }
    public String getAdminEmail() {
        return adminEmail;
    }
    public void setAdminEmail(String adminEmail) {
        this.adminEmail = adminEmail;
    }
    public String getSubject() {
        return subject;
    }
    public void setSubject(String subject) {
        this.subject = subject;
    }
    public String getMessage() {
        return message;
    }
    public void setMessage(String message) {
        this.message = message;
    }

}
