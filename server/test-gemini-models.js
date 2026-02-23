import 'dotenv/config';
import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
    console.error('GEMINI_API_KEY not found in environment variables');
    process.exit(1);
}

console.log('Testing Gemini API key...');
console.log('API Key (first 10 chars):', apiKey.substring(0, 10) + '...');

const genAI = new GoogleGenerativeAI(apiKey);

// List available models using REST API directly
async function listModels() {
    try {
        console.log('\nFetching available models via REST API...');
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`
        );
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error('❌ Error listing models:', response.status, response.statusText);
            console.error('Response:', errorText);
            
            if (response.status === 403) {
                console.error('\n⚠️  This API key does not have access to the Generative Language API.');
                console.error('   Please enable the API in Google Cloud Console:');
                console.error('   1. Go to https://console.cloud.google.com/');
                console.error('   2. Navigate to APIs & Services > Library');
                console.error('   3. Search for "Generative Language API"');
                console.error('   4. Click Enable');
            }
            return;
        }
        
        const data = await response.json();
        if (data.models && data.models.length > 0) {
            console.log('\n✅ Available models:');
            data.models.forEach(model => {
                const name = model.name.replace('models/', '');
                const supportedMethods = model.supportedGenerationMethods || [];
                console.log(`  - ${name} (methods: ${supportedMethods.join(', ')})`);
            });
        } else {
            console.log('\n⚠️  No models found. The API might not be enabled.');
        }
    } catch (error) {
        console.error('❌ Error listing models:', error.message);
    }
}

// Test a specific model
async function testModel(modelName) {
    try {
        console.log(`\nTesting model: ${modelName}...`);
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent('Say "Hello"');
        const response = await result.response;
        console.log(`✅ ${modelName} works! Response:`, response.text());
        return true;
    } catch (error) {
        console.error(`❌ ${modelName} failed:`, error.message);
        return false;
    }
}

async function main() {
    await listModels();
    
    console.log('\n--- Testing individual models ---');
    const modelsToTest = [
        'gemini-2.5-flash',      // Latest fast model
        'gemini-2.5-pro',       // Latest pro model
        'gemini-2.0-flash',     // Stable 2.0 version
        'gemini-flash-latest',  // Latest flash (auto-updates)
        'gemini-pro-latest'     // Latest pro (auto-updates)
    ];
    
    for (const model of modelsToTest) {
        await testModel(model);
    }
}

main().catch(console.error);

