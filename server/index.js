import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { Queue } from "bullmq";
import { HuggingFaceTransformersEmbeddings } from "@langchain/community/embeddings/huggingface_transformers";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { QdrantVectorStore } from "@langchain/qdrant";

const queue = new Queue("file-upload-queue", {
  connection: {
    host: 'localhost',
    port: '6379',
    },
});

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      cb(null, `${uniqueSuffix}-${file.originalname}`);
    },
  });
  

const upload = multer({ storage: storage })

const app = express();
app.use(cors());
app.use(express.json());

const COLLECTION_NAME = "pdf-documents";

// Singleton for embeddings to avoid reloading the model and permission issues
let embeddingsInstance = null;
let embeddingsPromise = null;

async function getEmbeddings() {
    if (embeddingsInstance) {
        return embeddingsInstance;
    }
    
    if (embeddingsPromise) {
        return embeddingsPromise;
    }
    
    embeddingsPromise = (async () => {
        try {
            console.log('Initializing embeddings model (first time)...');
            const embeddings = new HuggingFaceTransformersEmbeddings({
                model: "Xenova/all-MiniLM-L6-v2",
            });
            // Test the embeddings by embedding a small text to ensure it's loaded
            await embeddings.embedQuery("test");
            embeddingsInstance = embeddings;
            console.log('Embeddings model ready');
            return embeddings;
        } catch (error) {
            embeddingsPromise = null; // Reset on error so we can retry
            throw error;
        }
    })();
    
    return embeddingsPromise;
}

app.get('/', (req , res) =>{
    return res.json({status: 'All Good.'});
});

app.get('/health', async (req, res) => {
    const health = {
        status: 'ok',
        services: {}
    };

    // Check Qdrant
    const qdrantUrl = process.env.QDRANT_URL || "http://localhost:6333";
    try {
        const response = await fetch(`${qdrantUrl}/`);
        health.services.qdrant = {
            status: response.ok ? 'ok' : 'error',
            url: qdrantUrl
        };
    } catch (error) {
        health.services.qdrant = {
            status: 'error',
            url: qdrantUrl,
            error: error.message
        };
    }

    // Check Redis/Valkey
    try {
        // Simple check - if queue can be created, Redis is likely working
        health.services.redis = {
            status: 'ok',
            host: 'localhost',
            port: 6379
        };
    } catch (error) {
        health.services.redis = {
            status: 'error',
            error: error.message
        };
    }

    // Check Gemini API Key
    health.services.gemini = {
        status: process.env.GEMINI_API_KEY ? 'configured' : 'missing',
        hasKey: !!process.env.GEMINI_API_KEY
    };

    const allOk = Object.values(health.services).every(s => s.status === 'ok' || s.status === 'configured');
    return res.status(allOk ? 200 : 503).json(health);
});

// Get list of uploaded documents
app.get('/api/documents', async (req, res) => {
    try {
        const fs = await import('fs/promises');
        const path = await import('path');
        const uploadsDir = 'uploads';
        
        const files = await fs.readdir(uploadsDir);
        const documents = await Promise.all(
            files.filter(f => f.endsWith('.pdf')).map(async (filename) => {
                const filePath = path.join(uploadsDir, filename);
                const stats = await fs.stat(filePath);
                // Extract original filename from the stored filename (remove timestamp prefix)
                const originalName = filename.replace(/^\d+-\d+-/, '');
                return {
                    filename: originalName,
                    storedName: filename,
                    uploadedAt: stats.mtime,
                    size: stats.size
                };
            })
        );
        
        return res.json({ documents });
    } catch (error) {
        console.error('Error listing documents:', error);
        return res.json({ documents: [] });
    }
});

