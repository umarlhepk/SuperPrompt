import { refineWithGlobalTrigger, testGlobalTriggerService, getGlobalTriggerServiceStatus } from '../lib/services/global-trigger-service';

async function main() {
  console.log('🚀 Testing Global Trigger Service Integration\n');
  
  // Display service status
  console.log('📊 Service Status:');
  const status = getGlobalTriggerServiceStatus();
  console.log(JSON.stringify(status, null, 2));
  console.log('');
  
  // Test basic connectivity
  console.log('🔌 Testing Service Connectivity...');
  const isServiceWorking = await testGlobalTriggerService();
  console.log(`Service Status: ${isServiceWorking ? '✅ Working' : '❌ Failed'}\n`);
  
  // Test different types of prompts
  const testPrompts = [
    {
      name: 'Simple Question',
      input: 'What is React?',
      type: 'question'
    },
    {
      name: 'Code Request',
      input: 'create a function to validate email',
      type: 'code'
    },
    {
      name: 'General Request',
      input: 'help me understand machine learning',
      type: 'explanation'
    },
    {
      name: 'Short Input',
      input: 'css tips',
      type: 'general'
    },
    {
      name: 'Empty Input',
      input: '',
      type: 'empty'
    }
  ];
  
  console.log('🧪 Testing Different Prompt Types:\n');
  
  for (const test of testPrompts) {
    console.log(`📝 Testing: ${test.name}`);
    console.log(`Input: "${test.input}"`);
    
    try {
      const result = await refineWithGlobalTrigger(test.input);
      
      console.log(`Status: ${result.success ? '✅ Success' : '⚠️ Fallback'}`);
      console.log(`Refined: "${result.refinedPrompt}"`);
      
      if (result.error) {
        console.log(`Error: ${result.error}`);
      }
      
      // Calculate enhancement metrics
      const originalLength = test.input.length;
      const refinedLength = result.refinedPrompt.length;
      const enhancement = originalLength > 0 ? 
        ((refinedLength - originalLength) / originalLength * 100).toFixed(1) : 'N/A';
      
      console.log(`Enhancement: ${enhancement}% increase in length`);
      
    } catch (error) {
      console.log(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
    
    console.log('─'.repeat(60));
  }
  
  // Test specific domain detection
  console.log('\n🎯 Testing Domain Detection:');
  
  const domainTests = [
    'create a React component with TypeScript',
    'analyze sales data using Python',
    'design a user interface for mobile app',
    'develop a marketing strategy for startup'
  ];
  
  for (const input of domainTests) {
    console.log(`\nInput: "${input}"`);
    
    try {
      const result = await refineWithGlobalTrigger(input);
      console.log(`Refined: "${result.refinedPrompt.substring(0, 100)}..."`);
    } catch (error) {
      console.log(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
  
  console.log('\n🎉 Global Trigger Service Testing Complete!');
}

// Handle command line execution
if (require.main === module) {
  main().catch(error => {
    console.error('❌ Test script failed:', error);
    process.exit(1);
  });
}

export { main as testGlobalTriggerService }; 