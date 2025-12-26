# User Details API Implementation

## Current Status
❌ **No existing comprehensive user details API endpoint**

## Available Components
✅ **User Entity** - Complete user model with all fields
✅ **UserRepository** - Methods to find users by ID and email  
✅ **UserService** - Service layer for user operations

## Missing Implementation
❌ **API Endpoint** - No controller method to get full user details

## Recommended API Endpoint

Add this method to your **CandidateController.java**:

```java
package com.example.quiz.controller;

import com.example.quiz.dto.UserDetailsDTO;
import com.example.quiz.entity.User;
import com.example.quiz.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/candidate")
@RequiredArgsConstructor
public class CandidateController {

    private final UserRepository userRepository;

    // Get full user details by user ID
    @GetMapping("/{userId}")
    public ResponseEntity<UserDetailsDTO> getUserDetails(@PathVariable Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with ID: " + userId));
        
        UserDetailsDTO userDetails = new UserDetailsDTO();
        userDetails.setUserId(user.getUserId());
        userDetails.setFullName(user.getFullName());
        userDetails.setEmail(user.getEmail());
        userDetails.setRoleName(user.getRole().getRoleName());
        userDetails.setStatusId(user.getStatusId());
        userDetails.setAuthMethodId(user.getAuthMethodId());
        userDetails.setIsInvited(user.getIsInvited());
        userDetails.setInviteStatusId(user.getInviteStatusId());
        userDetails.setCreatedAt(user.getCreatedAt());
        userDetails.setUpdatedAt(user.getUpdatedAt());
        
        return ResponseEntity.ok(userDetails);
    }
    
    // Get full user details by email
    @GetMapping("/by-email/{email}")
    public ResponseEntity<UserDetailsDTO> getUserDetailsByEmail(@PathVariable String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));
        
        UserDetailsDTO userDetails = new UserDetailsDTO();
        userDetails.setUserId(user.getUserId());
        userDetails.setFullName(user.getFullName());
        userDetails.setEmail(user.getEmail());
        userDetails.setRoleName(user.getRole().getRoleName());
        userDetails.setStatusId(user.getStatusId());
        userDetails.setAuthMethodId(user.getAuthMethodId());
        userDetails.setIsInvited(user.getIsInvited());
        userDetails.setInviteStatusId(user.getInviteStatusId());
        userDetails.setCreatedAt(user.getCreatedAt());
        userDetails.setUpdatedAt(user.getUpdatedAt());
        
        return ResponseEntity.ok(userDetails);
    }

    // Get current authenticated user details (if you have JWT auth)
    @GetMapping("/me")
    public ResponseEntity<UserDetailsDTO> getCurrentUser() {
        // This would use the authenticated user from JWT
        // Implementation depends on your JWT implementation
        // For now, returning not implemented
        return ResponseEntity.notFound().build();
    }
}
```

## Create UserDetailsDTO

Create a new file: `src/main/java/com/example/quiz/dto/UserDetailsDTO.java`

```java
package com.example.quiz.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class UserDetailsDTO {
    private Long userId;
    private String fullName;
    private String email;
    private String roleName;
    private Long statusId;
    private Long authMethodId;
    private Boolean isInvited;
    private Long inviteStatusId;
    
    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime createdAt;
    
    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime updatedAt;
}
```

## API Endpoints After Implementation

### GET /api/candidate/{userId}
Get user details by user ID

**Response:**
```json
{
  "userId": 1,
  "fullName": "John Doe",
  "email": "john.doe@example.com",
  "roleName": "USER",
  "statusId": 2,
  "authMethodId": 1,
  "isInvited": false,
  "inviteStatusId": 2,
  "createdAt": "2023-11-17T09:19:46",
  "updatedAt": "2023-11-17T09:19:46"
}
```

### GET /api/candidate/by-email/{email}
Get user details by email address

**Response:** Same as above

## Database Field Meanings

- **statusId**: 1=Inactive, 2=Active
- **authMethodId**: 1=Password, 2=Magic Link, 3=OAuth
- **isInvited**: Boolean indicating if user was invited
- **inviteStatusId**: 1=Pending, 2=Accepted, 3=Expired

## Implementation Steps

1. **Create UserDetailsDTO.java** (see above)
2. **Update CandidateController.java** with the new methods
3. **Test the endpoints**:
   - `GET /api/candidate/1` (replace 1 with actual user ID)
   - `GET /api/candidate/by-email/user@example.com`

## Example Usage

```bash
# Get user by ID
curl -X GET http://localhost:8083/api/candidate/1

# Get user by email  
curl -X GET http://localhost:8083/api/candidate/by-email/john.doe@example.com
```

This will give you a comprehensive API to get full user details including name, email, role, status, and all other information stored in the database.