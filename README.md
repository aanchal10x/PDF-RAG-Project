# 📄 PDF RAG Project

A full-stack Retrieval-Augmented Generation (RAG) application that allows users to upload PDF documents and ask questions about them using AI.

## 🚀 Features

- **PDF Upload**: Upload and process PDF documents
- **AI-Powered Q&A**: Ask questions about your documents using Google Gemini AI
- **Vector Search**: Semantic search using Qdrant vector database
- **Background Processing**: Async PDF processing with BullMQ
- **Modern UI**: Next.js frontend with Tailwind CSS
- **Authentication**: Clerk authentication integration

## 🏗️ Tech Stack

### Frontend
- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- Clerk (Authentication)

### Backend
- Express.js
- Node.js
- BullMQ (Job Queue)
- LangChain
- HuggingFace Transformers (Embeddings)
- Google Gemini AI

### Infrastructure
- Qdrant (Vector Database)
- Valkey/Redis (Job Queue)
- Docker

## 📋 Prerequisites

- Node.js 18+
- Docker Desktop
- Gemini API Key ([Get one here](https://makersuite.google.com/app/apikey))
- Clerk API Keys ([Get them here](https://clerk.com))

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone https://github.com/YajvendraSaini/pdf-rag-project.git
cd pdf-rag-project
```

### 2. Start Docker Services
```powershell
docker-compose up -d
```

### 3. Setup Backend Environment
```powershell
cd server
copy env.example .env
# Edit .env with your actual API keys
```

**Required variables in `server/.env`:**
```env
GEMINI_API_KEY=your_gemini_api_key
QDRANT_URL=http://localhost:6333
REDIS_HOST=localhost
REDIS_PORT=6379
```

### 4. Install Backend Dependencies
```powershell
cd server
npm install
```

### 5. Start Backend Server
```powershell
npm run dev
```

### 6. Start Background Worker (New Terminal)
```powershell
cd server
npm run dev:worker
```

### 7. Setup Frontend Environment
```powershell
cd client
copy env.example .env.local
# Edit .env.local with your Clerk keys
```

**Required variables in `client/.env.local`:**
```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 8. Install Frontend Dependencies
```powershell
cd client
npm install
```

### 9. Start Frontend (New Terminal)
```powershell
cd client
npm run dev
```

### 10. Access the Application
Open http://localhost:3000 in your browser

## 📁 Project Structure

```
pdf-rag-project/
├── client/                 # Next.js frontend
│   ├── app/                # App router pages
│   ├── components/         # React components
│   └── public/             # Static assets
├── server/                 # Express.js backend
│   ├── index.js           # Main API server
│   ├── worker.js          # Background worker
│   └── uploads/           # Uploaded PDFs (local)
├── qdrant_storage/        # Local Qdrant database
├── docker-compose.yml      # Docker services config
└── .gitignore             # Git ignore rules
```

## 🔐 Security

**Important:** Never commit `.env` files or sensitive data to GitHub!

- All secrets use environment variables
- `.env` files are excluded via `.gitignore`
- Use `env.example` files as templates

## 📚 Documentation

- **GitHub Setup**: See `GITHUB_PUSH_GUIDE.md` for pushing to GitHub
- **Security Check**: Run `.\check-before-push.ps1` before pushing

## 🛠️ Development

### Backend Scripts
```bash
npm run dev          # Start API server with watch mode
npm run dev:worker   # Start background worker
```

### Frontend Scripts
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
```

## 📝 Environment Variables

### Server (`server/.env`)
- `GEMINI_API_KEY` - Google Gemini API key
- `QDRANT_URL` - Qdrant database URL
- `REDIS_HOST` - Redis host (default: localhost)
- `REDIS_PORT` - Redis port (default: 6379)
- `CLOUDINARY_CLOUD_NAME` - Cloudinary cloud name (for production)
- `CLOUDINARY_API_KEY` - Cloudinary API key
- `CLOUDINARY_API_SECRET` - Cloudinary API secret

### Client (`client/.env.local`)
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` - Clerk publishable key
- `CLERK_SECRET_KEY` - Clerk secret key
- `NEXT_PUBLIC_API_URL` - Backend API URL

## 🚢 Deployment

For deployment instructions, see the deployment guides in the repository.


## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Contact

[Add your contact information]

---

**Happy coding! 🚀**

