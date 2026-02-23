# Pre-Push Security Check Script
# Run this before pushing to GitHub to ensure no sensitive data is committed

Write-Host "`n🔍 Pre-Push Security Check" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

$errors = 0
$warnings = 0

# Check 1: .env files
Write-Host "1. Checking for .env files..." -ForegroundColor Yellow
if (Test-Path "server\.env") {
    Write-Host "   ❌ server/.env exists!" -ForegroundColor Red
    Write-Host "   ⚠️  This file should NOT be committed!" -ForegroundColor Yellow
    $errors++
} else {
    Write-Host "   ✅ No server/.env found" -ForegroundColor Green
}

if (Test-Path "client\.env.local") {
    Write-Host "   ❌ client/.env.local exists!" -ForegroundColor Red
    Write-Host "   ⚠️  This file should NOT be committed!" -ForegroundColor Yellow
    $errors++
} else {
    Write-Host "   ✅ No client/.env.local found" -ForegroundColor Green
}

# Check 2: .gitignore
Write-Host "`n2. Checking .gitignore..." -ForegroundColor Yellow
if (Test-Path ".gitignore") {
    Write-Host "   ✅ .gitignore exists" -ForegroundColor Green
    
    $gitignoreContent = Get-Content ".gitignore" -Raw
    if ($gitignoreContent -match "\.env") {
        Write-Host "   ✅ .env files are in .gitignore" -ForegroundColor Green
    } else {
        Write-Host "   ⚠️  .env files might not be ignored" -ForegroundColor Yellow
        $warnings++
    }
} else {
    Write-Host "   ❌ .gitignore not found!" -ForegroundColor Red
    $errors++
}

# Check 3: Git status
Write-Host "`n3. Checking git status..." -ForegroundColor Yellow
try {
    $gitStatus = git status --short 2>&1
    if ($LASTEXITCODE -eq 0) {
        $envFiles = $gitStatus | Select-String -Pattern "\.env"
        if ($envFiles) {
            Write-Host "   ❌ .env files found in git status!" -ForegroundColor Red
            Write-Host "   Files:" -ForegroundColor Yellow
            $envFiles | ForEach-Object { Write-Host "     $_" -ForegroundColor Red }
            $errors++
        } else {
            Write-Host "   ✅ No .env files in git status" -ForegroundColor Green
        }
        
        $uploadFiles = $gitStatus | Select-String -Pattern "uploads/"
        if ($uploadFiles) {
            Write-Host "   ⚠️  Upload files found in git status" -ForegroundColor Yellow
            $warnings++
        }
    } else {
        Write-Host "   ⚠️  Not a git repository or git not initialized" -ForegroundColor Yellow
        $warnings++
    }
} catch {
    Write-Host "   ⚠️  Could not check git status" -ForegroundColor Yellow
    $warnings++
}

# Check 4: Verify .gitignore is working
Write-Host "`n4. Verifying .gitignore exclusions..." -ForegroundColor Yellow
try {
    $checkEnv = git check-ignore server/.env 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   ✅ server/.env is properly ignored" -ForegroundColor Green
    } else {
        Write-Host "   ⚠️  server/.env might not be ignored" -ForegroundColor Yellow
        $warnings++
    }
    
    $checkUploads = git check-ignore server/uploads/ 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   ✅ server/uploads/ is properly ignored" -ForegroundColor Green
    } else {
        Write-Host "   ⚠️  server/uploads/ might not be ignored" -ForegroundColor Yellow
        $warnings++
    }
    
    $checkQdrant = git check-ignore qdrant_storage/ 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   ✅ qdrant_storage/ is properly ignored" -ForegroundColor Green
    } else {
        Write-Host "   ⚠️  qdrant_storage/ might not be ignored" -ForegroundColor Yellow
        $warnings++
    }
} catch {
    Write-Host "   ⚠️  Could not verify .gitignore" -ForegroundColor Yellow
    $warnings++
}

# Check 5: Example files
Write-Host "`n5. Checking for example files..." -ForegroundColor Yellow
if (Test-Path "server\env.example") {
    Write-Host "   ✅ server/env.example exists (safe to commit)" -ForegroundColor Green
} else {
    Write-Host "   ⚠️  server/env.example not found" -ForegroundColor Yellow
    $warnings++
}

if (Test-Path "client\env.example") {
    Write-Host "   ✅ client/env.example exists (safe to commit)" -ForegroundColor Green
} else {
    Write-Host "   ⚠️  client/env.example not found" -ForegroundColor Yellow
    $warnings++
}

# Summary
Write-Host "`n================================" -ForegroundColor Cyan
Write-Host "Summary:" -ForegroundColor Cyan

if ($errors -eq 0 -and $warnings -eq 0) {
    Write-Host "✅ All checks passed! Safe to push to GitHub." -ForegroundColor Green
    exit 0
} elseif ($errors -eq 0) {
    Write-Host "⚠️  $warnings warning(s) found. Review before pushing." -ForegroundColor Yellow
    exit 0
} else {
    Write-Host "❌ $errors error(s) found! DO NOT push until fixed." -ForegroundColor Red
    Write-Host "`nPlease fix the errors above before pushing to GitHub." -ForegroundColor Yellow
    exit 1
}

