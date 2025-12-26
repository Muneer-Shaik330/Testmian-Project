# Quiz Microservices Architecture

A comprehensive microservices-based quiz application with service discovery, API gateway, monitoring, and containerization.

## 🏗️ Architecture Overview

```
┌─────────────────┐    ┌─────────────────┐
│   API Gateway   │────│   Eureka Server │
│     (8080)      │    │     (8761)      │
└─────────────────┘    └─────────────────┘
          │                       │
          │                       │
          ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│  My Quiz App    │    │ Quiz App Service│    │Access Control   │
│     (8083)      │    │     (8087)      │    │Service (8081)    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
          │                       │                       │
          ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│     MySQL       │    │     Kafka       │    │   Monitoring    │
│     (3306)      │    │     (9092)      │    │Stack (PLG)      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🚀 Services

### 1. **API Gateway** (Port: 8080)
- **Technology**: Spring Cloud Gateway
- **Purpose**: Single entry point for all client requests
- **Features**:
  - Load balancing across services
  - Route configuration for all microservices
  - Request/response filtering

### 2. **Eureka Server** (Port: 8761)
- **Technology**: Netflix Eureka
- **Purpose**: Service discovery and registration
- **Features**:
  - Service registration
  - Health monitoring
  - Load balancing support

### 3. **My Quiz App Service** (Port: 8083)
- **Technology**: Spring Boot 3.5.6, Java 21
- **Purpose**: Core quiz management functionality
- **Features**:
  - Quiz CRUD operations
  - Question management
  - Quiz attempts and scoring
  - Email notifications via Kafka
  - Database migrations with Flyway
  - Swagger API documentation
  - **Resilience4j Circuit Breaker**: Prevents cascading failures

### 4. **Quiz App Service** (Port: 8087)
- **Technology**: Spring Boot 3.5.6, Java 21
- **Purpose**: Additional quiz functionality
- **Features**:
  - Extended quiz operations
  - Analytics and reporting
  - User management
  - **Resilience4j Circuit Breaker**: Prevents cascading failures

### 5. **Quiz Access Control Service** (Port: 8081)
- **Technology**: Spring Boot 3.5.6, Java 21
- **Purpose**: Role-based access control and permissions
- **Features**:
  - User role management
  - Permission-based access control
  - Security policies
  - **Resilience4j Circuit Breaker**: Prevents cascading failures

## 🛠️ Technology Stack

### Core Technologies
- **Java**: 21
- **Spring Boot**: 3.5.6
- **Spring Cloud**: 2023.0.3
- **MySQL**: Local installation (not containerized)
- **Kafka**: For event-driven communication

### Monitoring & Observability
- **Prometheus**: Metrics collection

### Development Tools
- **Flyway**: Database migrations
- **WireMock**: API testing and mocking
- **Swagger/OpenAPI**: API documentation
- **Docker**: Containerization
- **Maven**: Build management
- **Resilience4j**: Circuit breaker, timeout, and retry patterns

## 📋 Prerequisites

- **Docker**: 28.3.2 or higher
- **Docker Compose**: v2.39.1 or higher
- **MySQL**: Local MySQL installation (8.0+)
- **Java**: 21 (for local development)
- **Maven**: 3.8+ (for local development)

## 🚀 Quick Start

### Option 1: Docker Compose (Recommended)

1. **Ensure MySQL is running locally**
   ```bash
   # Make sure MySQL is installed and running on your system
   # Default connection: localhost:3306 with root user
   ```

2. **Clone and navigate to the project directory**
   ```bash
   cd /path/to/your/project
   ```

3. **Start all services**
   ```bash
   docker-compose up --build
   ```

4. **Or run in background**
   ```bash
   docker-compose up -d --build
   ```

5. **Check service health**
   ```bash
   docker-compose ps
   ```

6. **View logs**
   ```bash
   docker-compose logs -f [service-name]
   ```

### Option 2: Local Development

1. **Ensure MySQL is running locally**
   ```bash
   # Make sure MySQL is installed and running on your system
   # Default connection: localhost:3306 with root user
   ```

2. **Start infrastructure services**
   ```bash
   docker-compose up kafka zookeeper eureka-server
   ```

3. **Start each service individually**
   ```bash
   # Terminal 1 - Quiz Service
   cd my_quiz_app/3rd-2/3rd/quiz-service
   mvn spring-boot:run

   # Terminal 2 - Quiz App Service
   cd quiz_app/quiz_app
   mvn spring-boot:run

   # Terminal 3 - Access Control Service
   cd "QuizAccessControl (SpringBoot)-MS"
   mvn spring-boot:run

   # Terminal 4 - API Gateway (when JAR is built)
   cd api-gateway
   mvn spring-boot:run
   ```

## 🌐 Service Endpoints

### API Gateway (Main Entry Point)
- **Base URL**: http://localhost:8080
- **My Quiz App**: http://localhost:8080/api/quiz/**
- **Quiz App Service**: http://localhost:8080/api/quiz-app/**
- **Access Control**: http://localhost:8080/api/access-control/**

### Direct Service Access
- **Eureka Dashboard**: http://localhost:8761
- **My Quiz App Service**: http://localhost:8083
- **Quiz App Service**: http://localhost:8087
- **Access Control**: http://localhost:8081

### Monitoring & Documentation
- **Swagger UI (My Quiz App Service)**: http://localhost:8083/swagger-ui.html
- **Prometheus**: http://localhost:9090
- **Postman Collection**: `my_quiz_app/3rd-2/3rd/quiz-service/src/main/resources/postman_collection.json`

## 🗄️ Database Configuration

### Shared Database Schema
- **Database**: `testmian_quiz_app`
- **Tables**: users, questions, quizzes, quiz_attempts, etc.
- **Migrations**: Handled by Flyway in each service

### Service-Specific Databases
- **Access Control**: `quiz_microservice_db`
- **Separate schemas** for different service domains

## 🔧 Configuration

### Environment Variables
```yaml
# Database (Local MySQL)
SPRING_DATASOURCE_URL: jdbc:mysql://host.docker.internal:3306/testmian_quiz_app
SPRING_DATASOURCE_USERNAME: root
SPRING_DATASOURCE_PASSWORD: pass

