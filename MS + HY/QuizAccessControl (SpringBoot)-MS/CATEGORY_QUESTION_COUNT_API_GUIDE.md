# Category Question Count API Guide

## Overview
This API endpoint provides the count of questions per category and is accessible only to ADMIN and SUPERADMIN roles.

## Endpoint Details

### GET /api/questions/count-by-category

**Description**: Get question count by category for admin/superadmin access

**Access Control**: 
- Requires ADMIN or SUPERADMIN role
- JWT token authentication required

**Request Headers**:
```
Authorization: Bearer <your-jwt-token>
Content-Type: application/json
```

**Response Format**:
```json
[
  {
    "categoryId": 1,
    "categoryName": "Mathematics",
    "questionCount": 25
  },
  {
    "categoryId": 2,
    "categoryName": "Science",
    "questionCount": 30
  },
  {
    "categoryId": 3,
    "categoryName": "English",
    "questionCount": 15
  }
]
```

**Error Responses**:
- `401 Unauthorized`: Invalid or missing JWT token
- `403 Forbidden`: User doesn't have ADMIN or SUPERADMIN role
- `500 Internal Server Error`: Server error while fetching data

## Testing with Postman

### Step 1: Get Authentication Token
First, login with admin credentials to get JWT token:
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "admin123"
}
```

### Step 2: Test the Category Question Count API
1. Create a new GET request
2. URL: `http://localhost:8080/api/questions/count-by-category`
3. Add Authorization header with the JWT token from step 1
4. Send the request

### Expected Response (Success):
```json
[
  {
    "categoryId": 1,
    "categoryName": "Mathematics",
    "questionCount": 10
  },
  {
    "categoryId": 2,
    "categoryName": "Science",
    "questionCount": 25
  }
]
```

### Expected Response (Unauthorized - 401):
```json
{
  "timestamp": "2025-11-17T20:40:00.000Z",
  "status": 401,
  "error": "Unauthorized",
  "message": "Full authentication is required to access this resource",
  "path": "/api/questions/count-by-category"
}
```

### Expected Response (Forbidden - 403):
```json
{
  "timestamp": "2025-11-17T20:40:00.000Z",
  "status": 403,
  "error": "Forbidden",
  "message": "Access is denied",
  "path": "/api/questions/count-by-category"
}
```

## Implementation Details

### Files Modified:
1. **CategoryQuestionCountDTO.java** - New DTO class for response
2. **QuestionRepository.java** - Added query methods for counting questions by category
3. **QuestionService.java** - Added logic to get question counts by category
4. **QuestionController.java** - Added new endpoint with security restrictions

### Key Features:
- Only active (non-deleted) questions are counted
- Categories with zero questions are included in the response
- Results are sorted alphabetically by category name
- Comprehensive error handling
- Role-based access control (ADMIN/SUPERADMIN only)

## Usage Examples

### Frontend Integration:
```javascript
// React example
const fetchCategoryCounts = async () => {
  try {
    const response = await fetch('/api/questions/count-by-category', {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (response.ok) {
      const data = await response.json();
      console.log('Category Question Counts:', data);
      // Display in admin dashboard
    } else {
      console.error('Failed to fetch category counts');
    }
  } catch (error) {
    console.error('Error:', error);
  }
};
```

### cURL Example:
```bash
curl -X GET "http://localhost:8080/api/questions/count-by-category" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json"
```

## Security Considerations
- Endpoint is protected with JWT authentication
- Role-based access control prevents unauthorized access
- Only ADMIN and SUPERADMIN roles can access this endpoint
- All database queries are parameterized to prevent SQL injection
- Error responses don't expose sensitive system information