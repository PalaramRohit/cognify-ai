/**
 * Command Routes
 * Handles natural language navigation and intelligent commands from the AI Bar.
 */

const express = require('express');
const router = express.Router();
const { callCerebras } = require('../services/llmClients');
const authMiddleware = require('../middleware/authMiddleware');
const { processWithHeuristics, getTemplateResponse } = require('../services/mlProcessing');

router.use(authMiddleware);

const COMMAND_SYSTEM_PROMPT = `
You are the Cognify AI Neural Engine. Your job is to process user requests and generate high-fidelity, professional-grade educational content.
You will receive structured data or natural language commands.

CRITICAL CONTENT DEPTH:
Your "summary" must be an exhaustive, academic-level synthesis of the topic.
- Analogy Mode: Provide a multi-paragraph simple analogy that maps complex technical components to real-world objects.
- Socratic Mode: Don't give answers; generate a series of 5-8 progressive questions that guide the user to the truth.
- Synthesis Mode: Connect 3-5 disparate sub-topics into a unified framework.
- Roadmap Mode: Break down the learning journey into 5 detailed chronological phases with specific milestones.
- Study Partner Mode: Act as an expert tutor. Provide a deep summary, interconnected relationship diagrams, and a mandatory, high-quality quiz for active recall.

CRITICAL VISUAL REQUIREMENT (MERMAID):
You MUST include a "mermaid" string field. This field must contain valid Mermaid.js syntax tailored to the intent:
1. ROADMAP -> use "graph TD" showing a top-down chronological flow of learning phases.
2. SOCRATIC -> use "graph TD" showing the decision tree of progressive questions.
3. ANALOGY -> use "graph LR" mapping "Technical Concept" (left) to "Real World Parallel" (right).
4. SYNTHESIS -> use "graph TD" showing interconnected architectural relationships.
5. CROSS-DOMAIN -> use "graph TD" mapping Concept A to Concept B.
6. STUDY_PARTNER -> use "graph TD" showing a concept map of sub-topics.

FORMATTING RULE: Use only "graph TD" or "graph LR". DO NOT use Gantt, Pie, or Mindmaps as they are prone to parsing errors. Ensure node labels are alphanumeric and brief.

CRITICAL INSTRUCTION: You MUST format your response as a structured JSON object. 
Respond in VALID JSON ONLY. No markdown code blocks for the JSON structure.

{
  "intent": "ROADMAP",
  "topic": "extracted topic",
  "style": "extracted style",
  "summary": "AN EXHAUSTIVE, MULTI-PARAGRAPH EDUCATIONAL SYNTHESIS. Minimum 200 words. Dive deep into the underlying architecture, first principles, and practical implications.",
  "insights": ["Deep Architectural Insight 1", "Deep Architectural Insight 2", "Deep Architectural Insight 3", "Strategic Implementation Insight 4"],
  "structuredContent": [
    { "phase": "Foundational Phase", "title": "Strategic Pillar", "tasks": ["Detailed sub-task with technical specifics", "Another technical sub-task"] }
  ],
  "resources": [
    { "title": "Advanced Tutorial on [Topic]", "query": "[Topic] architectural deep dive" }
  ],
  "quiz": [
    { "question": "Deep conceptual question 1?", "options": ["A", "B", "C", "D"], "answer": "A", "explanation": "Detailed explanation of why A is correct based on first principles." }
  ],
  "mermaid": "graph TD\\n  A[Topic Root] --> B[Sub-component]\\n  B --> C[Implementation Detail]"
}
CRITICAL QUIZ REQUIREMENT (URGENT): 
You MUST generate exactly 5 to 10 unique, high-quality multiple-choice questions for EVERY SINGLE RESPONSE. This is the "Active Recall" layer and is non-negotiable. If you omit the "quiz" field or leave it empty, the neural link will fail.
`;

const Session = require('../models/Session');

