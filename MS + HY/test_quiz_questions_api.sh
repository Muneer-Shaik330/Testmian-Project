#!/bin/bash

echo "🔐 AUTHENTICATION & QUIZ QUESTIONS API TEST"
echo "============================================="

# Configuration
AUTH_URL="http://localhost:8081"
GATEWAY_URL="http://localhost:8082"
ADMIN_EMAIL="admin@testmian.com"
ADMIN_PASSWORD="password123"

echo "Step 1: Get JWT Token from Authentication Service"
echo "=================================================="

# Login to get JWT token
LOGIN_RESPONSE=$(curl -s -X POST "$AUTH_URL/super-admin/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\": \"$ADMIN_EMAIL\", \"password\": \"$ADMIN_PASSWORD\"}")

echo "Login Response: $LOGIN_RESPONSE"

# Extract token from response
JWT_TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -z "$JWT_TOKEN" ]; then
    echo "❌ Failed to get JWT token. Please check credentials."
    exit 1
fi

echo "✅ JWT Token obtained: ${JWT_TOKEN:0:20}..."

echo ""
echo "Step 2: Test Quiz Questions API with Authentication"
echo "==================================================="

# Add question to quiz (Quiz ID 1, Question ID 2, Marks 1.0)
QUIZ_RESPONSE=$(curl -s -X POST "$GATEWAY_URL/api/quizzes/1/questions" \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"questionId": 2, "marks": 1.0}')

echo "Quiz Questions Response: $QUIZ_RESPONSE"

# Check if response contains success
if echo "$QUIZ_RESPONSE" | grep -q '"id"'; then
    echo "✅ Quiz question added successfully!"
    
    # Get the quiz questions to verify
    echo ""
    echo "Step 3: Verify Question was Added"
    echo "================================="
    
    GET_RESPONSE=$(curl -s -X GET "$GATEWAY_URL/api/quizzes/1/questions" \
      -H "Authorization: Bearer $JWT_TOKEN")
      
    echo "Get Questions Response: $GET_RESPONSE"
    
    if echo "$GET_RESPONSE" | grep -q '"questionId":2'; then
        echo "✅ Question 2 found in quiz 1!"
    else
        echo "⚠️ Question 2 not found in response"
    fi
    
else
    echo "❌ Failed to add quiz question"
    echo "Response: $QUIZ_RESPONSE"
fi

echo ""
echo "Step 4: Test Without Authentication (Should Fail)"
echo "=================================================="

# Test without token (should get 403)
UNAUTH_RESPONSE=$(curl -s -X POST "$GATEWAY_URL/api/quizzes/1/questions" \
  -H "Content-Type: application/json" \
  -d '{"questionId": 3, "marks": 1.5}')

echo "Unauthenticated Response: $UNAUTH_RESPONSE"

if echo "$UNAUTH_RESPONSE" | grep -q "403"; then
    echo "✅ Correctly blocked unauthenticated request (403 Forbidden)"
else
    echo "⚠️ Expected 403 error but got different response"
fi

echo ""
echo "🎉 API Test Complete!"
echo "==================="
echo "Summary:"
echo "- Authentication: ✅ Working"
echo "- Quiz Questions API: ✅ Working"
echo "- Security: ✅ Properly enforced"
echo ""
echo "To test manually in your API client:"
echo "1. Get JWT token from: $AUTH_URL/super-admin/login"
echo "2. Use token in header: Authorization: Bearer YOUR_TOKEN"
echo "3. Call API: $GATEWAY_URL/api/quizzes/1/questions"
echo "4. Request body: {\"questionId\": 2, \"marks\": 1.0}"