# 📤 Complete Guide: Push Project to GitHub

This guide will walk you through pushing your PDF RAG project to GitHub step-by-step.

---

## 📋 Prerequisites

Before starting, make sure you have:

- ✅ **Git installed** on your computer
- ✅ **GitHub account** created (free at [github.com](https://github.com))
- ✅ **Project ready** to push

---

## 🔍 Step 1: Check if Git is Installed

Open **PowerShell** or **Command Prompt** and run:

```powershell
git --version
```

**If Git is installed**, you'll see something like:
```
git version 2.40.0
```

**If Git is NOT installed**:
1. Download from: https://git-scm.com/download/win
2. Install with default settings
3. Restart your terminal
4. Run `git --version` again to verify

---

## 🔧 Step 2: Configure Git (First Time Only)

If this is your first time using Git, configure your name and email:

```powershell
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

**Example:**
```powershell
git config --global user.name "John Doe"
git config --global user.email "john.doe@example.com"
```

---

## 📁 Step 3: Navigate to Your Project

Open PowerShell and navigate to your project directory:

```powershell
cd C:\Users\yajve\Downloads\pdf-rag-project
```

---

## 🚫 Step 4: Verify .gitignore File

A `.gitignore` file has been created in your project root. This prevents sensitive files from being uploaded.

**Important files that are excluded:**
- `node_modules/` (dependencies - too large)
- `.env` files (API keys and secrets - NEVER commit these!)
- `qdrant_storage/` (local database)
- `server/uploads/` (uploaded PDFs)
- Build artifacts

**Verify the file exists:**
```powershell
dir .gitignore
```

---

## 🔐 Step 5: Remove Sensitive Data (IMPORTANT!)

**Before pushing, make sure you don't have any sensitive files:**

1. **Check for .env files:**
   ```powershell
   dir server\.env
   dir client\.env.local
   ```

2. **If .env files exist**, they should already be in `.gitignore`, but double-check they're not accidentally committed.

3. **Never commit:**
   - API keys
   - Passwords
   - Secret tokens
   - Database credentials

---

## 📦 Step 6: Initialize Git Repository

If Git is not already initialized, run:

```powershell
git init
```

**Expected output:**
```
Initialized empty Git repository in C:/Users/yajve/Downloads/pdf-rag-project/.git/
```

**Check if already initialized:**
```powershell
git status
```

If you see file listings, Git is already initialized. ✅

---

## ➕ Step 7: Add Files to Git

Add all project files to Git:

```powershell
git add .
```

**What this does:**
- Stages all files for commit
- Respects `.gitignore` (won't add excluded files)
- Prepares files to be committed

**Verify what will be committed:**
```powershell
git status
```

You should see a list of files that will be committed. Make sure `.env` files are NOT listed!

---

## 💾 Step 8: Create Initial Commit

Commit your files with a message:

```powershell
git commit -m "Initial commit: PDF RAG project"
```

**Expected output:**
```
[main (root-commit) abc1234] Initial commit: PDF RAG project
 X files changed, Y insertions(+)
```

**If you get an error about email/name:**
- Go back to Step 2 and configure Git

---

## 🌐 Step 9: Create GitHub Repository

1. **Go to GitHub**: https://github.com
2. **Sign in** to your account
3. **Click the "+" icon** (top right) → **"New repository"**
4. **Fill in the form:**
   - **Repository name**: `pdf-rag-project` (or any name you like)
   - **Description**: `PDF RAG Application with Next.js, Express, and Qdrant`
   - **Visibility**: 
     - ✅ **Public** (anyone can see)
     - 🔒 **Private** (only you can see) - Recommended for projects with API keys
   - **DO NOT** check "Initialize with README" (we already have files)
   - **DO NOT** add .gitignore or license (we already have them)
5. **Click "Create repository"**

---

## 🔗 Step 10: Connect Local Repository to GitHub

After creating the repository, GitHub will show you commands. **Copy the repository URL** (looks like):
```
https://github.com/yourusername/pdf-rag-project.git
```

**In your PowerShell, run:**

```powershell
git remote add origin https://github.com/yourusername/pdf-rag-project.git
```

**Replace `yourusername` with your actual GitHub username!**

**Verify the remote was added:**
```powershell
git remote -v
```

You should see:
```
origin  https://github.com/yourusername/pdf-rag-project.git (fetch)
origin  https://github.com/yourusername/pdf-rag-project.git (push)
```

---

## 📤 Step 11: Push to GitHub

Push your code to GitHub:

```powershell
git branch -M main
git push -u origin main
```

**What happens:**
- `git branch -M main` - Renames your branch to "main" (GitHub's default)
- `git push -u origin main` - Pushes your code to GitHub

**First time pushing?**
- GitHub may ask you to **authenticate**
- You'll need to use a **Personal Access Token** (see Step 12)

---

## 🔑 Step 12: GitHub Authentication (If Needed)

If you get an authentication error, you need a Personal Access Token:

### Create Personal Access Token:

1. **Go to GitHub**: https://github.com
2. **Click your profile** (top right) → **Settings**
3. **Scroll down** → **Developer settings** (left sidebar)
4. **Click "Personal access tokens"** → **"Tokens (classic)"**
5. **Click "Generate new token"** → **"Generate new token (classic)"**
6. **Fill in:**
   - **Note**: `PDF RAG Project`
   - **Expiration**: Choose duration (90 days recommended)
   - **Scopes**: Check **`repo`** (full control of private repositories)
7. **Click "Generate token"**
8. **COPY THE TOKEN IMMEDIATELY** (you won't see it again!)

### Use Token to Push:

When Git asks for password, **paste your token** (not your GitHub password).

**Or use token in URL:**
```powershell
git remote set-url origin https://YOUR_TOKEN@github.com/yourusername/pdf-rag-project.git
git push -u origin main
```

---

## ✅ Step 13: Verify Upload

1. **Go to your GitHub repository**: `https://github.com/yourusername/pdf-rag-project`
2. **Refresh the page**
3. **You should see all your files!** ✅

**Check:**
- ✅ All source code files are there
- ✅ `.gitignore` is there
- ✅ `README.md` files are there
- ❌ `.env` files are NOT there (good!)
- ❌ `node_modules/` is NOT there (good!)

---

## 🔄 Step 14: Future Updates

Whenever you make changes and want to push updates:

```powershell
# Navigate to project
cd C:\Users\yajve\Downloads\pdf-rag-project

# Check what changed
git status

# Add changed files
git add .

# Commit with a message
git commit -m "Description of your changes"

# Push to GitHub
git push
```

**Example:**
```powershell
git add .
git commit -m "Added Cloudinary integration for file storage"
git push
```

---

## 🛠️ Troubleshooting

### Issue: "fatal: not a git repository"

**Solution:**
```powershell
git init
```

### Issue: "remote origin already exists"

**Solution:**
```powershell
# Remove existing remote
git remote remove origin

# Add correct remote
git remote add origin https://github.com/yourusername/pdf-rag-project.git
```

### Issue: "Authentication failed"

**Solution:**
- Use Personal Access Token instead of password
- See Step 12 for token creation

### Issue: "Permission denied"

**Solution:**
- Check repository name matches
- Check you have access to the repository
- Verify your GitHub username is correct

### Issue: "Large files" error

**Solution:**
- Make sure `node_modules/` is in `.gitignore`
- Make sure `qdrant_storage/` is in `.gitignore`
- If needed, remove large files:
  ```powershell
  git rm --cached large-file.txt
  git commit -m "Remove large file"
  ```

### Issue: Accidentally committed .env file

**Solution:**
```powershell
# Remove from Git (but keep local file)
git rm --cached server/.env
git rm --cached client/.env.local

# Commit the removal
git commit -m "Remove sensitive .env files"

# Push the fix
git push
```

**Important:** If you already pushed secrets, **regenerate all API keys immediately!**

---

## 📝 Best Practices

### ✅ DO:
- Commit frequently with clear messages
- Use `.gitignore` to exclude sensitive files
- Write descriptive commit messages
- Keep repository private if it contains business logic
- Review changes before committing (`git status`)

### ❌ DON'T:
- Commit `.env` files
- Commit `node_modules/`
- Commit API keys or passwords
- Commit large binary files
- Force push to main branch (if working with others)

---

## 🎯 Quick Reference Commands

```powershell
# Initialize repository
git init

# Check status
git status

# Add all files
git add .

# Commit changes
git commit -m "Your message here"

# Connect to GitHub
git remote add origin https://github.com/username/repo.git

# Push to GitHub
git push -u origin main

# Update existing repository
git add .
git commit -m "Update message"
git push
```

---

## 🎉 Success!

Your project is now on GitHub! 🚀

**Next Steps:**
1. ✅ Share the repository URL with collaborators
2. ✅ Set up deployment (see `DETAILED_DEPLOYMENT_GUIDE.md`)
3. ✅ Add a README with project description
4. ✅ Consider adding a license file

**Your repository URL:**
```
https://github.com/yourusername/pdf-rag-project
```

---

## 📚 Additional Resources

- **Git Documentation**: https://git-scm.com/doc
- **GitHub Guides**: https://guides.github.com/
- **Git Cheat Sheet**: https://education.github.com/git-cheat-sheet-education.pdf

---

**Need Help?** Check the troubleshooting section or review Git documentation!

