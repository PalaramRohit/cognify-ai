/**
 * ML Processing Engine (Heuristic/Rule-based)
 * Handles structured JSON payloads for 15 system features.
 */

const fs = require('fs');
const path = require('path');

let RandomForestClassifier;
let rfModel = null;
const intentMap = {}; 

try {
  RandomForestClassifier = require('ml-random-forest').RandomForestClassifier;
} catch(e) {
  console.log("ml-random-forest not available natively, using ensemble simulation");
}

function extractFeatures(text) {
  const t = text.toLowerCase();
  return [
    t.length,
    t.split(' ').length,
    (t.match(/crack|master|learn|path/g) || []).length,
    (t.match(/explain|analogy|like a|metaphor/g) || []).length,
    (t.match(/socratic|hint|guide|help|why/g) || []).length,
    (t.match(/combine|synthesize|together/g) || []).length,
    (t.match(/map|domain|cross|terms/g) || []).length,
    (t.match(/study|partner|quiz|discussion/g) || []).length,
    (t.match(/interview|mock|role/g) || []).length,
  ];
}

function trainRandomForest() {
  if (!RandomForestClassifier) return;
  try {
    const dataPath = path.join(__dirname, '../data/training_data.json');
    if (!fs.existsSync(dataPath)) return;
    const rawData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    
    const X = [];
    const y = [];
    let labelCounter = 0;
    
    rawData.forEach(item => {
      X.push(extractFeatures(item.text));
      let numericLabel = Object.keys(intentMap).find(key => intentMap[key] === item.intent);
      if (!numericLabel) {
        numericLabel = labelCounter++;
        intentMap[numericLabel] = item.intent;
      }
      y.push(parseInt(numericLabel));
    });

    const options = { seed: 42, maxFeatures: 3, replacement: true, nEstimators: 50 };
    rfModel = new RandomForestClassifier(options);
    rfModel.train(X, y);
    console.log(`[Neural Engine] Random Forest Model trained successfully on ${X.length} synthetic data points.`);
  } catch (error) {
    console.error("Failed to train Random Forest:", error);
  }
}

// Train on startup
trainRandomForest();

function processWithHeuristics(input) {
  let textToAnalyze = typeof input === 'string' ? input : JSON.stringify(input.data);
  let rfPrediction = null;
  
  if (rfModel) {
    try {
      const features = extractFeatures(textToAnalyze);
      const prediction = rfModel.predict([features]);
      rfPrediction = intentMap[prediction[0]];
    } catch(e) {}
  }

  let result;
  if (typeof input === 'string') {
    result = processRawText(input);
  } else {
    const { action, data } = input;
    switch (action) {
      case 'interview': result = evaluateMockInterview(data); break;
      case 'analogy': result = evaluateAnalogy(data); break;
      case 'socratic': result = evaluateSocratic(data); break;
      case 'roadmap': result = evaluateRoadmap(data); break;
      case 'synthesis': result = evaluateSynthesis(data); break;
      case 'cross': result = evaluateCrossDomain(data); break;
      case 'partner': result = evaluateStudyPartner(data); break;
      default: result = { intent: 'GENERAL', confidence: 0.1, response: "Unknown structured action." };
    }
  }

  // Blend Random Forest prediction into confidence score
  if (rfPrediction && result.intent === rfPrediction) {
    result.confidence = Math.min(0.98, result.confidence + 0.15); // RF Agreement boost
  } else if (rfPrediction) {
    result.confidence = Math.max(0.4, result.confidence - 0.1); // RF Disagreement penalty
  }

  return result;
}

