#!/bin/bash

echo "🔍 DEBUGGING 403 FORBIDDEN ERROR"
echo "=================================="

# Configuration
AUTH_URL="http://localhost:8081"
GATEWAY_URL="http://localhost:8082"
ADMIN_EMAIL="admin@testmian.com"
ADMIN_PASSWORD="password123"

echo "Step 1: Check if services are running"
echo "====================================="

echo "Testing Authentication Service..."
AUTH_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$AUTH_URL/super-admin/ping" || echo "000")
echo "Auth Service Status: $AUTH_STATUS"

echo "Testing API Gateway..."
GATEWAY_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$GATEWAY_URL/actuator/health" || echo "000")
echo "Gateway Status: $GATEWAY_STATUS"

echo "Testing Quiz Service directly..."
QUIZ_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "http://localhost:8083/actuator/health" || echo "000")
echo "Quiz Service Status: $QUIZ_STATUS"

echo ""
echo "Step 2: Get JWT Token"
echo "====================="

LOGIN_RESPONSE=$(curl -s -X POST "$AUTH_URL/super-admin/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\": \"$ADMIN_EMAIL\", \"password\": \"$ADMIN_PASSWORD\"}")

echo "Login Response: $LOGIN_RESPONSE"

JWT_TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -z "$JWT_TOKEN" ]; then
    echo "❌ Failed to get JWT token"
    exit 1
fi

echo "✅ JWT Token: ${JWT_TOKEN:0:30}..."

echo ""
echo "Step 3: Test Quiz Questions API with detailed debugging"
echo "======================================================="

echo "Testing without Authorization header (should be 403)..."
NO_AUTH_RESPONSE=$(curl -s -i -X POST "$GATEWAY_URL/api/quizzes/1/questions" \
  -H "Content-Type: application/json" \
  -d '{"questionId": 2, "marks": 1.0}')

echo "Response Headers:"
echo "$NO_AUTH_RESPONSE" | head -10

echo ""
echo "Testing with Authorization header..."
WITH_AUTH_RESPONSE=$(curl -s -i -X POST "$GATEWAY_URL/api/quizzes/1/questions" \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"questionId": 2, "marks": 1.0}')

echo "Response Headers:"
echo "$WITH_AUTH_RESPONSE" | head -10

echo "Response Body:"
echo "$WITH_AUTH_RESPONSE" | tail -5

echo ""
echo "Step 4: Test direct quiz service (bypassing gateway)"
echo "===================================================="

echo "Testing direct service access..."
DIRECT_RESPONSE=$(curl -s -i -X POST "http://localhost:8083/api/quizzes/1/questions" \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"questionId": 2, "marks": 1.0}')

echo "Direct Service Response:"
echo "$DIRECT_RESPONSE" | head -10

echo ""
echo "Step 5: Check service registration in Eureka"
echo "==========================================="

EUREKA_STATUS=$(curl -s "http://localhost:8761/eureka/apps" | grep -c "quiz-service" || echo "0")
echo "Quiz Service instances in Eureka: $EUREKA_STATUS"

if [ "$EUREKA_STATUS" -eq "0" ]; then
    echo "⚠️ Quiz service not registered in Eureka!"
fi

echo ""
echo "Step 6: Test simple authenticated endpoint"
echo "=========================================="

echo "Testing simple quiz endpoint..."
SIMPLE_RESPONSE=$(curl -s -i -X GET "$GATEWAY_URL/api/quizzes" \
  -H "Authorization: Bearer $JWT_TOKEN")

echo "Simple Quiz Response:"
echo "$SIMPLE_RESPONSE" | head -10

echo ""
echo "🎉 Debug Complete!"
echo "=================="
echo "Check the results above to identify the issue:"
echo "- If services show 000: Service is not running"
echo "- If login fails: Authentication service issue"
echo "- If 403 with token: Check JWT validation or service routing"
echo "- If 404: Service routing issue"
echo "- If 500: Service internal error"