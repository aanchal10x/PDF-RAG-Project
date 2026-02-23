@echo off
echo Checking Docker status...

docker ps >nul 2>&1
if %errorlevel% neq 0 (
    echo Docker is not running!
    echo Please start Docker Desktop first, then run this script again.
    pause
    exit /b 1
)

echo Docker is running
echo.
echo Starting Qdrant and Valkey services...

docker-compose up -d qdrant valkey

if %errorlevel% equ 0 (
    echo.
    echo Services started successfully!
    echo.
    echo Waiting for Qdrant to be ready...
    
    timeout /t 5 /nobreak >nul
    
    echo Service Status:
    echo   Qdrant: http://localhost:6333
    echo   Valkey: localhost:6379
    echo.
    echo You can now use the PDF RAG application!
) else (
    echo.
    echo Failed to start services. Please check the error messages above.
)

pause

