# 🔐 **Session Details API - Complete Guide**

## 🎯 **Overview**
New GET API endpoint created to retrieve the current logged-in user's session details (admin or super admin). This endpoint provides comprehensive information about the authenticated user and their current session.

## 🚀 **API Endpoint Details**

### **Endpoint Information**
- **URL:** `GET /auth/session`
- **Authentication:** Bearer Token (JWT) Required
- **Authorization:** Both ADMIN and SUPERADMIN roles allowed
- **Response Format:** JSON Object
- **Port:** 8081

### **Request Headers**
```http
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json
```

## 📝 **Response Schema**

### **Success Response (200 OK)**
```json
{
  "userId": 1,
  "fullName": "John Doe",
  "email": "john.doe@example.com",
  "roleName": "ADMIN",
  "status": "ACTIVE",
  "authMethod": "PASSWORD",
  "isInvited": false,
  "inviteStatus": "ACTIVATED",
  "createdAt": "2025-11-17T10:30:00",
  "updatedAt": "2025-11-17T10:30:00",
  "sessionToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "loginTime": "2025-11-17T16:35:51.770Z",
  "userAgent": "Current Session",
  "ipAddress": "Current IP"
}
```

### **Error Responses**

#### **401 Unauthorized (Invalid Token)**
```json
{
  "timestamp": "2025-11-17T16:35:51.770Z",
  "status": 401,
  "error": "Unauthorized",
  "message": "Invalid or expired token"
}
```

#### **401 Unauthorized (No Token)**
```json
{
  "timestamp": "2025-11-17T16:35:51.770Z",
  "status": 401,
  "error": "Unauthorized",
  "message": "Full authentication is required to access this resource"
}
```

## 🧪 **Testing Instructions**

### **Step 1: Get JWT Token**
```bash
# Login as Admin
curl -X POST "http://localhost:8081/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "your-admin@email.com",
    "password": "your-password"
  }'

# OR Login as Super Admin
curl -X POST "http://localhost:8081/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "your-superadmin@email.com",
    "password": "your-password"
  }'
```

**Expected Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### **Step 2: Get Session Details**
```bash
curl -X GET "http://localhost:8081/auth/session" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"
```

### **Step 3: Parse Response**
The response will be a JSON object containing your complete session and user information.

## 📊 **Data Fields Explained**

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `userId` | Long | Unique user identifier | `1` |
| `fullName` | String | User's full name | `"John Doe"` |
| `email` | String | User's email address | `"john.doe@example.com"` |
| `roleName` | String | User role (ADMIN/SUPERADMIN) | `"ADMIN"` |
| `status` | String | Current status (e.g., "ACTIVE") | `"ACTIVE"` |
| `authMethod` | String | Authentication method | `"PASSWORD"` |
| `isInvited` | Boolean | Whether user was invited | `false` |
| `inviteStatus` | String | Invite status | `"ACTIVATED"` |
| `createdAt` | DateTime | When user was created | `"2025-11-17T10:30:00"` |
| `updatedAt` | DateTime | When user was last updated | `"2025-11-17T10:30:00"` |
| `sessionToken` | String | Current JWT token | `"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."` |
| `loginTime` | DateTime | When current session started | `"2025-11-17T16:35:51.770Z"` |
| `userAgent` | String | Client user agent | `"Current Session"` |
| `ipAddress` | String | Client IP address | `"Current IP"` |

## 🔒 **Security Features**

1. **JWT Authentication Required**: All requests must include a valid JWT token
2. **Role-Based Authorization**: Both ADMIN and SUPERADMIN roles can access
3. **Token Validation**: Server validates token signature and expiration
4. **Active Users Only**: Returns information only for non-deleted users
5. **Session Security**: Includes current session token and timing information

## 🎨 **Frontend Integration Examples**

