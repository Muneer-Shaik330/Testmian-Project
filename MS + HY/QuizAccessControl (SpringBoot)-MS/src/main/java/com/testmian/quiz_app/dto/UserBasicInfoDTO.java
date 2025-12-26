package com.testmian.quiz_app.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class UserBasicInfoDTO {
    
    @JsonProperty("userId")
    private Long userId;
    
    @JsonProperty("fullName")
    private String fullName;
    
    @JsonProperty("email")
    private String email;
    
    @JsonProperty("roleName")
    private String roleName;
    
    @JsonProperty("isActive")
    private Boolean isActive;
    
    // Constructors
    public UserBasicInfoDTO() {}
    
    public UserBasicInfoDTO(Long userId, String fullName, String email, String roleName, Boolean isActive) {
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