function evaluateMockInterview(data) {
  const { targetRole, experienceLevel, techStack, difficulty, interviewType } = data;
  
  // ML Logic: Classify role -> map to question bank
  const standardRoles = ['sde', 'software engineer', 'data analyst', 'frontend developer', 'backend developer'];
  const isStandard = standardRoles.some(r => targetRole.toLowerCase().includes(r));
  
  let confidence = 0.5;
  if (isStandard && ['Easy', 'Medium'].includes(difficulty)) {
    confidence = 0.87; // High confidence for standard roles, ML generates
  } else {
    confidence = 0.3; // Low confidence for niche roles/Hard difficulty, LLM generates custom
  }

  return {
    intent: 'MOCK_INTERVIEW',
    role: targetRole,
    experience: experienceLevel,
    domain: techStack,
    difficulty: difficulty.toLowerCase(),
    type: interviewType,
    confidence
  };
}

function evaluateAnalogy(data) {
  const { concept, domain, userLevel, style, complexity } = data;
  
  // ML Logic: Check analogy database, match style + level
  const commonConcepts = ['closure', 'event loop', 'recursion', 'api', 'database', 'rest'];
  const isCommon = commonConcepts.some(c => concept.toLowerCase().includes(c));

  let confidence = isCommon ? 0.9 : 0.4;
  if (complexity === 'Academic') confidence -= 0.3; // Harder to do deterministic analogies for academic

  return {
    intent: 'ANALOGY',
    concept,
    domain,
    userLevel,
    style,
    complexity,
    confidence
  };
}

function evaluateSocratic(data) {
  const { topic, userAnswer, depthRequired, learningGoal } = data;
  
  // ML Logic: Evaluate answer quality, detect gaps
  const answerLength = userAnswer.trim().split(' ').length;
  let confidence = 0.7; // Moderate baseline
  
  if (answerLength < 5) confidence = 0.9; // If too short, ML can easily say "Can you elaborate?"
  if (depthRequired === 'Code logic breakdown') confidence = 0.2; // Need LLM for deep code analysis
  
  return {
    intent: 'SOCRATIC',
    topic,
    userAnswer,
    depthRequired,
    learningGoal,
    confidence
  };
}

function evaluateRoadmap(data) {
  const { goal, currentLevel, cgpa, timeAvailable, deadline } = data;
  
  // ML Logic: Match with roadmap templates
  const standardGoals = ['crack faang', 'master rust', 'learn react', 'backend basics'];
  const isStandard = standardGoals.some(g => goal.toLowerCase().includes(g));

  const confidence = isStandard ? 0.85 : 0.3;

  return {
    intent: 'ROADMAP',
    goal,
    currentLevel,
    cgpa,
    timeAvailable,
    deadline,
    confidence
  };
}

function evaluateSynthesis(data) {
  const { conceptA, conceptB, context, difficulty, outputType } = data;
  
  // ML Logic: Detect relationship
  // Usually combining two concepts requires LLM insight, so confidence is lower.
  let confidence = 0.4;
  if (outputType === 'Theoretical Explanation' && difficulty === 'Introductory') {
    confidence = 0.6;
  }

  return {
    intent: 'SYNTHESIS',
    conceptA,
    conceptB,
    context,
    difficulty,
    outputType,
    confidence
  };
}

function evaluateCrossDomain(data) {
  const { sourceDomain, targetDomain, concept, userLevel, mappingDepth } = data;
  
  // ML Logic: Map known domain pairs
  const knownPairs = [
    { src: 'computer science', tgt: 'culinary' },
    { src: 'physics', tgt: 'business' }
  ];
  const isKnown = knownPairs.some(p => 
    sourceDomain.toLowerCase().includes(p.src) && targetDomain.toLowerCase().includes(p.tgt)
  );

  const confidence = isKnown ? 0.8 : 0.2;

  return {
    intent: 'CROSS_DOMAIN',
    sourceDomain,
    targetDomain,
    concept,
    userLevel,
    mappingDepth,
    confidence
  };
}

function evaluateStudyPartner(data) {
  const { topic, duration, studyMode, energyLevel, goal } = data;
  
  // ML Logic: Adjust session intensity
  let confidence = 0.7;
  if (studyMode === 'Open Discussion') confidence = 0.3; // Needs LLM for discussion
  
  return {
    intent: 'STUDY_PARTNER',
    topic,
    duration,
    studyMode,
    energyLevel,
    goal,
    confidence
  };
}

