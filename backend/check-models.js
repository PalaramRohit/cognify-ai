const axios = require('axios');
require('dotenv').config();

async function listModels() {
  try {
    const response = await axios.get("https://openrouter.ai/api/v1/models", {
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`
      }
    });
    console.log('Available Models (Top 10):');
    response.data.data.slice(0, 10).forEach(m => console.log(`- ${m.id}`));
  } catch (error) {
    console.error('Error fetching models:', error.message);
  }
}

listModels();