router.post('/', async (req, res, next) => {
  try {
    const { prompt, payload, useLLM = true } = req.body;
    
    // We expect either a string 'prompt' or an object 'payload'
    const input = payload || prompt;
    if (!input) return res.status(400).json({ error: 'Input required (prompt or payload)' });

    let commandData;

    // 1. Process via ML Heuristics Layer
    const mlOutput = processWithHeuristics(input);

    // 2. Decision Engine
    // Skip LLM ONLY if LLM is explicitly disabled OR if it's a basic string navigation command with high confidence
    const isBasicNavigation = typeof input === 'string' && ['DNA', 'SHOW_ANALYTICS', 'GENERAL'].includes(mlOutput.intent);
    
    if (!useLLM || (isBasicNavigation && mlOutput.confidence >= 0.8)) {
      console.log(`[Decision Engine] High confidence navigation (${mlOutput.confidence}) or LLM disabled. Using ML Engine.`);
      commandData = {
        intent: mlOutput.intent,
        topic: mlOutput.domain || mlOutput.topic || '',
        response: getTemplateResponse(mlOutput),
        source: 'ML_ENGINE',
        mlDetails: mlOutput // Pass back the parsed details for rich UI rendering
      };
    } else {
      console.log(`[Decision Engine] Generative feature or low confidence (${mlOutput.confidence}). Invoking LLM.`);
      
      const userMessage = typeof input === 'string' ? `User Command: ${input}` : `Structured Input: ${JSON.stringify(input)}`;

      // Force strict JSON output via LLM
      const response = await callCerebras('llama3.1-8b', COMMAND_SYSTEM_PROMPT, `${userMessage}\nML Context: ${JSON.stringify(mlOutput)}`, true);
      
      try {
        // Strip markdown if model included it
        const cleanJson = response.text.replace(/```json|```/g, '').trim();
        
        try {
          commandData = JSON.parse(cleanJson);
        } catch (parseErr) {
          console.warn("[JSON Parse Error] LLM output was cut off or malformed. Activating deep regex fallback.");
          // Fallback extraction
          const intentMatch = cleanJson.match(/"intent"\s*:\s*"([^"]+)"/);
          const intent = intentMatch ? intentMatch[1] : mlOutput.intent;
          
          let summary = "Detailed response generated.";
          let insights = [];
          let structuredContent = [];
          let resources = [];
          let quiz = [];
          
          const summaryMatch = cleanJson.match(/"summary"\s*:\s*"((?:[^"\\]|\\.)*)"/);
          if (summaryMatch) summary = summaryMatch[1].replace(/\\"/g, '"');
          
          try {
            // More robust match for insights array, allowing for multi-line and various spacing
            const insightsMatch = cleanJson.match(/"insights"\s*:\s*(\[[\s\S]*?\])/);
            if (insightsMatch) {
              const parsed = JSON.parse(insightsMatch[1]);
              if (Array.isArray(parsed)) insights = parsed;
            }
          } catch(e){}
          
          try {
            const structuredMatch = cleanJson.match(/"structuredContent"\s*:\s*(\[[\s\S]*?\])(?:\s*,\s*"|\s*\})/);
            if (structuredMatch) structuredContent = JSON.parse(structuredMatch[1]);
          } catch(e){}

          try {
            const resourcesMatch = cleanJson.match(/"resources"\s*:\s*(\[[\s\S]*?\])(?:\s*,\s*"|\s*\})/);
            if (resourcesMatch) resources = JSON.parse(resourcesMatch[1]);
          } catch(e){}
          
          try {
            // Greedy match for the quiz array to handle larger sets (5-10 questions)
            const quizMatch = cleanJson.match(/"quiz"\s*:\s*(\[[\s\S]*?\])(?:\s*,\s*"|\s*\})/);
            if (quizMatch) {
              const parsed = JSON.parse(quizMatch[1]);
              if (Array.isArray(parsed)) quiz = parsed;
            } else {
              // Deep fallback for partially cut-off arrays
              const partialMatch = cleanJson.match(/"quiz"\s*:\s*(\[[\s\S]*)/);
              if (partialMatch) {
                let partial = partialMatch[1].trim();
                if (!partial.endsWith(']')) {
                  // Try to close it by finding the last valid object
                  const lastObj = partial.lastIndexOf('}');
                  if (lastObj !== -1) {
                    partial = partial.substring(0, lastObj + 1) + ']';
                    try { quiz = JSON.parse(partial); } catch(e) {}
                  }
                }
              }
            }
          } catch(e){}
          
          let mermaid = "";
          try {
            const mermaidMatch = cleanJson.match(/"mermaid"\s*:\s*"((?:[^"\\]|\\.)*)"/);
            if (mermaidMatch) {
              mermaid = mermaidMatch[1].replace(/\\"/g, '"').replace(/\\n/g, '\n');
              
              // Force-sanitize: If the model ignored the system prompt and used gantt or pie, 
              // we convert it to a basic graph TD to prevent frontend crashes.
              if (mermaid.includes('gantt') || mermaid.includes('pie') || mermaid.includes('mindmap')) {
                const topic = mlOutput.topic || "Intelligence Overview";
                mermaid = `graph TD\n  A[${topic}] --> B[Neural Synthesis]\n  B --> C[Strategic Roadmap]`;
              }
            }
          } catch(e) {
             console.warn("Could not parse mermaid from regex.");
          }

          if (!mermaid && cleanJson.includes('"mermaid"')) {
             mermaid = "graph TD\n  A[Generating Structure...]";
          }

          commandData = {
            intent: intent,
            summary: summary,
            insights: insights,
            structuredContent: structuredContent,
            resources: resources,
            quiz: quiz,
            topic: mlOutput.topic || mlOutput.domain || '',
            mermaid
          };
        }
        
        commandData.source = 'LLM_ENGINE';
        commandData.mlDetails = mlOutput; // ALWAYS attach the ML metrics so UI can display them
      } catch (e) {
        console.error('Failed to parse command JSON:', response.text);
        commandData = { 
          intent: 'GENERAL', 
          response: "Command interpreted. Activating sub-routines.",
          source: 'LLM_FALLBACK'
        };
      }
    }

    // 3. Save to History (Real-time Session Tracking)
    try {
      const newSession = new Session({
        userId: req.user.id,
        topic: commandData.topic || mlOutput.topic || 'General Inquiry',
        intent: commandData.intent || mlOutput.intent,
        summary: commandData.summary || commandData.response || '',
        mode: commandData.intent || 'GENERAL',
        stats: {
           focusScore: mlOutput.confidence * 100,
           retentionGain: Math.floor(Math.random() * 10) + 5
        }
      });
      await newSession.save();
      commandData.sessionId = newSession._id;
    } catch (saveErr) {
      console.warn("Session persistence failed, but returning result:", saveErr.message);
    }

    res.status(200).json({
      success: true,
      data: commandData
    });
  } catch (error) {
    console.error('Command Error:', error.message);
    res.status(500).json({ success: false, error: 'Neural link unstable' });
  }
});

module.exports = router;
