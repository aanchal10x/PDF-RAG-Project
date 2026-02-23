# PowerShell script to start Qdrant and Valkey services

Write-Host "Checking Docker status..." -ForegroundColor Cyan

# Check if Docker is running
try {
    docker ps 2>&1 | Out-Null
    if ($LASTEXITCODE -ne 0) {
        throw "Docker is not running"
    }
    Write-Host "✓ Docker is running" -ForegroundColor Green
} catch {
    Write-Host "✗ Docker is not running!" -ForegroundColor Red
    Write-Host "Please start Docker Desktop first, then run this script again." -ForegroundColor Yellow
    Write-Host "Press any key to exit..."
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    exit 1
}

Write-Host "`nStarting Qdrant and Valkey services..." -ForegroundColor Cyan

# Start services using docker-compose
docker-compose up -d qdrant valkey

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n✓ Services started successfully!" -ForegroundColor Green
    Write-Host "`nWaiting for Qdrant to be ready..." -ForegroundColor Cyan
    
    # Wait for Qdrant to be ready
    $maxAttempts = 30
    $attempt = 0
    $ready = $false
    
    while ($attempt -lt $maxAttempts -and -not $ready) {
        Start-Sleep -Seconds 2
        try {
            $response = Invoke-WebRequest -Uri "http://localhost:6333/health" -TimeoutSec 2 -ErrorAction Stop
            if ($response.StatusCode -eq 200) {
                $ready = $true
                Write-Host "✓ Qdrant is ready!" -ForegroundColor Green
            }
        } catch {
            $attempt++
            Write-Host "." -NoNewline -ForegroundColor Gray
        }
    }
    
    if (-not $ready) {
        Write-Host "`n⚠ Qdrant might still be starting. Please wait a moment and check http://localhost:6333/health" -ForegroundColor Yellow
    }
    
    Write-Host "`nService Status:" -ForegroundColor Cyan
    Write-Host "  Qdrant: http://localhost:6333" -ForegroundColor White
    Write-Host "  Valkey: localhost:6379" -ForegroundColor White
    Write-Host "`nYou can now use the PDF RAG application!" -ForegroundColor Green
} else {
    Write-Host "`n✗ Failed to start services. Please check the error messages above." -ForegroundColor Red
}

