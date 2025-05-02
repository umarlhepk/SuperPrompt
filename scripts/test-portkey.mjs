// Test script for Portkey connection
import fetch from 'node-fetch';
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config({ path: resolve(__dirname, '../.env') });

async function main() {
  try {
    console.log('Testing Portkey connection...');
    
    // Get API key and trim any trailing % signs
    const apiKey = process.env.VITE_PORTKEY_API_KEY?.replace(/%+$/, '') || '';
    const virtualKey = process.env.VITE_PORTKEY_VIRTUAL_KEY || '';
    
    // Possible project names to try
    const possibleProjects = ['APG test', 'nueway.ai', ''];
    
    console.log('Using configuration:');
    console.log('- API key (masked):', apiKey ? `${apiKey.substring(0, 3)}...${apiKey.slice(-3)}` : 'not set');
    console.log('- Virtual key:', virtualKey);
    console.log('- Will try these project names:', possibleProjects);
    
    // Decode the URL-encoded API key if needed
    const decodedApiKey = apiKey.includes('%') ? decodeURIComponent(apiKey) : apiKey;
    
    // Try each possible project name
    for (const projectName of possibleProjects) {
      console.log(`\nTrying with project name: "${projectName}"`);
      
      // Make a simple chat completion request to test the connection
      const response = await fetch('https://api.portkey.ai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-portkey-api-key': decodedApiKey,
          'x-portkey-virtual-key': virtualKey,
          // Only set the project header if we have a project name
          ...(projectName ? { 'x-portkey-project': projectName } : {})
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [{ role: 'user', content: 'Say hello' }],
          max_tokens: 50
          // Removed project from body to avoid conflicts
        })
      });
      
      const responseText = await response.text();
      
      if (!response.ok) {
        try {
          const errorData = JSON.parse(responseText);
          console.error(`❌ Failed with project "${projectName}":`, JSON.stringify(errorData));
        } catch (e) {
          console.error(`❌ Failed with project "${projectName}" (not JSON):`, responseText);
        }
      } else {
        try {
          const data = JSON.parse(responseText);
          console.log('Response:', data);
          console.log(`✅ SUCCESS with project name: "${projectName}"`);
          // Exit the loop once we find a working project
          return;
        } catch (e) {
          console.log('Response (not JSON):', responseText);
          console.log(`✅ Response received with project "${projectName}", but not in JSON format`);
        }
      }
    }
    
    console.error('❌ All project names failed');
    process.exit(1);
    
  } catch (error) {
    console.error('❌ Test failed:', error);
    process.exit(1);
  }
}

main(); 