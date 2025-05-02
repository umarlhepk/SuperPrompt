import { portkeyService, dumpConfig, testConnection } from "../lib/portkey-client";

async function main() {
  try {
    console.log('Starting Portkey test script...');
    
    // Display the configuration used by Portkey
    console.log('Portkey configuration:');
    dumpConfig();
    
    // Test connection to Portkey API
    console.log('\nTesting Portkey API connection...');
    const connected = await testConnection();
    
    if (connected) {
      console.log('✅ Successfully connected to Portkey API!');
      
      // Test generating a simple persona
      console.log('\nTesting persona generation...');
      try {
        const persona = await portkeyService.generatePersona('Create a tech entrepreneur persona');
        console.log('Generated persona:', JSON.stringify(persona, null, 2));
        console.log('✅ Successfully generated a persona!');
      } catch (error) {
        console.error('❌ Failed to generate persona:', error);
      }
    } else {
      console.error('❌ Failed to connect to Portkey API');
      process.exit(1);
    }
  } catch (error) {
    console.error('❌ Test script failed with error:', error);
    process.exit(1);
  }
}

main(); 