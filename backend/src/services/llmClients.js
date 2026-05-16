const axios = require('axios');
require('dotenv').config();

const CEREBRAS_API_KEY = process.env.CEREBRAS_API_KEY;

const MODEL_MAP = {
  adaptation: "llama3.1-8b",
  explainability: "llama3.1-8b",
  motivation: "llama3.1-8b",
  analysis: "llama3.1-8b",
  questionGen: "llama3.1-8b"
};

/**
 * Core Cerebras Caller
 */
async function callCerebras(model, systemPrompt, userPrompt, expectJSON = false) {
  const start = Date.now();
  try {
    const response = await axios.post(
      "https://api.cerebras.ai/v1/chat/completions",
      {
        model: model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        temperature: expectJSON ? 0.2 : 0.7,
        max_tokens: 4000,
        // Response format is handled via prompt for now as Cerebras 
        // follows instructions very well.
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

    console.log(`[LLM] model=${model} latency=${latency}ms status=success`);

    return {
      text: text,
      latency_ms: latency,
      model: model,
      provider: 'cerebras'
    };
  } catch (error) {
    const latency = Date.now() - start;
    console.error(`Cerebras Error [${model}]:`, error.response?.data || error.message);
    throw new Error(`Cerebras [${model}] failed: ${error.message}`);
  }
}

/**
 * Named Client Exports
 */
const adaptationClient = (systemPrompt, userPrompt) => 
  callCerebras(MODEL_MAP.adaptation, systemPrompt, userPrompt, true);

const explainabilityClient = (systemPrompt, userPrompt) => 
  callCerebras(MODEL_MAP.explainability, systemPrompt, userPrompt, false);

const motivationClient = (systemPrompt, userPrompt) => 
  callCerebras(MODEL_MAP.motivation, systemPrompt, userPrompt, false);

const analysisClient = (systemPrompt, userPrompt) => 
  callCerebras(MODEL_MAP.analysis, systemPrompt, userPrompt, true);

module.exports = {
  MODEL_MAP,
  adaptationClient,
  explainabilityClient,
  motivationClient,
  analysisClient,
  callCerebras
};
