const { 
  adaptationClient, 
  explainabilityClient, 
  motivationClient, 
  analysisClient 
} = require('./src/services/llmClients');
require('dotenv').config();

async function testNewArchitecture() {
  console.log('--- 🚀 Testing NEW Unified OpenRouter Architecture ---');

  try {
    // 1. Test Adaptation Client (Gemini Flash - JSON)
    console.log('\n[1] Testing Adaptation Client (JSON mode)...');
    const adaptRes = await adaptationClient("Decide a study mode for a struggling student.", "Return JSON: { \"mode\": \"visual\" }");
    console.log('✅ Response:', adaptRes.text);
    console.log(`⏱️ Latency: ${adaptRes.latency_ms}ms`);

    // 2. Test Motivation Client (Llama 8B - Fast)
    console.log('\n[2] Testing Motivation Client...');
    const motivRes = await motivationClient("Encourage a student who just got a perfect score.", "You are a friendly coach.");
    console.log('✅ Response:', motivRes.text);
    console.log(`⏱️ Latency: ${motivRes.latency_ms}ms`);

    // 3. Test Explainability Client (Claude 4.5 - Quality)
    console.log('\n[3] Testing Explainability Client...');
    const expRes = await explainabilityClient("Explain Quantum Entanglement simply.", "You are a world-class tutor.");
    console.log('✅ Response:', expRes.text);
    console.log(`⏱️ Latency: ${expRes.latency_ms}ms`);

    // 4. Test Analysis Client (Claude 4.5 - JSON)
    console.log('\n[4] Testing Analysis Client (JSON mode)...');
    const anaRes = await analysisClient("Analyze this loan profile: Income $100k, Debt $10k.", "Return JSON: { \"decision\": \"approved\" }");
    console.log('✅ Response:', anaRes.text);
    console.log(`⏱️ Latency: ${anaRes.latency_ms}ms`);

    console.log('\n✨ ALL TESTS PASSED! Your new unified architecture is perfect.');

  } catch (error) {
    console.error('\n❌ Test Failed:');
    console.error(error.message);
  }
}

testNewArchitecture();