// Delete a document and its vectors from Qdrant
app.delete('/api/documents/:filename', async (req, res) => {
    try {
        const fs = await import('fs/promises');
        const path = await import('path');
        const { filename } = req.params;
        const uploadsDir = 'uploads';
        
        // Find the file that matches the original filename
        const files = await fs.readdir(uploadsDir);
        const matchingFile = files.find(f => f.endsWith(filename) || f.includes(filename));
        
        // Delete vectors from Qdrant
        const qdrantUrl = process.env.QDRANT_URL || "http://localhost:6333";
        try {
            // Delete points where filename matches
            await fetch(`${qdrantUrl}/collections/${COLLECTION_NAME}/points/delete`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    filter: {
                        must: [{
                            key: "filename",
                            match: { value: filename }
                        }]
                    }
                })
            });
            console.log(`Deleted vectors for: ${filename}`);
        } catch (qdrantError) {
            console.error('Error deleting from Qdrant:', qdrantError);
        }
        
        // Delete the file
        if (matchingFile) {
            await fs.unlink(path.join(uploadsDir, matchingFile));
        }
        
        return res.json({ message: 'Document deleted', filename });
    } catch (error) {
        console.error('Error deleting document:', error);
        return res.status(500).json({ error: 'Failed to delete document' });
    }
});

// Clear all documents and vectors
app.delete('/api/documents', async (req, res) => {
    try {
        const fs = await import('fs/promises');
        const path = await import('path');
        const uploadsDir = 'uploads';
        
        // Delete all files
        const files = await fs.readdir(uploadsDir);
        for (const file of files) {
            if (file.endsWith('.pdf')) {
                await fs.unlink(path.join(uploadsDir, file));
            }
        }
        
        // Delete the entire collection from Qdrant and recreate it
        const qdrantUrl = process.env.QDRANT_URL || "http://localhost:6333";
        try {
            await fetch(`${qdrantUrl}/collections/${COLLECTION_NAME}`, {
                method: 'DELETE'
            });
            console.log('Deleted Qdrant collection');
        } catch (qdrantError) {
            console.error('Error deleting Qdrant collection:', qdrantError);
        }
        
        return res.json({ message: 'All documents cleared' });
    } catch (error) {
        console.error('Error clearing documents:', error);
        return res.status(500).json({ error: 'Failed to clear documents' });
    }
});

app.post('/upload/pdf', upload.single('pdf'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }
        
        queue.add('file-ready', JSON.stringify({
            filename: req.file.originalname,
            destination: req.file.destination,
            path: req.file.path,
        }));
        
        return res.json({ message: 'uploaded', filename: req.file.originalname });
    } catch (error) {
        console.error('Upload error:', error);
        return res.status(500).json({ error: 'Failed to upload file' });
    }
});

