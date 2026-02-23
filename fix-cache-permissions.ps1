# PowerShell script to fix cache directory permissions for HuggingFace transformers

Write-Host "Fixing cache directory permissions..." -ForegroundColor Cyan

$cachePath = "server\node_modules\@huggingface\transformers\.cache"

if (Test-Path $cachePath) {
    Write-Host "Found cache directory: $cachePath" -ForegroundColor Yellow
    
    try {
        # Take ownership and grant full control
        $acl = Get-Acl $cachePath
        $permission = "BUILTIN\Users", "FullControl", "ContainerInherit,ObjectInherit", "None", "Allow"
        $accessRule = New-Object System.Security.AccessControl.FileSystemAccessRule $permission
        $acl.SetAccessRule($accessRule)
        Set-Acl $cachePath $acl
        
        Write-Host "✓ Permissions fixed for cache directory" -ForegroundColor Green
    } catch {
        Write-Host "⚠ Could not fix permissions automatically: $_" -ForegroundColor Yellow
        Write-Host "You may need to run this script as Administrator" -ForegroundColor Yellow
    }
} else {
    Write-Host "Cache directory not found. It will be created when the model is first loaded." -ForegroundColor Yellow
}

Write-Host "`nAlternative: You can also clear the cache and let it regenerate:" -ForegroundColor Cyan
Write-Host "  Remove-Item -Recurse -Force server\node_modules\@huggingface\transformers\.cache" -ForegroundColor White








