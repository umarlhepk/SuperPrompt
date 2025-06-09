// Real test of the quantum engine using ES modules
import { optimizeWithQuantumMath, getQuantumAnalysis } from './lib/superprompt-integration-quantum.js';

async function testRealQuantum() {
  console.log('🔬 Testing REAL Quantum Engine');
  console.log('===============================');
  
  try {
    console.log('📊 Engine Analysis:');
    const analysis = getQuantumAnalysis();
    console.log(JSON.stringify(analysis, null, 2));
    
    console.log('\n🧮 Testing optimization...');
    const result = await optimizeWithQuantumMath('write me code');
    console.log('Result:', JSON.stringify(result, null, 2));
    
    if (result.success) {
      console.log('\n✅ Quantum engine working!');
      console.log('📊 Math Score:', (result.mathematicalScore * 100).toFixed(1) + '%');
      console.log('🎯 Level:', result.optimizationLevel);
      console.log('⚡ Time:', result.processingTime + 'ms');
    } else {
      console.log('\n❌ Quantum engine failed');
      if (result.error) console.log('Error:', result.error);
    }
  } catch (error) {
    console.error('💥 Error:', error.message);
    console.error('Stack:', error.stack);
  }
}

testRealQuantum(); 