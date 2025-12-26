package com.testmian.quiz_app.client;

import com.fasterxml.jackson.annotation.JsonProperty;

public class UserBasicInfo {
    
    private Long userId;
    private String fullName;
    private String email;
    private String roleName;
    private Boolean isActive;
    
    // Constructors
    public UserBasicInfo() {}
    
    public UserBasicInfo(Long userId, String fullName, String email, String roleName, Boolean isActive) {
        this.userId = userId;
        this.fullName = fullName;
        this.email = email;
        this.roleName = roleName;
        this.isActive = isActive;
    }
    
    // Getters and Setters
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    
    public String getRoleName() { return roleName; }
    public void setRoleName(String roleName) { this.roleName = roleName; }
    
    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
}