# Local Development Setup Guide

## 🛠️ **Quick Start**

### **Step 1: Set Up Your Local MySQL Database**

1. **Start MySQL** (if not already running on your system)
2. **Create the database and import schema:**
   ```sql
   -- Open MySQL command line or your preferred MySQL client
   -- Run these commands:
   
   CREATE DATABASE auth_question_bank_db;
   USE auth_question_bank_db;
   
   -- Copy and paste the content from databases/auth_question_bank_schema.sql
   -- OR run: SOURCE path/to/databases/auth_question_bank_schema.sql;
   ```

### **Step 2: Verify Database Setup**

```sql
-- Verify tables were created
SHOW TABLES;

-- Check data was inserted
SELECT COUNT(*) FROM roles;
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM questions;
```

### **Step 3: Run the Service**

1. **Navigate to the Auth Service directory:**
   ```
   cd "QuizAccessControl (SpringBoot)-MS"
   ```

2. **Run the service:**
   ```bash
   mvn spring-boot:run
   ```
   
   OR if you have Java 17+ and Maven:
   ```bash
   ./mvnw spring-boot:run
   ```

### **Step 4: Verify Service is Running**

- **Service URL:** http://localhost:8081
- **Health Check:** http://localhost:8081/actuator/health (if actuator is enabled)
- **API Endpoints:** http://localhost:8081/api/users/validate?userId=1

## 🔧 **Configuration**

### **Database Connection**
- **Host:** localhost:3306
- **Database:** auth_question_bank_db
- **Username:** root
- **Password:** pass

### **Service Configuration**
- **Port:** 8081
- **Eureka Server:** http://localhost:8761/eureka/ (for service discovery)
- **Kafka:** localhost:9092 (for messaging)

## 📋 **Required Dependencies**

Make sure these are running on your system:
1. ✅ **MySQL** (localhost:3306)
2. ✅ **Maven** (for building the project)
3. ✅ **Java 17+** (for Spring Boot 3.x)

## 🚨 **Troubleshooting**

### **Common Issues:**

1. **Database Connection Error:**
   - Ensure MySQL is running on port 3306
   - Check username/password in application.properties
   - Verify database `auth_question_bank_db` exists

2. **Port Already in Use:**
   - Change `server.port=8081` to another port in application.properties
   - Or stop the service using port 8081

3. **MySQL Access Denied:**
   - Ensure MySQL user 'root' has password 'pass' or update application.properties
   - Check MySQL user permissions

4. **Table Doesn't Exist:**
   - Run the database schema from `databases/auth_question_bank_schema.sql`
   - Ensure you're in the correct database: `USE auth_question_bank_db;`

## 🎯 **Next Steps**

Once this service is running successfully:
1. Set up the Quiz Creation Service (port 8083)
2. Set up the Quiz Attempt Service (port 8084)
3. Run the API Gateway (port 8080)
4. Run the Eureka Server (port 8761)

## 📞 **Support**

If you encounter any issues:
1. Check the console logs for detailed error messages
2. Verify all prerequisites are installed
3. Ensure database schema is properly imported