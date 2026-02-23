# 📜 Scripts Guide - Understanding .bat and .ps1 Files

This guide explains what each script file does and when to use them.

---

## 📋 File Types Explained

### `.bat` Files (Batch Scripts)
- **What**: Windows batch scripts
- **Runs on**: Windows Command Prompt (cmd.exe)
- **Use**: Simple automation tasks
- **No special permissions needed**

### `.ps1` Files (PowerShell Scripts)
- **What**: PowerShell scripts
- **Runs on**: Windows PowerShell
- **Use**: More advanced automation with better features
- **May need**: Execution policy permission (first time)

---

## 📁 Scripts in This Project

### 1. `start-services.bat` ⚙️
**Purpose**: Start Docker services (Qdrant & Valkey)

**What it does**:
- Checks if Docker is running
- Starts Qdrant (vector database) and Valkey (Redis queue) using Docker Compose
- Shows service status

**When to use**:
- When you want to start the database services quickly
- Before running the application locally
- Alternative to running `docker-compose up -d` manually

**How to run**:
```powershell
# Double-click the file, OR
.\start-services.bat
```

**Output**:
```
Checking Docker status...
Docker is running
Starting Qdrant and Valkey services...
Services started successfully!
Qdrant: http://localhost:6333
Valkey: localhost:6379
```

---

### 2. `start-services.ps1` ⚙️ (PowerShell Version)
**Purpose**: Same as `.bat` but with better features

**What it does**:
- Checks if Docker is running
- Starts Qdrant and Valkey services
- **Waits and checks** if Qdrant is ready (health check)
- Shows colored output
- Better error handling

**When to use**:
- If you prefer PowerShell
- When you want better feedback (colored output)
- When you want automatic health checking

**How to run**:
```powershell
.\start-services.ps1
```

**First time?** You might need to allow script execution:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

**Output**:
```
✓ Docker is running
Starting Qdrant and Valkey services...
✓ Services started successfully!
Waiting for Qdrant to be ready...
✓ Qdrant is ready!
```

**Advantages over .bat**:
- ✅ Colored output (easier to read)
- ✅ Health check (waits for Qdrant to be ready)
- ✅ Better error messages
- ✅ More user-friendly

---

### 3. `check-before-push.ps1` 🔐
**Purpose**: Security check before pushing to GitHub

**What it does**:
- Checks for `.env` files (should NOT be committed)
- Verifies `.gitignore` is working correctly
- Checks git status for sensitive files
- Verifies uploads and database folders are excluded
- Shows summary of issues

**When to use**:
- **BEFORE** pushing code to GitHub
- To ensure no sensitive data is committed
- To verify security setup is correct

**How to run**:
```powershell
.\check-before-push.ps1
```

**Output Example**:
```
🔍 Pre-Push Security Check
================================

1. Checking for .env files...
   ✅ No server/.env found
   ✅ No client/.env.local found

2. Checking .gitignore...
   ✅ .gitignore exists
   ✅ .env files are in .gitignore

3. Checking git status...
   ✅ No .env files in git status

Summary:
✅ All checks passed! Safe to push to GitHub.
```

**Why it's important**:
- Prevents accidentally committing API keys
- Protects sensitive data
- Ensures `.gitignore` is working

---

### 4. `fix-cache-permissions.ps1` 🔧
**Purpose**: Fix file permissions for HuggingFace cache

**What it does**:
- Fixes permissions on the HuggingFace transformers cache directory
- Allows the application to write model files
- Prevents permission errors when loading AI models

**When to use**:
- If you get permission errors when loading embeddings
- If you see errors like "Access denied" or "Permission denied"
- When the HuggingFace model can't save to cache

**How to run**:
```powershell
.\fix-cache-permissions.ps1
```

**Note**: You might need to run as Administrator if permissions are strict.

**Alternative**: If this doesn't work, you can manually delete the cache:
```powershell
Remove-Item -Recurse -Force server\node_modules\@huggingface\transformers\.cache
```

---

## 🎯 Quick Reference

| Script | Purpose | When to Use |
|--------|---------|-------------|
| `start-services.bat` | Start Docker services | Before running app |
| `start-services.ps1` | Start Docker services (better) | Before running app |
| `check-before-push.ps1` | Security check | Before pushing to GitHub |
| `fix-cache-permissions.ps1` | Fix permissions | If you get permission errors |

---

## 🚀 Typical Workflow

### Starting the Project:
```powershell
# 1. Start Docker services
.\start-services.ps1

# 2. Start backend (in another terminal)
cd server
npm run dev

# 3. Start worker (in another terminal)
cd server
npm run dev:worker

# 4. Start frontend (in another terminal)
cd client
npm run dev
```

### Before Pushing to GitHub:
```powershell
# Run security check
.\check-before-push.ps1

# If all checks pass, push
git add .
git commit -m "Your message"
git push
```

---

## ⚠️ Troubleshooting

### PowerShell Script Won't Run

**Error**: "cannot be loaded because running scripts is disabled"

**Solution**:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### Docker Not Running

**Error**: "Docker is not running!"

**Solution**:
1. Start Docker Desktop
2. Wait for it to fully start
3. Run the script again

### Permission Errors

**Error**: "Access denied" when running fix-cache-permissions.ps1

**Solution**:
1. Right-click PowerShell
2. Select "Run as Administrator"
3. Run the script again

---

## 💡 Tips

1. **Use PowerShell scripts** - They have better features and output
2. **Run check-before-push.ps1** - Always before pushing to GitHub
3. **Keep scripts** - They automate repetitive tasks
4. **Read the output** - Scripts tell you what's happening

---

## 🗑️ Can You Delete These?

### ✅ Keep These:
- `start-services.ps1` - Useful for starting services
- `check-before-push.ps1` - Important for security

### ⚠️ Optional:
- `start-services.bat` - You can delete if you use `.ps1` version
- `fix-cache-permissions.ps1` - Only needed if you have permission issues

**Recommendation**: Keep all of them. They're small files and useful for different scenarios.

---

## 📝 Summary

- **`.bat` files**: Simple Windows batch scripts
- **`.ps1` files**: PowerShell scripts (more powerful)
- **All scripts**: Automate common tasks
- **Purpose**: Make development easier and safer

**Use them to save time and avoid mistakes!** 🚀