# Kafka
SPRING_KAFKA_BOOTSTRAP_SERVERS: kafka:29092

# Eureka
EUREKA_CLIENT_SERVICE_URL_DEFAULTZONE: http://eureka-server:8761/eureka/
```

### Key Configuration Files
- `docker-compose.yml`: Complete orchestration setup (uses local MySQL)
- `monitoring/prometheus.yml`: Metrics collection
- `api-gateway/src/main/resources/application.yml`: Gateway routing

## 🧪 Testing

### WireMock Integration Tests
```java
@SpringBootTest
public class ServiceIntegrationTest extends BaseIntegrationTest {
    // WireMock server available at port 8089
}
```

### Running Tests
```bash
# Run all tests
mvn test

# Run specific service tests
cd [service-directory]
mvn test
```

## 📊 Monitoring & Observability

### Prometheus Metrics
- Application health endpoints: `/actuator/health`
- Metrics endpoint: `/actuator/prometheus`
- Custom business metrics

### Logging
- Structured logging with correlation IDs

## 🔒 Security Features

### Authentication & Authorization
- JWT-based authentication
- Role-based access control (RBAC)
- Permission-based resource access

### API Security
- Request validation
- Rate limiting (configurable)
- CORS configuration

## 🛡️ Resilience & Fault Tolerance

### Circuit Breaker Pattern (Resilience4j)
- **Failure Rate Threshold**: 50% - Opens circuit when failure rate exceeds threshold
- **Recovery Time**: 5 seconds - Wait duration before attempting recovery
- **Sliding Window**: COUNT_BASED with size 5 - Monitors last 5 calls
- **Half-Open State**: 3 permitted calls - Gradual recovery testing
- **Timeout Protection**: 3 seconds - Prevents hanging requests
- **Retry Mechanism**: 3 attempts with 5-second intervals - Automatic failure recovery

### Health Monitoring
- Circuit breaker health indicators
- Service health endpoints (`/actuator/health`)
- Metrics collection via Prometheus

## 🚀 Deployment

### Production Deployment
```bash
# Build all services
docker-compose build

# Deploy with scaling
docker-compose up -d --scale my-quiz-app=3

# Update services
docker-compose pull && docker-compose up -d
```

### Health Checks
```bash
# Check service health
curl http://localhost:8080/actuator/health

# Check Eureka registry
curl http://localhost:8761/eureka/apps
```

## 🐛 Troubleshooting

### Common Issues

1. **Port conflicts**
   ```bash
   # Check port usage
   netstat -tulpn | grep :8080

   # Stop conflicting services
   sudo lsof -ti:8080 | xargs kill -9
   ```

2. **Database connection issues**
   ```bash
   # Check local MySQL service
   sudo systemctl status mysql

   # Verify database connectivity
   mysql -u root -p -e "SHOW DATABASES;"

   # Check if databases exist
   mysql -u root -p -e "SHOW DATABASES LIKE 'testmian_quiz_app';"
   mysql -u root -p -e "SHOW DATABASES LIKE 'quiz_microservice_db';"
   ```

3. **Service discovery issues**
   ```bash
   # Check Eureka dashboard
   open http://localhost:8761

   # Verify service registration
   curl http://localhost:8761/eureka/apps
   ```

### Logs and Debugging
```bash
# View all logs
docker-compose logs

# Follow specific service logs
docker-compose logs -f my-quiz-app

# Check container resource usage
docker stats
```

## 📈 Performance Optimization

### Database Optimization
- Connection pooling configured
- Indexes on frequently queried columns
- Query optimization with JPA

### Caching Strategy
- Redis integration (planned)
- Application-level caching
- Database query result caching

### Monitoring Alerts
- Service health alerts
- Performance threshold alerts
- Error rate monitoring

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make changes with tests
4. Submit a pull request

## 📝 API Documentation

### My Quiz App Service APIs
- `GET /api/quizzes` - List all quizzes
- `POST /api/quizzes` - Create new quiz
- `GET /api/quizzes/{id}` - Get quiz details
- `PUT /api/quizzes/{id}` - Update quiz
- `DELETE /api/quizzes/{id}` - Delete quiz

### Access Control APIs
- `GET /api/access-control/roles` - List user roles
- `POST /api/access-control/permissions` - Assign permissions
- `GET /api/access-control/users/{id}/permissions` - Get user permissions

## 🔄 CI/CD Pipeline

### Automated Testing
- Unit tests for all services
- Integration tests with WireMock
- End-to-end API tests

### Deployment Pipeline
- Docker image building
- Automated testing
- Rolling deployments
- Health checks validation

## 📞 Support

For issues and questions:
1. Check the troubleshooting section
2. Review service logs
3. Check Eureka service registry
4. Verify database connectivity

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

**Note**: This is a production-ready microservices architecture with comprehensive monitoring, testing, and deployment capabilities. All services are containerized and can be deployed using Docker Compose for easy local development and testing.