### **JavaScript/AJAX Example**
```javascript
async function getCurrentUserSession() {
    const token = localStorage.getItem('authToken');
    
    try {
        const response = await fetch('http://localhost:8081/auth/session', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            const sessionData = await response.json();
            displayUserSession(sessionData);
        } else if (response.status === 401) {
            alert('Please log in again. Session expired.');
            localStorage.removeItem('authToken');
            window.location.href = '/login';
        } else {
            console.error('Failed to get session details');
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

function displayUserSession(sessionData) {
    const sessionInfo = document.getElementById('user-session-info');
    sessionInfo.innerHTML = `
        <div class="session-card">
            <h3>Welcome, ${sessionData.fullName}</h3>
            <div class="session-details">
                <p><strong>Email:</strong> ${sessionData.email}</p>
                <p><strong>Role:</strong> <span class="role-badge">${sessionData.roleName}</span></p>
                <p><strong>Status:</strong> <span class="status-badge">${sessionData.status}</span></p>
                <p><strong>Auth Method:</strong> ${sessionData.authMethod}</p>
                <p><strong>Login Time:</strong> ${new Date(sessionData.loginTime).toLocaleString()}</p>
                <p><strong>Member Since:</strong> ${new Date(sessionData.createdAt).toLocaleDateString()}</p>
            </div>
        </div>
    `;
}
```

### **React Component Example**
```jsx
import React, { useState, useEffect } from 'react';

const UserSessionInfo = () => {
    const [sessionData, setSessionData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchUserSession();
    }, []);

    const fetchUserSession = async () => {
        const token = localStorage.getItem('authToken');
        
        try {
            const response = await fetch('http://localhost:8081/auth/session', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            if (response.ok) {
                const data = await response.json();
                setSessionData(data);
                setError(null);
            } else if (response.status === 401) {
                setError('Session expired. Please log in again.');
                localStorage.removeItem('authToken');
                window.location.href = '/login';
            } else {
                setError('Failed to fetch session details');
            }
        } catch (err) {
            setError('Network error: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="loading">Loading session...</div>;
    if (error) return <div className="error">{error}</div>;
    if (!sessionData) return <div>No session data available</div>;

    return (
        <div className="user-session-info">
            <div className="session-header">
                <h2>Welcome, {sessionData.fullName}</h2>
                <span className={`role-badge ${sessionData.roleName.toLowerCase()}`}>
                    {sessionData.roleName}
                </span>
            </div>
            
            <div className="session-details-grid">
                <div className="detail-card">
                    <h4>User Information</h4>
                    <p><strong>Email:</strong> {sessionData.email}</p>
                    <p><strong>Status:</strong> 
                        <span className={`status-badge ${sessionData.status.toLowerCase()}`}>
                            {sessionData.status}
                        </span>
                    </p>
                    <p><strong>Auth Method:</strong> {sessionData.authMethod}</p>
                </div>
                
                <div className="detail-card">
                    <h4>Session Information</h4>
                    <p><strong>Login Time:</strong> 
                        {new Date(sessionData.loginTime).toLocaleString()}
                    </p>
                    <p><strong>User Agent:</strong> {sessionData.userAgent}</p>
                    <p><strong>IP Address:</strong> {sessionData.ipAddress}</p>
                </div>
                
                <div className="detail-card">
                    <h4>Account Information</h4>
                    <p><strong>Member Since:</strong> 
                        {new Date(sessionData.createdAt).toLocaleDateString()}
                    </p>
                    <p><strong>Last Updated:</strong> 
                        {new Date(sessionData.updatedAt).toLocaleDateString()}
                    </p>
                    <p><strong>Invite Status:</strong> {sessionData.inviteStatus}</p>
                </div>
            </div>
            
            <div className="session-actions">
                <button 
                    className="btn-primary"
                    onClick={() => refreshSession()}
                >
                    Refresh Session
                </button>
                <button 
                    className="btn-secondary"
                    onClick={() => logout()}
                >
                    Logout
                </button>
            </div>
        </div>
    );
};

const refreshSession = () => {
    fetchUserSession();
};

const logout = () => {
    localStorage.removeItem('authToken');
    window.location.href = '/login';
};

export default UserSessionInfo;
```

