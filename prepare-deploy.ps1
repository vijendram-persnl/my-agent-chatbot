# Deployment Preparation Script

Write-Host "================================" -ForegroundColor Cyan
Write-Host "AWS Amplify Deployment Prep" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Check if Git is installed
Write-Host "Checking prerequisites..." -ForegroundColor Yellow
if (Get-Command git -ErrorAction SilentlyContinue) {
    Write-Host "✓ Git is installed" -ForegroundColor Green
} else {
    Write-Host "✗ Git is not installed. Please install Git first." -ForegroundColor Red
    exit 1
}

# Check if Node.js is installed
if (Get-Command node -ErrorAction SilentlyContinue) {
    $nodeVersion = node --version
    Write-Host "✓ Node.js is installed ($nodeVersion)" -ForegroundColor Green
} else {
    Write-Host "✗ Node.js is not installed. Please install Node.js first." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Generating secure secrets..." -ForegroundColor Yellow

# Generate JWT and Session secrets
$jwtSecret = node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
$sessionSecret = node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

Write-Host "✓ Generated JWT Secret: $jwtSecret" -ForegroundColor Green
Write-Host "✓ Generated Session Secret: $sessionSecret" -ForegroundColor Green

Write-Host ""
Write-Host "Checking project files..." -ForegroundColor Yellow

$requiredFiles = @(
    "login.html",
    "chatbot.html",
    "plan-selection.html",
    "server.js",
    "package.json",
    "setup_database.sql",
    "amplify.yml"
)

$missingFiles = @()
foreach ($file in $requiredFiles) {
    if (Test-Path $file) {
        Write-Host "checkmark $file" -ForegroundColor Green
    } else {
        Write-Host "cross $file is missing" -ForegroundColor Red
        $missingFiles += $file
    }
}

if ($missingFiles.Count -gt 0) {
    Write-Host ""
    Write-Host "Please ensure all required files are present." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Running npm install..." -ForegroundColor Yellow
npm install

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Dependencies installed" -ForegroundColor Green
} else {
    Write-Host "✗ Failed to install dependencies" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "================================" -ForegroundColor Cyan
Write-Host "Preparation Complete!" -ForegroundColor Green
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Copy these secrets for AWS Amplify environment variables:" -ForegroundColor White
Write-Host "   JWT_SECRET=$jwtSecret" -ForegroundColor Cyan
Write-Host "   SESSION_SECRET=$sessionSecret" -ForegroundColor Cyan
Write-Host ""
Write-Host "2. Push to GitHub:" -ForegroundColor White
Write-Host "   git init" -ForegroundColor Gray
Write-Host "   git add ." -ForegroundColor Gray
Write-Host "   git commit -m 'Ready for deployment'" -ForegroundColor Gray
Write-Host "   git remote add origin https://github.com/YOUR_USERNAME/ai-chatbot.git" -ForegroundColor Gray
Write-Host "   git push -u origin main" -ForegroundColor Gray
Write-Host ""
Write-Host "3. Follow DEPLOY_QUICKSTART.md for AWS setup" -ForegroundColor White
Write-Host ""
Write-Host "Good luck with your deployment!" -ForegroundColor Green
