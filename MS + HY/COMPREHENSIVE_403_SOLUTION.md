# 🚨 **COMPREHENSIVE 403 FORBIDDEN SOLUTION**

## 🔍 **If You Have Valid JWT Token and Still Get 403**

This suggests one of these issues:
1. **JWT Token not reaching the quiz service** (routing issue)
2. **JWT Token validation failing** (token expired/authority mismatch)
3. **Service not registered** in Eureka
4. **Database connectivity issue** preventing service startup

## 🛠️ **Solution 1: Temporary Public Endpoint (Quick Test)**

### **Step 1: Make Quiz Questions Endpoint Temporarily Public**
Update SecurityConfig to allow public access:

```java
// Temporarily add this to SecurityConfig.java
.authorizeHttpRequests(auth -> auth
    // ... existing code ...
    .requestMatchers("/api/quizzes/**").permitAll()  // TEMPORARY: Allow all
    .requestMatchers("/api/assignments/**").authenticated()
    // ... rest of code
)
```

### **Step 2: Test Without JWT Token**
```bash
# Test without authentication (should work now)
curl -X POST "http://localhost:8082/api/quizzes/1/questions" \
  -H "Content-Type: application/json" \
  -d '{"questionId": 2, "marks": 1.0}'
```

**If this works:** ✅ JWT/Authorization issue  
**If this fails:** ❌ Service routing or service startup issue

## 🛠️ **Solution 2: Check Service Status & Logs**

### **Step 1: Verify All Services Are Running**
```bash
# Check all service ports
curl -s "http://localhost:8761/eureka/apps" | grep -o "QUIZ-ACCESS-CTRL" | head -1
curl -s "http://localhost:8761/eureka/apps" | grep -o "QUIZ-SERVICE" | head -1
```

### **Step 2: Check Service Health**
```bash
# Test service health endpoints
curl -s "http://localhost:8081/actuator/health"
curl -s "http://localhost:8082/actuator/health" 
curl -s "http://localhost:8083/actuator/health"
```

### **Step 3: Check Quiz Service Logs**
Look for errors in Quiz Service startup:
- Database connection errors
- Entity mapping errors
- JWT configuration errors
- Port binding errors

## 🛠️ **Solution 3: Test Direct Service Access**

### **Step 1: Test Quiz Service Directly (Bypass Gateway)**
```bash
# Get JWT token first
curl -X POST "http://localhost:8081/super-admin/login" \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@testmian.com", "password": "password123"}'

# Test direct service access
curl -X POST "http://localhost:8083/api/quizzes/1/questions" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"questionId": 2, "marks": 1.0}'
```

**If direct access works:** ✅ Gateway routing issue  
**If direct access fails:** ❌ Quiz service internal issue

## 🛠️ **Solution 4: Check JWT Token Format**

### **Step 1: Decode Your JWT Token**
Use jwt.io to decode your token and verify:
- **Header:** Should contain `"typ":"JWT"`
- **Payload:** Should contain user role and other claims
- **Signature:** Should be valid

### **Step 2: Check Token Expiration**
```bash
# Decode JWT payload (Linux/Mac)
echo "YOUR_JWT_TOKEN_HERE" | cut -d. -f2 | base64 -d | jq .

# If token is expired, get a new one
curl -X POST "http://localhost:8081/super-admin/login" \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@testmian.com", "password": "password123"}'
```

## 🛠️ **Solution 5: Database Connectivity Check**

### **Step 1: Verify Database Connection**
```bash
# Test MySQL connection
mysql -u root -p -e "USE quiz_creation_assignment_db; SELECT COUNT(*) FROM quizzes;"
```

### **Step 2: Check Quiz Service Database Logs**
Look for:
- `HikariPool-1 - Starting...`
- `HikariPool-1 - Start completed`
- Connection timeout errors
- Authentication errors

## 🛠️ **Solution 6: Eureka Service Discovery Issue**

### **Step 1: Check Service Registration**
```bash
# List all registered services
curl -s "http://localhost:8761/eureka/apps" | grep -A1 -B1 "QUIZ-SERVICE"

# Check if quiz service is UP status
curl -s "http://localhost:8761/eureka/apps/QUIZ-SERVICE" | grep "status" | head -1
```

### **Step 2: Test Gateway-to-Service Communication**
```bash
# Test internal service discovery
curl -s "http://localhost:8082/actuator/canonicalName" 
curl -s "http://localhost:8082/actuator/routes"  | grep quiz
```

## 🔧 **Quick Diagnostic Commands**

### **Run Debug Script**
```bash
chmod +x debug_403_forbidden.sh
./debug_403_forbidden.sh
```

### **Check Service Logs**
```bash
# Check quiz service logs for errors
tail -f /path/to/quiz-service/logs/application.log

# Look for:
# - "Tomcat started on port 8083"
# - "QuizServiceApplication started"
# - Database connection errors
# - Entity mapping errors
```

### **Test Individual Components**
```bash
# 1. Test Authentication Service
curl -X POST "http://localhost:8081/super-admin/login" \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@testmian.com", "password": "password123"}'

# 2. Test Gateway Health
curl -s "http://localhost:8082/actuator/health"

# 3. Test Quiz Service Health (Direct)
curl -s "http://localhost:8083/actuator/health"

# 4. Test Simple Quiz Endpoint
curl -s "http://localhost:8082/api/quizzes" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 🎯 **Most Likely Causes & Fixes**

### **Cause 1: Quiz Service Not Starting Properly**
**Check:** Look for startup errors in quiz service logs
**Fix:** Ensure database exists and is accessible

### **Cause 2: Service Not Registered in Eureka**
**Check:** `curl -s "http://localhost:8761/eureka/apps" | grep "QUIZ-SERVICE"`
**Fix:** Restart quiz service, check eureka.client properties

### **Cause 3: JWT Token Expired**
**Check:** Decode token and check `exp` field
**Fix:** Get fresh token from authentication service

### **Cause 4: Database Schema Issue**
**Check:** Ensure `quiz_creation_assignment_db` exists with correct tables
**Fix:** Run the database creation script again

### **Cause 5: Port Binding Issue**
**Check:** `netstat -tulpn | grep 8083`
**Fix:** Check if port is already in use

## ✅ **Expected Results After Fix**

**Services Running:**
- ✅ Authentication Service: Port 8081
- ✅ API Gateway: Port 8082  
- ✅ Quiz Service: Port 8083
- ✅ Eureka Server: Port 8761

**Database Created:**
- ✅ `auth_question_bank_db` with users, questions, etc.
- ✅ `quiz_creation_assignment_db` with quizzes, assignments, etc.

**API Working:**
```bash
# Should return 200 with quiz data
curl "http://localhost:8082/api/quizzes" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 🆘 **Emergency Fix: Disable Security Temporarily**

If you need to test functionality quickly:

```java
// In SecurityConfig.java, replace:
// .requestMatchers("/api/quizzes/**").authenticated()
.with:
.requestMatchers("/api/quizzes/**").permitAll()

// Then test:
curl -X POST "http://localhost:8082/api/quizzes/1/questions" \
  -H "Content-Type: application/json" \
  -d '{"questionId": 2, "marks": 1.0}'
```

**Remember to re-enable security after testing!**

## 📝 **Next Steps**

1. **Run the debug script** to identify the exact issue
2. **Check service logs** for startup errors
3. **Test direct service access** to isolate the problem
4. **Follow the appropriate solution** based on the diagnosis

The 403 error with valid JWT is usually a service routing or startup issue. Let me know what the debug script shows! 🚀