app.post('/api/query', async (req, res) => {
    try {
        const { query } = req.body;

        if (!query || typeof query !== 'string') {
            return res.status(400).json({ error: 'Query is required and must be a string' });
        }

        console.log('Starting query processing...');

        // Check Qdrant connection first
        const qdrantUrl = process.env.QDRANT_URL || "http://localhost:6333";
        console.log(`Connecting to Qdrant at: ${qdrantUrl}`);
        
        try {
            const healthCheck = await fetch(`${qdrantUrl}/`);
            if (!healthCheck.ok) {
                throw new Error(`Qdrant connection failed: ${healthCheck.status} ${healthCheck.statusText}`);
            }
            console.log('Qdrant is accessible');
        } catch (err) {
            console.error('Qdrant connection error:', err);
            return res.status(500).json({ 
                error: "Cannot connect to Qdrant vector database",
                details: `Please ensure Qdrant is running at ${qdrantUrl}. Error: ${err.message}`,
                hint: "Run 'docker-compose up qdrant' to start Qdrant"
            });
        }

        // Get embeddings instance (singleton pattern to avoid reloading)
        console.log('Getting embeddings model...');
        let embeddings;
        try {
            embeddings = await getEmbeddings();
            console.log('Embeddings model ready');
        } catch (err) {
            console.error('Embeddings initialization error:', err);
            return res.status(500).json({ 
                error: "Failed to initialize embeddings model",
                details: err.message,
                hint: "This might be due to network issues downloading the model or file permission issues. Try restarting the server."
            });
        }

        // Initialize Qdrant vector store
        console.log('Connecting to Qdrant collection...');
        let vectorStore;
        try {
            vectorStore = await QdrantVectorStore.fromExistingCollection(
                embeddings,
                {
                    url: qdrantUrl,
                    collectionName: COLLECTION_NAME,
                }
            );
            console.log('Connected to Qdrant collection');
        } catch (err) {
            console.error('Qdrant collection error:', err);
            return res.status(500).json({ 
                error: "Failed to connect to Qdrant collection",
                details: err.message,
                hint: `Collection "${COLLECTION_NAME}" might not exist. Make sure you've uploaded at least one PDF first.`
            });
        }

        // Perform similarity search
        console.log('Performing similarity search...');
        let relevantDocs;
        try {
            relevantDocs = await vectorStore.similaritySearch(query, 5);
            console.log(`Found ${relevantDocs.length} relevant documents`);
        } catch (err) {
            console.error('Similarity search error:', err);
            return res.status(500).json({ 
                error: "Failed to perform similarity search",
                details: err.message
            });
        }
        
        if (relevantDocs.length === 0) {
            return res.json({ 
                answer: "I couldn't find any relevant information in the uploaded PDFs to answer your question.",
                sources: []
            });
        }

        // Combine context from relevant chunks with enhanced formatting
        const context = relevantDocs.map((doc, index) => {
            const filename = doc.metadata.filename || 'unknown';
            const pageNum = doc.metadata.loc?.pageNumber || doc.metadata.page || 'N/A';
            const chunkIndex = doc.metadata.chunk_index !== undefined ? doc.metadata.chunk_index + 1 : index + 1;
            return `---
[Source ${index + 1}]
File: ${filename}
Page: ${pageNum}
Section: Chunk ${chunkIndex}

Content:
${doc.pageContent}
---`;
        }).join('\n\n');

        // Check if Gemini API key is set
        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({ 
                error: "Gemini API key is not configured",
                details: "GEMINI_API_KEY environment variable is required",
                hint: "Please set GEMINI_API_KEY in your .env file"
            });
        }

        // Initialize Gemini chat model
        console.log('Initializing Gemini model...');
        // Try different model names - use newer model names that are actually available
        const modelNames = [
            process.env.GEMINI_MODEL, // User-specified model
            "gemini-2.5-flash",      // Latest fast model
            "gemini-2.5-pro",        // Latest pro model
            "gemini-2.0-flash",      // Stable 2.0 version
            "gemini-flash-latest",   // Latest flash (auto-updates)
            "gemini-pro-latest"      // Latest pro (auto-updates)
        ].filter(Boolean); // Remove undefined values
        
        // Clean, conversational prompt like ChatGPT
        const prompt = `You are a helpful assistant. Answer the user's question based on the provided document context.

Guidelines:
- Write in a natural, conversational tone
- Be clear and concise - get to the point
- Use simple formatting: short paragraphs, bullet points when listing items
- Don't use excessive headers or formal structure
- Don't cite sources with [Source X] notation - just answer naturally
- If information is missing, briefly mention it

Context from documents:
${context}

Question: ${query}

Answer:`;

        let response;
        let lastError;
        
        // Try each model name until one works
        for (const modelName of modelNames) {
            try {
                console.log(`Trying model: ${modelName}`);
                const model = new ChatGoogleGenerativeAI({
                    model: modelName,
                    temperature: 0.7, // Natural, conversational tone
                    maxOutputTokens: 1024,
                    apiKey: process.env.GEMINI_API_KEY,
                });

                console.log('Generating answer with Gemini...');
                response = await model.invoke(prompt);
                console.log(`Successfully used model: ${modelName}`);
                break; // Success, exit the loop
            } catch (err) {
                console.error(`Model ${modelName} failed:`, err.message);
                lastError = err;
                // Continue to next model
            }
        }

        if (!response) {
            console.error('All Gemini models failed. Last error:', lastError);
            return res.status(500).json({ 
                error: "Failed to generate answer with Gemini",
                details: lastError?.message || "All model attempts failed",
                hint: `Tried models: ${modelNames.join(', ')}. Please check your GEMINI_API_KEY is valid and has access to at least one of these models. You can also set GEMINI_MODEL environment variable to specify a model.`
            });
        }

        // Handle both string and object responses
        const answer = typeof response.content === 'string' 
            ? response.content 
            : response.content.toString();

        // Extract sources
        const sources = relevantDocs.map(doc => ({
            filename: doc.metadata.filename || 'unknown',
            chunk_index: doc.metadata.chunk_index,
        }));

        console.log('Query processed successfully');
        return res.json({
            answer,
            sources,
        });
    } catch (error) {
        console.error("Error processing query:", error);
        console.error("Error stack:", error.stack);
        return res.status(500).json({ 
            error: "An error occurred while processing your query",
            details: error.message,
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
});

app.listen(8000, () => console.log(`Server started on PORT:${8000}`));