// Test script for Portkey connection
const fetch = require('node-fetch');
require('dotenv').config();

async function main() {
  try {
    console.log('Testing Portkey connection...');
    
    // Get API key and trim any trailing % signs
    const apiKey = process.env.VITE_PORTKEY_API_KEY?.replace(/%+$/, '') || '';
    const virtualKey = process.env.VITE_PORTKEY_VIRTUAL_KEY || '';
    const projectName = process.env.VITE_PORTKEY_PROJECT_NAME?.replace(/%+$/, '') || 'nueway.ai';
    
    console.log('Using configuration:');
    console.log('- Project name:', projectName);
    console.log('- API key (masked):', apiKey ? `${apiKey.substring(0, 3)}...${apiKey.slice(-3)}` : 'not set');
    console.log('- Virtual key:', virtualKey);
    
    // Make a simple chat completion request to test the connection
    const response = await fetch('https://api.portkey.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-portkey-api-key': decodeURIComponent(apiKey),
        'x-portkey-virtual-key': virtualKey,
        'x-portkey-project': projectName
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: 'Say hello' }],
        max_tokens: 50,
        project: projectName
      })
    });
    
    const responseText = await response.text();
    
    if (!response.ok) {
      try {
        const errorData = JSON.parse(responseText);
        throw new Error(`Connection failed (${response.status}): ${JSON.stringify(errorData)}`);
      } catch (e) {
        if (e instanceof SyntaxError) {
          throw new Error(`Connection failed (${response.status}): ${responseText}`);
        }
        throw e;
      }
    }
    
    try {
      const data = JSON.parse(responseText);
      console.log('Response:', data);
      console.log('✅ Connection successful!');
    } catch (e) {
      console.log('Response (not JSON):', responseText);
      console.log('✅ Received response, but not in JSON format');
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error);
    process.exit(1);
  }
}

main(); 