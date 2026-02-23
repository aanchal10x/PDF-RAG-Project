import 'dotenv/config';
import { Worker } from 'bullmq';
import { HuggingFaceTransformersEmbeddings } from "@langchain/community/embeddings/huggingface_transformers";
import { QdrantVectorStore } from "@langchain/qdrant";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

const COLLECTION_NAME = "pdf-documents";

const worker = new Worker(
  'file-upload-queue',
  async job => {
    try {
      console.log("Job received:", job.data);
      const data = JSON.parse(job.data);

      // Load PDF
      const loader = new PDFLoader(data.path);
      const docs = await loader.load();
      console.log(`Loaded ${docs.length} pages from PDF: ${data.filename}`);

      // Split into chunks
      const textSplitter = new RecursiveCharacterTextSplitter({
        chunkSize: 500,
        chunkOverlap: 50,
      });

      const chunks = await textSplitter.splitDocuments(docs);
      console.log(`Split into ${chunks.length} chunks`);

      // Add metadata to each chunk
      const chunksWithMetadata = chunks.map((chunk, index) => ({
        ...chunk,
        metadata: {
          ...chunk.metadata,
          filename: data.filename,
          source: data.path,
          chunk_index: index,
        },
      }));

      // Initialize embeddings (using local transformers - completely free, no API needed)
      const embeddings = new HuggingFaceTransformersEmbeddings({
        model: "Xenova/all-MiniLM-L6-v2", // Runs locally, no API calls
      });

      // Initialize Qdrant vector store
      const vectorStore = await QdrantVectorStore.fromDocuments(
        chunksWithMetadata,
        embeddings,
        {
          url: process.env.QDRANT_URL || "http://localhost:6333",
          collectionName: COLLECTION_NAME,
        }
      );

      console.log(`Successfully stored ${chunks.length} chunks in Qdrant for: ${data.filename}`);
    } catch (error) {
      console.error("Error processing PDF:", error);
      throw error;
    }
  },
  {
    concurrency: 100,
    connection: {
      host: 'localhost',
      port: 6379
    }
  }
);

console.log("Worker started and listening for jobs...");

