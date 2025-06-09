// Real test of the quantum engine
const { optimizeWithQuantumMath } = require('./lib/superprompt-integration-quantum.js');

async function testRealQuantum() {
  console.log('🔬 Testing REAL Quantum Engine');
  console.log('===============================');
  
  try {
    const result = await optimizeWithQuantumMath('write me code');
    console.log('🧮 Result:', JSON.stringify(result, null, 2));
    
    if (result.success) {
      console.log('✅ Quantum engine working!');
      console.log('📊 Math Score:', (result.mathematicalScore * 100).toFixed(1) + '%');
      console.log('🎯 Level:', result.optimizationLevel);
    } else {
      console.log('❌ Quantum engine failed');
    }
  } catch (error) {
    console.error('💥 Error:', error.message);
    console.error('Stack:', error.stack);
  }
}

testRealQuantum(); 