# 🧪 Postman Testing Guide for Microservices

## 📋 **Quick Setup Instructions**

### **1. Import Collection**
1. Open Postman
2. Click "Import" 
3. Select the `microservices_postman_collection.json` file
4. Collection will be imported as "Quiz App Microservices API"

### **2. Environment Variables**
Postman will automatically set:
- `baseUrl`: `http://localhost:8082` (API Gateway)
- `superAdminToken`: Will be set after login
- `quizId`, `candidateId`, `assignmentId`, `uniqueLink`: Will be stored automatically

## 🔄 **Testing Sequence (Step by Step)**

### **Step 1: Create Super Admin User**
```http
POST {{baseUrl}}/super-admin/create-user
```
**Request Body:**
```json
{
  "fullName": "Super Administrator",
  "email": "superadmin@quizapp.com",
  "password": "Admin123!",
  "role": "SUPERADMIN"
}
```

### **Step 2: Login to Get Token**
```http
POST {{baseUrl}}/auth/login
```
**Request Body:**
```json
{
  "email": "superadmin@quizapp.com",
  "password": "Admin123!",
  "deviceInfo": "Postman Test",
  "ipAddress": "127.0.0.1"
}
```
**Result:** Token automatically stored as `{{superAdminToken}}`

### **Step 3: Create Candidates**
```http
POST {{baseUrl}}/api/candidates/create
?email=candidate1@quizapp.com&fullName=John Doe
```
**Alternative: Batch Creation**
```http
POST {{baseUrl}}/api/candidates/batch-create
```
**Request Body:**
```json
{
  "fullName": "Batch Candidate",
  "emails": ["candidate2@quizapp.com", "candidate3@quizapp.com"]
}
```

### **Step 4: Create Quiz**
```http
POST {{baseUrl}}/api/quiz
```
**Request Body:**
```json
{
  "title": "Java Programming Quiz",
  "description": "Test your Java programming knowledge",
  "durationMinutes": 60,
  "difficulty": "MEDIUM",
  "isActive": true
}
```
**Result:** Quiz ID automatically stored as `{{quizId}}`

### **Step 5: Add Questions to Quiz**
```http
POST {{baseUrl}}/api/quizzes/{{quizId}}/questions
```
**Request Body:**
```json
{
  "quizId": {{quizId}},
  "questionId": 1,
  "marks": 1.0
}
```

### **Step 6: Create Assignment**
```http
POST {{baseUrl}}/api/assignments
?quizId={{quizId}}&candidateId={{candidateId}}&assignedBy=1
```
**Result:** Assignment ID and unique link automatically stored

## 📊 **Test Data Examples**

### **Quiz Creation Examples**
```json
{
  "title": "Java Programming Basics",
  "description": "Fundamental Java concepts",
  "durationMinutes": 45,
  "difficulty": "EASY",
  "isActive": true
}
```

```json
{
  "title": "Advanced Database Design",
  "description": "Complex database architecture",
  "durationMinutes": 120,
  "difficulty": "HARD",
  "isActive": true
}
```

### **Candidate Creation Examples**
```
POST /api/candidates/create?email=alice.smith@company.com&fullName=Alice Smith
POST /api/candidates/create?email=bob.johnson@company.com&fullName=Bob Johnson  
POST /api/candidates/create?email=charlie.brown@company.com&fullName=Charlie Brown
```

## 🔍 **Expected Responses**

### **Success Response (200)**
```json
{
  "message": "User created successfully",
  "role": "CANDIDATE",
  "magicToken": "abc123def456...",
  "expiresAt": "2025-11-17T14:02:48"
}
```

### **Quiz Response**
```json
{
  "quizId": 1,
  "title": "Java Programming Quiz",
  "description": "Test your Java programming knowledge",
  "durationMinutes": 60,
  "difficulty": "MEDIUM",
  "isActive": true,
  "createdAt": "2025-11-10T14:02:48"
}
```

### **Assignment Response**
```json
{
  "assignmentId": 1,
  "quizId": 1,
  "candidateId": 1,
  "uniqueLink": "quiz-abc123def456...",
  "expiresAt": "2025-11-17T14:02:48",
  "status": "ASSIGNED",
  "assignedAt": "2025-11-10T14:02:48"
}
```

## 🚨 **Troubleshooting**

### **404 Not Found**
- Check if all services are running
- Verify API Gateway is on port 8082
- Ensure Eureka Server is running

### **401 Unauthorized**
- Token expired, re-login to get new token
- Check token format: `Bearer <token>`

### **403 Forbidden**
- Insufficient permissions
- Ensure you're using SUPERADMIN token

### **500 Internal Server Error**
- Check service logs for detailed errors
- Verify database connections
- Ensure all databases are created

## 📱 **Mobile Testing (If applicable)**
All endpoints are accessible from mobile apps:
- Authentication: `http://your-server:8082/api/auth/**`
- Candidates: `http://your-server:8082/api/candidates/**`
- Quizzes: `http://your-server:8082/api/quiz/**`
- Assignments: `http://your-server:8082/api/assignments/**`

## 🔐 **Security Notes**
- Always use HTTPS in production
- JWT tokens expire in 24 hours
- Magic links for candidates expire in 7 days
- All admin operations require SUPERADMIN role