### **Vue.js Component Example**
```vue
<template>
    <div class="user-session-info">
        <div v-if="loading" class="loading">Loading session...</div>
        <div v-if="error" class="error">{{ error }}</div>
        
        <div v-if="!loading && !error && sessionData" class="session-content">
            <div class="session-header">
                <h2>Welcome, {{ sessionData.fullName }}</h2>
                <span :class="['role-badge', sessionData.roleName.toLowerCase()]">
                    {{ sessionData.roleName }}
                </span>
            </div>
            
            <div class="session-details-grid">
                <div class="detail-card">
                    <h4>User Information</h4>
                    <p><strong>Email:</strong> {{ sessionData.email }}</p>
                    <p><strong>Status:</strong> 
                        <span :class="['status-badge', sessionData.status.toLowerCase()]">
                            {{ sessionData.status }}
                        </span>
                    </p>
                    <p><strong>Auth Method:</strong> {{ sessionData.authMethod }}</p>
                </div>
                
                <div class="detail-card">
                    <h4>Session Information</h4>
                    <p><strong>Login Time:</strong> {{ formatDate(sessionData.loginTime) }}</p>
                    <p><strong>User Agent:</strong> {{ sessionData.userAgent }}</p>
                    <p><strong>IP Address:</strong> {{ sessionData.ipAddress }}</p>
                </div>
                
                <div class="detail-card">
                    <h4>Account Information</h4>
                    <p><strong>Member Since:</strong> {{ formatDate(sessionData.createdAt) }}</p>
                    <p><strong>Last Updated:</strong> {{ formatDate(sessionData.updatedAt) }}</p>
                    <p><strong>Invite Status:</strong> {{ sessionData.inviteStatus }}</p>
                </div>
            </div>
            
            <div class="session-actions">
                <button @click="refreshSession" class="btn-primary">
                    Refresh Session
                </button>
                <button @click="logout" class="btn-secondary">
                    Logout
                </button>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    name: 'UserSessionInfo',
    data() {
        return {
            sessionData: null,
            loading: true,
            error: null
        };
    },
    async mounted() {
        await this.fetchUserSession();
    },
    methods: {
        async fetchUserSession() {
            const token = localStorage.getItem('authToken');
            
            try {
                const response = await fetch('http://localhost:8081/auth/session', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                
                if (response.ok) {
                    this.sessionData = await response.json();
                    this.error = null;
                } else if (response.status === 401) {
                    this.error = 'Session expired. Please log in again.';
                    localStorage.removeItem('authToken');
                    this.$router.push('/login');
                } else {
                    this.error = 'Failed to fetch session details';
                }
            } catch (err) {
                this.error = 'Network error: ' + err.message;
            } finally {
                this.loading = false;
            }
        },
        
        formatDate(dateString) {
            return new Date(dateString).toLocaleString();
        },
        
        refreshSession() {
            this.fetchUserSession();
        },
        
        logout() {
            localStorage.removeItem('authToken');
            this.$router.push('/login');
        }
    }
};
</script>
```

## 🔧 **Error Handling Best Practices**

### **Frontend Error Handling**
```javascript
const handleSessionError = (response) => {
    switch (response.status) {
        case 401:
            // Token expired or invalid
            alert('Your session has expired. Please log in again.');
            localStorage.removeItem('authToken');
            window.location.href = '/login';
            break;
        case 403:
            // Insufficient permissions
            alert('You do not have permission to view session information.');
            break;
        case 500:
            // Server error
            alert('Server error occurred. Please try again later.');
            break;
        default:
            alert('An unexpected error occurred while fetching session.');
    }
};
```

## 📈 **Use Cases**

1. **User Dashboard**: Display current user information and session details
2. **Session Management**: Track user login times and session status
3. **User Profile**: Show user account information and activity
4. **Security Monitoring**: Monitor user sessions and access patterns
5. **Application State**: Determine user role and permissions for UI
6. **Session Refresh**: Check session validity and refresh if needed

## 🎯 **Key Features**

✅ **Complete User Info**: Returns all user details including ID, name, email, role  
✅ **Session Data**: Provides JWT token, login time, and session information  
✅ **Role-Based Access**: Both ADMIN and SUPERADMIN can access  
✅ **Security**: JWT authentication with proper token validation  
✅ **Real-time Data**: Returns current session state and timing  
✅ **Account Details**: Shows creation date, update date, and status  
✅ **Error Handling**: Robust error responses with clear messages

## 📝 **Related Endpoints**

- `POST /auth/login` - Login and get JWT token
- `POST /auth/logout` - Logout and invalidate session (if implemented)
- `GET /auth/user/{userId}` - Get user details by ID
- `POST /auth/accept-invite` - Accept invite and activate account

This session details API provides comprehensive user session management capabilities for your application! 🎉