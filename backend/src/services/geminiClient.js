const { callCerebras } = require('./llmClients');
require('dotenv').config();

async function generateInterviewResponse(chatHistory, newText, role, techStack, difficulty) {
  try {
    const systemPrompt = `You are a strict but helpful technical interviewer conducting a Mock Interview. 
Target Role: ${role}
Tech Stack: ${techStack}
Difficulty: ${difficulty}

Keep your responses conversational, spoken-word friendly, and relatively brief (1-3 sentences) since this is a voice-to-voice interview. Ask one follow-up question at a time. Evaluate the user's previous answer briefly before moving on.`;

    const response = await callCerebras("llama3.1-8b", systemPrompt, newText, false);
    return response.text;
  } catch (error) {
    console.error("Interview AI Error:", error);
    return "I'm sorry, my connection was interrupted. Could you repeat that?";
  }
}

module.exports = {
  generateInterviewResponse
};
