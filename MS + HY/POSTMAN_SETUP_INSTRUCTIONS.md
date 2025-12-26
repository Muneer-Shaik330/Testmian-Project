# Postman Collection Setup Instructions

## 🎯 Issue: Request Bodies Not Visible

The API collection has request bodies, but they might not be immediately visible. Here's how to access them:

## 📋 Step-by-Step Setup

### 1. Import Collection
1. Open Postman
2. Click "Import" button
3. Upload `quiz_service_complete_api_collection.json`
4. Collection will appear in your left sidebar

### 2. Set Variables (IMPORTANT!)
1. Click on the collection name to open it
2. Click "Variables" tab
3. Update these variables:
   - `baseUrl`: `http://localhost:8082` (or your quiz service URL)
   - `adminToken`: `YOUR_JWT_TOKEN_HERE` (replace with actual JWT token)

### 3. Access Request Bodies
For each API endpoint:

**Protected Endpoints (Create Quiz, Add Questions, etc.):**
1. Click on the API request
2. Go to "Headers" tab - you'll see Authorization header
3. Go to "Body" tab - click "raw" radio button
4. You'll see the JSON request body

**Public Endpoints:**
1. Click on the API request
2. Click "Body" tab
3. Select appropriate format (JSON or form-data)

## 📝 Request Bodies Examples

### Create Quiz (POST /api/quizzes)
**Headers:** Authorization: Bearer {{adminToken}}
**Body (Raw JSON):**
```json
{
    "title": "Java Programming Quiz",
    "description": "A comprehensive quiz on Java programming fundamentals",
    "durationMinutes": 60,
    "difficultyId": 2,
    "isActive": true
}
```

### Add Question to Quiz (POST /api/quizzes/1/questions)
**Headers:** Authorization: Bearer {{adminToken}}
**Body (Raw JSON):**
```json
{
    "quizId": 1,
    "questionId": 1,
    "marks": 10.0
}
```

### Create Assignment (POST /api/assignments)
**Body (x-www-form-urlencoded):**
- quizId: 1
- candidateId: 1
- assignedBy: 1

### Update Quiz (PUT /api/quizzes/1)
**Headers:** Authorization: Bearer {{adminToken}}
**Body (Raw JSON):**
```json
{
    "quizId": 1,
    "title": "Updated Java Programming Quiz",
    "description": "Updated comprehensive quiz on Java programming fundamentals",
    "durationMinutes": 90,
    "difficultyId": 3,
    "isActive": true
}
```

## 🔧 Troubleshooting

### If Request Body Doesn't Appear:
1. Check if you're in the correct tab (Body tab)
2. Make sure "raw" or "urlencoded" is selected
3. Refresh Postman and re-import collection
4. Check if collection loaded properly

### If JWT Token Issues:
1. Get a valid JWT token from authentication service
2. Update the `adminToken` variable
3. Save the collection

### If 401 Unauthorized:
- Verify your JWT token is valid
- Check if service is running on correct port
- Ensure token has proper permissions

## 🚀 Quick Test Flow

1. **Start with Public Endpoints:**
   - GET /api/quizzes (no auth needed)
   - GET /api/assignments/1 (no auth needed)

2. **Test Protected Endpoints:**
   - Update `adminToken` variable first
   - POST /api/quizzes (create quiz)
   - POST /api/quizzes/1/questions (add questions)

3. **Test Assignment Flow:**
   - POST /api/assignments (create assignment)
   - GET /api/assignments/validate/1 (validate assignment)

## 📊 Quick API Reference

| Endpoint | Method | Auth | Body Type |
|----------|--------|------|-----------|
| `/api/quizzes` | POST | JWT | JSON |
| `/api/quizzes/1` | PUT | JWT | JSON |
| `/api/quizzes/1/questions` | POST | JWT | JSON |
| `/api/quizzes/1/questions/1` | PUT | JWT | JSON |
| `/api/assignments` | POST | None | Form Data |
| `/api/assignments/1/status` | PUT | None | Form Data |
| `/api/quizzes` | GET | None | None |
| `/api/assignments/1` | GET | None | None |

All request bodies are pre-configured and ready to use once you set up the variables!