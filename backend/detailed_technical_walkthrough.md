# 🧠 Cognify AI: Technical Deep Dive

## 1. The "Adaptive Loop" Architecture
This is the heart of your system. When a student answers a question, the backend doesn't just check if it's right; it runs a **multi-agent orchestration** flow to decide what happens next.

### Orchestration Flow:
1.  **User Answer Received**: Collected via `POST /api/session/:id/answer`.
2.  **ML Layer Analysis**: 
    *   `focusScoreCalculator.js`: Analyzes response time vs difficulty to detect "Guessing" vs "Concentration".
    *   `learningPatternDetector.js`: Scans the last 5 logs to find mastery trends.
3.  **Learning State Agent**: Rule-based assessment that classifies the student as `struggling`, `normal`, or `advanced`.
4.  **Adaptation Agent (AI)**: Google Gemini Flash decides the next "Study Mode" (Visual, Analogy, Concept, or Quiz).
5.  **Explainability Agent (AI)**: Claude Sonnet (via OpenRouter) writes an empathetic note explaining *why* the teaching style is changing.
6.  **Motivation Agent (AI)**: Cerebras Llama 3.1 gives a lightning-fast "High-Five" message to keep engagement high.

---

## 2. Multi-Platform AI Strategy
We solved the "Slow AI" problem by splitting the workload across two specialized platforms:

| Platform | Role | Model | Why? |
| :--- | :--- | :--- | :--- |
| **Cerebras** | **Speed Layer** | `llama3.1-8b` | Sub-500ms latency. Used for motivation so the feedback feels instant. |
| **OpenRouter** | **Logic Layer** | `gemini-3.1-flash-lite` | High reasoning capability. Used for mode adaptation and content generation. |

---

## 3. Database Automation (The "Self-Driving" DB)
We didn't just build tables; we built an **Event-Driven Database** in Supabase:

*   **Profiles Table**: Stores XP, Level, and Streaks.
*   **PostgreSQL Trigger**: A dedicated SQL trigger (`on_auth_user_created`) automatically creates a profile row the moment a user signs up. No manual code required!
*   **RLS (Row Level Security)**: Every table has "Owner-Only" access policies. Students can only see their own study history, making the system HIPAA/GDPR compliant in principle.

---

## 4. Intelligent Routing & API Layer
The API is built for production-grade reliability:

*   **Standardized Responses**: Every API returns `{ success: true, data: {...} }` or `{ success: false, error: "..." }`.
*   **Auth Middleware**: Automatically extracts the user identity from the Supabase JWT.
*   **Rate Limiting**: Protects your AI budget by preventing bot attacks or accidental infinite loops.

---

## 5. Directory Structure
```text
/src
 ├── /agents       # The AI "Thinkers"
 ├── /orchestrator # The "Director" coordinating the agents
 ├── /ml           # Mathematical logic and pattern detection
 ├── /routes       # API entry points (Auth, Session, Analytics)
 ├── /services     # Database and LLM Client wrappers
 ├── /middleware   # Security and Authentication
 └── /lib          # Constants and AI Prompts
```

---

### 🚀 Summary
Your project is now a **State-of-the-Art Backend**. It is faster than traditional AI apps because of the Cerebras integration and more secure because of the Supabase RLS structure.

**Cognify AI is ready for the future of learning.**
