/**
 * Cognify AI Orchestrator
 * Central intelligence engine for adaptive learning.
 */

const { adaptationClient, explainabilityClient, motivationClient } = require('../services/llmClients');
const Log = require('../models/Log');

/**
 * Main Orchestration Loop
 */
async function runOrchestrator(session, answerData) {
  const start = Date.now();
  console.log(`[Orchestrator] Running for session ${session.id} | Mode: ${session.mode}`);

  try {
    let parsedAdaptation;
    let explanationResult = { text: '' };
    let motivationResult = { text: '' };

    if (answerData.useLLM === false) {
      // --- MATHEMATICAL / ALGORITHMIC ENGINE ---
      const accuracy = answerData.currentAccuracy;
      const isCorrect = answerData.isCorrect;
      
      // Calculate SM-2 style retention gap and mode adaptation
      let recommendedMode = session.mode;
      let recommendedDifficulty = session.difficulty;
      let reason = "Maintaining current state.";

      if (accuracy > 0.8 && isCorrect) {
        recommendedDifficulty = 'hard';
        reason = "Mathematical Logic: High accuracy threshold met. Increasing difficulty.";
      } else if (accuracy < 0.5) {
        recommendedDifficulty = 'easy';
        recommendedMode = 'concept';
        reason = "Mathematical Logic: Low accuracy threshold. Downscaling difficulty and reverting to concept mode.";
      }

      parsedAdaptation = {
        recommendedMode,
        recommendedDifficulty,
        reason
      };

      if (session.mode === 'analogy') {
        explanationResult.text = `[Math Engine: Analogy] The concept of ${session.topic} operates similarly to fundamental mechanical gears. Every piece relies on the previous rotation.`;
      } else if (session.mode === 'quiz') {
        explanationResult.text = `[Math Engine: Logic Critique] User logic validation: ${isCorrect ? 'Pass' : 'Fail'}. Required parameter alignment was not satisfied by your input.`;
      } else {
        explanationResult.text = `[Math Engine: Concept] ${session.topic} is formally defined by its core axioms. This is a deterministic summary.`;
      }

      motivationResult.text = `[Math Engine] Protocol Active. Continue processing.`;

    } else {
      // --- LLM ENGINE (CEREBRAS) ---
      try {
        // 1. Analyze performance & Adapt
        const adaptationPrompt = `
          Topic: ${session.topic}
          Current Mode: ${session.mode}
          Current Difficulty: ${session.difficulty}
          Accuracy: ${answerData.currentAccuracy * 100}%
          Focus Score: ${session.focus_score}%
          User Input: ${answerData.userAnswer}
        `;

        const adaptationResult = await adaptationClient(
          `Decide if we should change teaching mode or difficulty based on performance.
          Respond in VALID JSON ONLY. No markdown, no conversational text.
          Format:
          {
            "recommendedMode": "concept" | "quiz" | "analogy",
            "recommendedDifficulty": "easy" | "medium" | "hard",
            "reason": "Brief reason for the change"
          }`,
          adaptationPrompt
        );

        try {
          parsedAdaptation = JSON.parse(adaptationResult.text.replace(/```json|```/g, '').trim());
        } catch (e) {
          console.error('Failed to parse adaptation JSON:', adaptationResult.text);
          parsedAdaptation = {
            recommendedMode: session.mode,
            recommendedDifficulty: session.difficulty,
            reason: "Neural adaptation parse fallback."
          };
        }

        // 2. Generate specialized explanation based on mode
        let systemPrompt = "";
        if (session.mode === 'analogy') {
          systemPrompt = "Explain the concept using a relatable, futuristic analogy. Be vivid.";
        } else if (session.mode === 'quiz') {
          systemPrompt = "Provide a deep logic critique of the user's answer. Point out exactly where their reasoning failed.";
        } else {
          systemPrompt = "Provide a clear, high-level explanation of the concept.";
        }

        const llmExplanation = await explainabilityClient(
          systemPrompt,
          `Topic: ${session.topic}. User said: ${answerData.userAnswer}`
        );
        explanationResult.text = llmExplanation.text;

        // 3. Generate Motivation
        const llmMotivation = await motivationClient(
          "Generate a short, neural-themed motivational boost.",
          `Accuracy is ${answerData.currentAccuracy}`
        );
        motivationResult.text = llmMotivation.text;
      } catch (llmError) {
        console.warn('LLM Engine Failed (Rate Limit or Network). Falling back to Math Engine:', llmError.message);
        
        // --- FALLBACK MATHEMATICAL ENGINE ---
        const accuracy = answerData.currentAccuracy;
        const isCorrect = answerData.isCorrect;
        
        let recommendedMode = session.mode;
        let recommendedDifficulty = session.difficulty;
        let reason = "Maintaining current state (LLM Offline).";

        if (accuracy > 0.8 && isCorrect) {
          recommendedDifficulty = 'hard';
          reason = "Fallback Logic: High accuracy threshold met. Increasing difficulty.";
        } else if (accuracy < 0.5) {
          recommendedDifficulty = 'easy';
          recommendedMode = 'concept';
          reason = "Fallback Logic: Low accuracy threshold. Downscaling difficulty.";
        }

        parsedAdaptation = { recommendedMode, recommendedDifficulty, reason };

        explanationResult.text = `[Math Fallback] Your answer logic was ${isCorrect ? 'Correct' : 'Incorrect'}. The neural link to Cerebras was temporarily unstable.`;
        motivationResult.text = `[System Restored] Re-establishing connection... Keep going!`;
      }
    }

    // 4. Persistence
    const latency = Date.now() - start;
    const log = new Log({
      sessionId: session.id,
      userId: session.userId,
      action: 'adaptation_cycle',
      metadata: {
        latency,
        adaptation: parsedAdaptation,
        mode: session.mode,
        engine: answerData.useLLM === false ? 'math' : 'llm'
      }
    });
    await log.save();

    return {
      state: 'focused',
      adaptedMode: parsedAdaptation.recommendedMode || session.mode,
      adaptedDifficulty: parsedAdaptation.recommendedDifficulty || session.difficulty,
      whyChanged: parsedAdaptation.reason,
      conceptExplanation: explanationResult.text,
      motivation: motivationResult.text
    };

  } catch (error) {
    console.error('Orchestration Error:', error.message);
    throw error;
  }
}

module.exports = { runOrchestrator };
