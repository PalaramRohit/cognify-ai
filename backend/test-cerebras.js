/**
 * Cerebras Connectivity Test Script
 */

const axios = require('axios');
require('dotenv').config();

const CEREBRAS_API_KEY = process.env.CEREBRAS_API_KEY;

async function testCerebras() {
  console.log('--------------------------------------------------');
  console.log('🧠 Starting Cerebras Connectivity Test...');
  console.log('Model: llama3.1-8b');
  console.log('--------------------------------------------------');

  if (!CEREBRAS_API_KEY) {
    console.error('❌ ERROR: CEREBRAS_API_KEY is missing in .env');
    return;
  }

  try {
    const start = Date.now();
    const response = await axios.post(
      "https://api.cerebras.ai/v1/chat/completions",
      {
        model: "llama3.1-8b",
        messages: [
          { role: "system", content: "You are a helpful assistant." },
          { role: "user", content: "Respond with 'Cerebras Neural Link Established' if you receive this." }
        ],
        max_tokens: 50
      },
      {
        headers: {
          "Authorization": `Bearer ${CEREBRAS_API_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    const latency = Date.now() - start;
    const text = response.data.choices[0].message.content;

    console.log('✅ SUCCESS!');
    console.log(`⏱️  Latency: ${latency}ms`);
    console.log(`💬 Response: ${text}`);
    console.log('--------------------------------------------------');
  } catch (error) {
    console.error('❌ FAILED!');
    console.error('Error:', error.response?.data || error.message);
    console.log('--------------------------------------------------');
  }
}

testCerebras();
