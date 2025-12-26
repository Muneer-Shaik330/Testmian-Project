# PowerShell script to create database tables
# This will run the SQL migration script automatically

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Creating Quiz Attempt Service Tables" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$password = "Muneer@123"
$scriptPath = Join-Path $PSScriptRoot "create_tables_manually.sql"

if (-not (Test-Path $scriptPath)) {
    Write-Host "ERROR: SQL script not found at: $scriptPath" -ForegroundColor Red
    exit 1
}

Write-Host "Running SQL migration script..." -ForegroundColor Yellow
Write-Host ""

# Run the SQL script
$result = Get-Content $scriptPath | mysql -u root -p$password 2>&1

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✓ Tables created successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Verifying tables..." -ForegroundColor Yellow
    
    # Verify tables were created
    $verifyResult = mysql -u root -p$password -e "USE quiz_attempt_violation_db; SHOW TABLES;" 2>&1
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "Tables in database:" -ForegroundColor Cyan
        Write-Host $verifyResult
        Write-Host ""
        Write-Host "✓ Database setup complete!" -ForegroundColor Green
        Write-Host ""
        Write-Host "You can now try starting a quiz attempt again." -ForegroundColor Yellow
    } else {
        Write-Host "Warning: Could not verify tables. Please check manually." -ForegroundColor Yellow
    }
} else {
    Write-Host ""
    Write-Host "✗ Error creating tables:" -ForegroundColor Red
    Write-Host $result
    Write-Host ""
    Write-Host "Please check:" -ForegroundColor Yellow
    Write-Host "1. MySQL is running" -ForegroundColor Yellow
    Write-Host "2. Password is correct (currently using: Muneer@123)" -ForegroundColor Yellow
    Write-Host "3. Database quiz_attempt_violation_db exists" -ForegroundColor Yellow
}

