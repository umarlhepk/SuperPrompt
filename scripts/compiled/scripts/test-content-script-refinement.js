"use strict";
/**
 * Test script for Global Trigger Service in Content Script Context
 *
 * This script tests whether the refinement works properly in a browser-like
 * environment similar to content scripts, avoiding service worker limitations.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.testContentScriptRefinement = testContentScriptRefinement;
const global_trigger_service_1 = require("../lib/services/global-trigger-service");
// Mock browser environment variables for testing
if (typeof global !== 'undefined') {
    // Node.js environment - mock import.meta.env
    const mockEnv = {
        VITE_PORTKEY_API_KEY: process.env.VITE_PORTKEY_API_KEY || '',
        VITE_PORTKEY_VIRTUAL_KEY: process.env.VITE_PORTKEY_VIRTUAL_KEY || 'gemini-f56a0f',
        VITE_PORTKEY_PROJECT_NAME: process.env.VITE_PORTKEY_PROJECT_NAME || 'APG test'
    };
    // Mock import.meta for Node.js testing
    global.importMeta = { env: mockEnv };
}
async function testContentScriptRefinement() {
    console.log('🧪 Testing Global Trigger Service in Content Script Context\n');
    try {
        // Display service status
        console.log('📊 Service Status:');
        const status = (0, global_trigger_service_1.getGlobalTriggerServiceStatus)();
        console.log(JSON.stringify(status, null, 2));
        console.log('');
        // Test with a simple prompt
        const testInput = 'create a React component';
        console.log(`🔤 Testing with input: "${testInput}"`);
        const startTime = Date.now();
        const result = await (0, global_trigger_service_1.refineWithGlobalTrigger)(testInput);
        const endTime = Date.now();
        console.log(`⏱️  Time taken: ${endTime - startTime}ms\n`);
        if (result.success) {
            console.log('✅ Refinement Successful!');
            console.log(`📝 Original: "${result.originalText}"`);
            console.log(`🚀 Refined: "${result.refinedPrompt}"`);
            // Calculate improvement metrics
            const improvement = ((result.refinedPrompt.length - result.originalText.length) / result.originalText.length * 100).toFixed(1);
            console.log(`📈 Enhancement: +${improvement}% length increase`);
        }
        else {
            console.log('⚠️  Used Fallback Refinement');
            console.log(`📝 Original: "${result.originalText}"`);
            console.log(`🔧 Fallback: "${result.refinedPrompt}"`);
            if (result.error) {
                console.log(`❌ Error: ${result.error}`);
            }
        }
        console.log('\n🎉 Content Script Refinement Test Complete!');
        // Test a few more quick examples
        console.log('\n🔄 Quick Additional Tests:');
        const quickTests = [
            'What is TypeScript?',
            'help with CSS animations',
            'analyze customer data'
        ];
        for (const test of quickTests) {
            try {
                const quickResult = await (0, global_trigger_service_1.refineWithGlobalTrigger)(test);
                const status = quickResult.success ? '✅' : '⚠️';
                console.log(`${status} "${test}" → "${quickResult.refinedPrompt.substring(0, 60)}..."`);
            }
            catch (error) {
                console.log(`❌ "${test}" → Error: ${error instanceof Error ? error.message : 'Unknown'}`);
            }
        }
    }
    catch (error) {
        console.error('❌ Test failed:', error);
        if (error instanceof Error) {
            console.error('Error details:', {
                name: error.name,
                message: error.message,
                stack: error.stack?.split('\n').slice(0, 5).join('\n')
            });
        }
    }
}
// Run the test
if (require.main === module) {
    testContentScriptRefinement().catch(error => {
        console.error('💥 Critical test failure:', error);
        process.exit(1);
    });
}