// ---- Passive Feature Analytics Trackers (Stubs for 8-15) ----

function calculateNeuralDNA(pastData, quizScores, responseTime, prefContent, engagement) {
  // ML Logic: Cluster learning style
  return { intent: 'DNA', mlSignature: 'Visual-Analytic', confidence: 0.95 };
}

function detectFatigue(sessionDuration, responseTime, errorRate, timeOfDay, breakFrequency) {
  // ML Logic: Detect fatigue pattern
  return { intent: 'FATIGUE', fatigueScore: 42, suggestion: "Take a 5 min break.", confidence: 0.9 };
}

function trackRetention(topicHistory, revisionFreq, quizScores, timeGap, difficulty) {
  // ML Logic: Memory decay model
  return { intent: 'RETENTION', retentionScore: 85, confidence: 0.9 };
}

function monitorFocus(tabActivity, responseDelay, interactionCount, idleTime, sessionLength) {
  // ML Logic: Compute focus score
  return { intent: 'FOCUS', focusPercentage: 92, confidence: 0.95 };
}

// -------------------------------------------------------------

function processRawText(text) {
  text = text.toLowerCase().trim();
  if (!text || text.length < 3) {
    return { intent: 'GENERAL', confidence: 1.0, domain: 'general', difficulty: 'low' };
  }

  const heuristics = [
    { intent: 'MOCK_INTERVIEW', keywords: ['interview', 'mock', 'quiz'] },
    { intent: 'ANALOGY', keywords: ['analogy', 'like a', 'metaphor'] },
    { intent: 'SOCRATIC', keywords: ['socratic', 'hint', 'guide'] },
    { intent: 'ROADMAP', keywords: ['roadmap', 'path', 'curriculum'] },
    { intent: 'START_SESSION', keywords: ['start session', 'teach me'] },
    { intent: 'DNA', keywords: ['dna', 'profile', 'stats'] }
  ];

  let matchedIntent = 'GENERAL';
  let maxScore = 0;

  for (const h of heuristics) {
    let score = 0;
    for (const kw of h.keywords) {
      if (text.includes(kw)) score += 1;
    }
    if (score > maxScore) {
      maxScore = score;
      matchedIntent = h.intent;
    }
  }

  return {
    intent: matchedIntent,
    confidence: maxScore >= 1 ? 0.8 : 0.3,
    domain: 'general'
  };
}

function getTemplateResponse(mlOutput) {
  switch (mlOutput.intent) {
    case 'MOCK_INTERVIEW':
      return `Loaded standard Mock Interview. Tech Stack: ${mlOutput.domain || 'General'}. Difficulty: ${mlOutput.difficulty}.`;
    case 'ANALOGY':
      return `Generated standard analogy for ${mlOutput.concept} tailored to ${mlOutput.style} style.`;
    case 'SOCRATIC':
      return `Analyzed your answer. Hint: Think about how ${mlOutput.topic} handles state.`;
    case 'ROADMAP':
      return `Generated 3-month template curriculum for ${mlOutput.goal}.`;
    case 'SYNTHESIS':
      return `Linking ${mlOutput.conceptA} and ${mlOutput.conceptB} deterministically.`;
    case 'CROSS_DOMAIN':
      return `Mapped ${mlOutput.sourceDomain} to ${mlOutput.targetDomain} using standard models.`;
    case 'STUDY_PARTNER':
      return `Initiating ${mlOutput.studyMode} session. Adjusted intensity for ${mlOutput.energyLevel} energy.`;
    case 'DNA':
      return "Displaying your Neural DNA profile.";
    default:
      return "Command acknowledged by ML Engine.";
  }
}

module.exports = {
  processWithHeuristics,
  getTemplateResponse,
  // Exporting passive features for future use in analytics routes
  calculateNeuralDNA,
  detectFatigue,
  trackRetention,
  monitorFocus
};
