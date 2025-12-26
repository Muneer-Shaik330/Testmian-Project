# Postman Collection Setup Guide

## 🚀 How to Use the Authentication & Question Bank Postman Collection

### Step 1: Import Collection
1. Open Postman
2. Click **Import** button
3. Select the `authentication_and_question_bank_postman_collection.json` file
4. The collection will be imported with all endpoints

### Step 2: Configure Environment Variables

#### Recommended Environment Setup:
1. **Create New Environment** in Postman:
   - Go to **Environments** → **Create Environment**
   - Name: `Quiz Microservices Local`

2. **Set Environment Variables**:
   ```
   baseUrl: http://localhost:8081
   candidateToken: <leave empty>
   adminToken: <leave empty>
   superAdminToken: <leave empty>
   questionId: 1
   categoryId: 1
   difficultyId: 1
   questionTypeId: 1
   ```

### Step 3: Authentication Flow

#### For Testing (Follow this order):

1. **Register Super Admin First**:
   ```bash
   # Use the "1. User Registration" endpoint with:
   {
     "email": "superadmin@example.com",
     "password": "SuperAdmin123!",
     "role": "SUPERADMIN",
     "name": "Super Admin"
   }
   ```

2. **Login as Super Admin**:
   ```bash
   # Use the "2. User Login" endpoint
   # Copy the token from response and set it as {{superAdminToken}}
   ```

3. **Create Admin User** (if needed):
   ```bash
   # Use "5. Create User (Super Admin)" endpoint
   # This will set up an admin for question management
   ```

4. **Login as Admin**:
   ```bash
   # Use "2. User Login" with admin credentials
   # Copy the token and set as {{adminToken}}
   ```

### Step 4: Question Management Testing

#### Basic Workflow:
1. **Create Categories** (Required first)
2. **Create Difficulty Levels** (Required first)
3. **Create Question Types** (Required first)
4. **Create Questions**
5. **Import Questions** (Optional - via Excel file)

### Step 5: Testing Inter-Service Communication

The collection includes endpoints that simulate how other microservices communicate with the question bank service:

- **Batch Get Questions**: Used by quiz attempt service
- **Get Question Options**: Used by quiz attempt service  
- **Validate Option**: Used by quiz attempt service

### 🔐 Authentication Requirements

| Endpoint Category | Required Role | Token Variable |
|------------------|---------------|----------------|
| Authentication | None | - |
| Super Admin | SUPERADMIN | {{superAdminToken}} |
| Question Management | ADMIN/SUPERADMIN | {{adminToken}} |
| Categories | ADMIN/SUPERADMIN | {{adminToken}} |
| Difficulties | ADMIN/SUPERADMIN | {{adminToken}} |
| Question Types | ADMIN/SUPERADMIN | {{adminToken}} |

### 📋 Sample Test Data

#### User Registration:
```json
{
  "email": "candidate@example.com",
  "password": "Password123!",
  "role": "CANDIDATE",
  "name": "John Candidate"
}
```

#### Create Category:
```json
{
  "categoryName": "Java Programming",
  "description": "Questions related to Java programming"
}
```

#### Create Candidate:
```bash
# URL Parameters (not JSON body):
# ?email=candidate@example.com&fullName=John%20Candidate

# Authentication: Use either {{adminToken}} or {{superAdminToken}}
```

#### Batch Create Candidates:
```json
{
  "candidates": [
    {
      "email": "candidate1@example.com",
      "name": "Candidate One",
      "role": "CANDIDATE"
    },
    {
      "email": "candidate2@example.com",
      "name": "Candidate Two",
      "role": "CANDIDATE"
    }
  ]
}
```

#### Create Question:
```json
{
  "questionText": "What is the capital of France?",
  "category": {"categoryId": 1},
  "questionType": {"questionTypeId": 1},
  "difficulty": {"difficultyId": 1},
  "isActive": true
}
```

### 🛠️ Troubleshooting

#### Common Issues:

1. **401 Unauthorized**:
   - Check if you've logged in and set the token variable
   - Ensure your token hasn't expired

2. **403 Forbidden**:
   - Your user doesn't have the required role
   - Make sure you're using the correct token (admin vs super admin)

3. **400 Bad Request**:
   - Check the JSON payload format
   - Ensure required fields are provided

4. **404 Not Found**:
   - Verify the baseUrl is set to `http://localhost:8081`
   - Check if the service is running on port 8081

### 🎯 Testing Tips

1. **Start with Authentication**: Always test login first to get tokens
2. **Create Master Data**: Set up categories, difficulties, and question types first
3. **Test CRUD Operations**: Create, Read, Update, Delete each entity type
4. **Test Inter-Service APIs**: Use batch endpoints to test microservice communication
5. **Import Functionality**: Test the Excel import feature with sample data

### 📊 Expected Response Formats

#### Successful Login:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "userId": 1,
  "role": "ADMIN",
  "message": "Login successful"
}
```

#### Successful Question Creation:
```json
{
  "questionId": 1,
  "questionText": "What is the capital of France?",
  "categoryId": 1,
  "questionTypeId": 1,
  "difficultyId": 1,
  "marks": 1.0,
  "isActive": true
}
```

### 🔄 Next Steps

After testing the authentication and question bank APIs:

1. **Import this collection into Postman**
2. **Set up the environment variables**
3. **Follow the authentication flow**
4. **Test all CRUD operations**
5. **Use the inter-service communication endpoints**

The collection provides comprehensive coverage of all available endpoints in the authentication and question bank microservices!