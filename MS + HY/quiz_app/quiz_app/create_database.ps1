# PowerShell script to create the database
# Run this script to set up the quiz_attempt_violation_db database

Write-Host "Creating quiz_attempt_violation_db database..." -ForegroundColor Green

# Try different passwords
$passwords = @("Muneer@123", "root", "password", "pass")

$password = $null
foreach ($pwd in $passwords) {
    Write-Host "Trying password: $pwd" -ForegroundColor Yellow
    $result = mysql -u root -p$pwd -e "SELECT 1;" 2>&1
    if ($LASTEXITCODE -eq 0) {
        $password = $pwd
        Write-Host "✓ Password found: $pwd" -ForegroundColor Green
        break
    }
}

if (-not $password) {
    Write-Host "✗ Could not connect to MySQL. Please enter your MySQL root password manually:" -ForegroundColor Red
    $password = Read-Host -AsSecureString
    $password = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($password))
}

# Create database
Write-Host "Creating database..." -ForegroundColor Green
$sql = @"
CREATE DATABASE IF NOT EXISTS quiz_attempt_violation_db 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;
SHOW DATABASES LIKE 'quiz_attempt_violation_db';
"@

$sql | mysql -u root -p$password 2>&1

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Database created successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Cyan
    Write-Host "1. Update application.properties with password: $password" -ForegroundColor Yellow
    Write-Host "2. Restart the quiz attempt service" -ForegroundColor Yellow
    Write-Host "3. Flyway will automatically create all tables" -ForegroundColor Yellow
} else {
    Write-Host "✗ Failed to create database. Please check MySQL connection." -ForegroundColor Red
}

