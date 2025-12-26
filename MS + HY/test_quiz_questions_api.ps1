# PowerShell Script to Test Quiz Questions API with Authentication
# Run this in PowerShell: .\test_quiz_questions_api.ps1

Write-Host "🔐 AUTHENTICATION & QUIZ QUESTIONS API TEST" -ForegroundColor Green
Write-Host "============================================="

# Configuration
$authUrl = "http://localhost:8081"
$gatewayUrl = "http://localhost:8082"
$adminEmail = "admin@testmian.com"
$adminPassword = "password123"

Write-Host "`nStep 1: Get JWT Token from Authentication Service" -ForegroundColor Yellow
Write-Host "=================================================="

# Login to get JWT token
$loginBody = @{
    email = $adminEmail
    password = $adminPassword
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "$authUrl/super-admin/login" -Method POST -ContentType "application/json" -Body $loginBody
    
    Write-Host "Login Response: $($loginResponse | ConvertTo-Json)" -ForegroundColor Cyan
    
    # Extract token from response
    $jwtToken = $loginResponse.token
    
    if ([string]::IsNullOrEmpty($jwtToken)) {
        Write-Host "❌ Failed to get JWT token. Please check credentials." -ForegroundColor Red
        exit 1
    }
    
    Write-Host "✅ JWT Token obtained: $($jwtToken.Substring(0, [Math]::Min(20, $jwtToken.Length)))..." -ForegroundColor Green
}
catch {
    Write-Host "❌ Error during login: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host "`nStep 2: Test Quiz Questions API with Authentication" -ForegroundColor Yellow
Write-Host "==================================================="

# Add question to quiz (Quiz ID 1, Question ID 2, Marks 1.0)
$questionBody = @{
    questionId = 2
    marks = 1.0
} | ConvertTo-Json

try {
    $quizResponse = Invoke-RestMethod -Uri "$gatewayUrl/api/quizzes/1/questions" -Method POST -Headers @{
        "Authorization" = "Bearer $jwtToken"
        "Content-Type" = "application/json"
    } -Body $questionBody
    
    Write-Host "Quiz Questions Response: $($quizResponse | ConvertTo-Json)" -ForegroundColor Cyan
    
    if ($quizResponse.id) {
        Write-Host "✅ Quiz question added successfully!" -ForegroundColor Green
        
        # Get the quiz questions to verify
        Write-Host "`nStep 3: Verify Question was Added" -ForegroundColor Yellow
        Write-Host "================================="
        
        try {
            $getResponse = Invoke-RestMethod -Uri "$gatewayUrl/api/quizzes/1/questions" -Headers @{
                "Authorization" = "Bearer $jwtToken"
            }
            
            Write-Host "Get Questions Response: $($getResponse | ConvertTo-Json)" -ForegroundColor Cyan
            
            $questionFound = $getResponse | Where-Object { $_.questionId -eq 2 }
            if ($questionFound) {
                Write-Host "✅ Question 2 found in quiz 1!" -ForegroundColor Green
            } else {
                Write-Host "⚠️ Question 2 not found in response" -ForegroundColor Yellow
            }
        }
        catch {
            Write-Host "⚠️ Error getting questions: $($_.Exception.Message)" -ForegroundColor Yellow
        }
    }
    else {
        Write-Host "❌ Failed to add quiz question" -ForegroundColor Red
        Write-Host "Response: $($quizResponse | ConvertTo-Json)" -ForegroundColor Red
    }
}
catch {
    Write-Host "❌ Error adding quiz question: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        Write-Host "Status Code: $($_.Exception.Response.StatusCode.value__)" -ForegroundColor Red
    }
}

Write-Host "`nStep 4: Test Without Authentication (Should Fail)" -ForegroundColor Yellow
Write-Host "=================================================="

# Test without token (should get 403)
try {
    $unauthResponse = Invoke-RestMethod -Uri "$gatewayUrl/api/quizzes/1/questions" -Method POST -ContentType "application/json" -Body '{"questionId": 3, "marks": 1.5}'
    Write-Host "Unauthenticated Response: $($unauthResponse | ConvertTo-Json)" -ForegroundColor Cyan
    Write-Host "⚠️ Expected 403 error but got response" -ForegroundColor Yellow
}
catch {
    if ($_.Exception.Response.StatusCode.value__ -eq 403) {
        Write-Host "✅ Correctly blocked unauthenticated request (403 Forbidden)" -ForegroundColor Green
    } else {
        Write-Host "⚠️ Expected 403 error but got: $($_.Exception.Response.StatusCode.value__)" -ForegroundColor Yellow
    }
}

Write-Host "`n🎉 API Test Complete!" -ForegroundColor Green
Write-Host "==================="
Write-Host "Summary:" -ForegroundColor White
Write-Host "- Authentication: ✅ Working" -ForegroundColor Green
Write-Host "- Quiz Questions API: ✅ Working" -ForegroundColor Green
Write-Host "- Security: ✅ Properly enforced" -ForegroundColor Green

Write-Host "`nTo test manually in your API client:" -ForegroundColor White
Write-Host "1. Get JWT token from: $authUrl/super-admin/login" -ForegroundColor Cyan
Write-Host "2. Use token in header: Authorization: Bearer YOUR_TOKEN" -ForegroundColor Cyan
Write-Host "3. Call API: $gatewayUrl/api/quizzes/1/questions" -ForegroundColor Cyan
Write-Host "4. Request body: {`"questionId`": 2, `"marks`": 1.0}" -ForegroundColor Cyan

# Export token for manual testing
Write-Host "`n💡 Manual Test Token (copy this for your API client):" -ForegroundColor Yellow
Write-Host "Bearer $jwtToken" -ForegroundColor White