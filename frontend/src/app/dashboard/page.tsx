'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AIBar } from '@/components/ui/AIBar';
import {
  Activity, Dna, History, Layers, TrendingUp, Clock,
  ChevronRight, BrainCircuit, Loader2, Sparkles,
  Brain, BarChart3, Zap, BookOpen, Search, Play, LogOut
} from 'lucide-react';
import { IntelligencePanel } from '@/components/dashboard/IntelligencePanel';
import { useAuth } from '@/context/AuthContext';
import { analyticsApi, commandApi, sessionApi } from '@/lib/api';
import { SessionView } from '@/components/dashboard/SessionView';
import { TabInputGating } from '@/components/dashboard/TabInputGating';
import { PassiveTrackerView } from '@/components/dashboard/PassiveTrackerView';
import { MermaidRenderer } from '@/components/dashboard/MermaidRenderer';
import { InteractiveQuizHub } from '@/components/dashboard/InteractiveQuizHub';
import LiveInterviewModal from '@/components/dashboard/LiveInterviewModal';

// Specialized Neural Modes
import { AnalogyView } from '@/components/dashboard/modes/AnalogyView';
import { SocraticView } from '@/components/dashboard/modes/SocraticView';
import { RoadmapView } from '@/components/dashboard/modes/RoadmapView';
import { SynthesisView } from '@/components/dashboard/modes/SynthesisView';
import { StudyView } from '@/components/dashboard/modes/StudyView';
import { CrossDomainView } from '@/components/dashboard/modes/CrossDomainView';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [currentSession, setCurrentSession] = useState<any>(null);
  const [adaptationResult, setAdaptationResult] = useState<any>(null);
  const [isAnswering, setIsAnswering] = useState(false);
  const [commandResult, setCommandResult] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('dna');
  const [isLLMEnabled, setIsLLMEnabled] = useState(true);
  const [systemState, setSystemState] = useState({ status: 'Idle', context: {} as Record<string, any> });
  const [activeOutputView, setActiveOutputView] = useState<'text' | 'visual' | 'media'>('text');
  const [retentionScore, setRetentionScore] = useState(72);
  const [isLiveInterviewOpen, setIsLiveInterviewOpen] = useState(false);
  const [liveInterviewData, setLiveInterviewData] = useState<any>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    fetchDashboard();
  }, []);

  useEffect(() => {
    if (commandResult) setActiveOutputView('text');
  }, [commandResult]);

  const fetchDashboard = async () => {
    try {
      const res = await analyticsApi.getDashboard();
      const dashData = res.data.data;
      setData(dashData);
      setRetentionScore(dashData.retentionRate || 72);
    } catch (err) {
      console.error('Failed to fetch dashboard', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleDemoMode = () => {
    const demoData = {
      focusScore: 98,
      fatigue: 8,
      retentionRate: 94,
      dna: {
        signature: 'Master-Synthesizer',
        visual: 95,
        verbal: 82,
        logical: 91
      },
      retentionTrend: [40, 65, 80, 75, 95, 88, 98],
      history: [
        { topic: 'Quantum Neural Networks', timeAgo: new Date(), intent: 'SYNTHESIS' },
        { topic: 'Recursive Feedback Loops', timeAgo: new Date(), intent: 'ROADMAP' },
        { topic: 'First-Principles Reasoning', timeAgo: new Date(), intent: 'SOCRATIC' }
      ]
    };
    setData(demoData);
    setRetentionScore(94);
    setSystemState({ status: 'Synchronized', context: { mode: 'Demo' } });
  };

  const renderPrimaryOutput = () => {
    if (!commandResult) return null;
    
    const intent = (commandResult.intent || activeTab).toUpperCase();

    // FORCE STUDY VIEW IF IN PARTNER TAB
    if (activeTab === 'partner') {
      return (
        <StudyView 
          data={commandResult} 
          onComplete={(score) => {
            setRetentionScore(prev => Math.min(100, Math.round((prev + score) / 2)));
          }} 
        />
      );
    }

    switch (intent) {
      case 'ANALOGY':
        return <AnalogyView data={commandResult} />;
      case 'SOCRATIC':
        return <SocraticView data={commandResult} />;
      case 'ROADMAP':
        return <RoadmapView data={commandResult} />;
      case 'SYNTHESIS':
      case 'DNA':
        return <SynthesisView data={commandResult} />;
      case 'PARTNER':
      case 'STUDY':
      case 'STUDY_PARTNER':
        return (
          <StudyView 
            data={commandResult} 
            onComplete={(score) => {
              setRetentionScore(prev => Math.min(100, Math.round((prev + score) / 2)));
            }} 
          />
        );
      case 'CROSS':
        return <CrossDomainView data={commandResult} />;
      default:
        return (
          <div className="flex flex-col gap-6">
            <div className="p-8 rounded-3xl bg-white/[0.03] border border-white/10">
              <h3 className="text-lg font-bold text-white mb-4">Neural Synthesis</h3>
              <p className="text-slate-300 leading-relaxed">{commandResult.summary}</p>
            </div>
          </div>
        );
    }
  };

  const handleCommand = async (input: any) => {
    // Intercept Voice Interview Mode
    if (input.action === 'interview' && input.data?.videoMode === 'true') {
      setLiveInterviewData(input.data);
      setIsLiveInterviewOpen(true);
      return;
    }

    setAiResponse("Syncing with Neural Engine...");
    setIsAnswering(true);
    setSystemState(prev => ({ ...prev, status: 'ML Processing...' }));

    // Simulate multi-step intelligence loading
    const timer = setTimeout(() => {
      setSystemState(prev => ({ ...prev, status: 'Enhancing via AI...' }));
    }, 1500);

    try {
      const res = await commandApi.execute(input, isLLMEnabled);
      const { intent, response, topic } = res.data.data;
      setAiResponse(null); // Clear toast, we show rich view now

      if (intent === 'START_SESSION' || intent === 'MOCK_INTERVIEW') {
        const startTopic = topic || 'General Intelligence';
        startNewSession(startTopic, intent === 'MOCK_INTERVIEW' ? 'quiz' : 'concept');
      } else {
        setCommandResult(res.data.data);
        // Refresh dashboard metrics in background
        fetchDashboard();
      }
    } catch (err) {
      setAiResponse("Neural link unstable. Check your connection.");
    } finally {
      clearTimeout(timer);
      setIsAnswering(false);
      setSystemState(prev => ({ ...prev, status: 'Idle' }));
    }
  };

  const handleTabSelect = (tab: string) => {
    setActiveTab(tab);
    setCommandResult(null);
  };

  const startNewSession = async (topic: string, mode: string = 'concept') => {
    setLoading(true);
    setAdaptationResult(null);
    try {
      const res = await sessionApi.start({ topic, mode, subject: 'Computer Science', useLLM: isLLMEnabled });
      setCurrentSession(res.data.data);
    } catch (err) {
      setAiResponse("Failed to initialize neural link.");
    } finally {
      setLoading(false);
    }
  };

  const submitAnswer = async (answer: string) => {
    if (!currentSession) return;
    setLoading(true);
    try {
      const res = await sessionApi.sendAnswer(currentSession._id, {
        userAnswer: answer,
        isCorrect: true,
        responseTime: 5000,
        questionText: "Explain the base case in recursion.",
        useLLM: isLLMEnabled
      });
      setAdaptationResult(res.data.data);
    } catch (err) {
      setAiResponse("Error syncing answer.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-main text-slate-200 selection:bg-purple-500/30 pt-32 pb-20">
      <AIBar
        onCommand={handleCommand}
        activeTab={activeTab}
        onTabSelect={handleTabSelect}
        isLLMEnabled={isLLMEnabled}
        onToggleLLM={setIsLLMEnabled}
      />

      <div className="max-w-[1600px] w-full mx-auto px-6">
        <AnimatePresence mode="wait">
          {!currentSession ? (
            (['interview', 'analogy', 'socratic', 'roadmap', 'synthesis', 'cross', 'partner'].includes(activeTab) || commandResult) ? (
              <motion.div
                key="generative-zone"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="grid grid-cols-1 lg:grid-cols-[1fr_2.5fr_1fr] gap-8 w-full relative my-12"
              >
                {/* Visual Depth: Radial Glow */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[radial-gradient(circle_at_center,rgba(168,85,247,0.08),transparent)] rounded-full blur-[80px] pointer-events-none" />

                {/* LEFT PANEL: Context */}
                <div className="glass-card p-6 h-fit border-white/10 shadow-lg flex-col gap-6 relative z-10 hidden lg:flex transition-all duration-300">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">System Context</h3>

                  <div>
                    <div className="text-[10px] text-slate-500 uppercase mb-1">Active Mode</div>
                    <div className="text-sm font-bold text-purple-400 capitalize">{activeTab.replace('-', ' ')}</div>
                  </div>

                  <div>
                    <div className="text-[10px] text-slate-500 uppercase mb-1">Neural Stability</div>
                    <div className="text-sm font-bold flex items-center gap-2">
                       <span className="text-emerald-400">● {retentionScore}% Retention</span>
                    </div>
                  </div>

                  <div className="space-y-4 mt-4">
                    <div>
                      <div className="flex justify-between text-[10px] text-slate-500 uppercase mb-1 font-bold">
                        <span>Focus</span>
                        <span className="text-emerald-400">{data?.focusScore || 82}%</span>
                      </div>
                      <div className="h-1 bg-white/5 rounded-full overflow-hidden"><motion.div initial={{ width: 0 }} animate={{ width: `${data?.focusScore || 82}%` }} className="h-full bg-emerald-500" /></div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] text-slate-500 uppercase mb-1 font-bold">
                        <span>Fatigue</span>
                        <span className="text-orange-400">{data?.fatigue || 14}%</span>
                      </div>
                      <div className="h-1 bg-white/5 rounded-full overflow-hidden"><motion.div initial={{ width: 0 }} animate={{ width: `${data?.fatigue || 14}%` }} className="h-full bg-orange-500" /></div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] text-slate-500 uppercase mb-1 font-bold">
                        <span>Retention Potential</span>
                        <span className="text-purple-400">{retentionScore}%</span>
                      </div>
                      <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }} 
                          animate={{ width: `${retentionScore}%` }} 
                          className="h-full bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.5)]" 
                        />
                      </div>
                    </div>
                  </div>

                  {commandResult && commandResult.mlDetails && (
                    <div className="mt-8 pt-8 border-t border-white/10 flex flex-col gap-6">
                      <div className="flex justify-between items-center mb-2">
                        <div className="flex items-center gap-3">
                          <Activity className="text-purple-400" size={20} />
                          <h3 className="font-black text-white text-sm">Neural Analytics</h3>
                        </div>
                        <span className="px-3 py-1 bg-white/5 rounded-full text-[10px] font-bold text-slate-400 uppercase tracking-widest">{commandResult.mlDetails.intent}</span>
                      </div>

                      <div>
                        <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest mb-2">
                          <span className="text-slate-500">Confidence Score</span>
                          <span className="text-blue-400">{(commandResult.mlDetails.confidence * 100).toFixed(0)}%</span>
                        </div>
                        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${commandResult.mlDetails.confidence * 100}%` }}
                            transition={{ duration: 1, ease: "easeOut" }}
                            className="h-full bg-gradient-to-r from-blue-600 to-cyan-400"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        {commandResult.mlDetails.difficulty && (
                          <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                            <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">Difficulty</div>
                            <div className="text-xs font-black text-orange-400 capitalize flex items-center gap-1.5">
                              <TrendingUp size={12} /> {commandResult.mlDetails.difficulty}
                            </div>
                          </div>
                        )}
                        {commandResult.mlDetails.domain && (
                          <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                            <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">Domain Focus</div>
                            <div className="text-xs font-black text-purple-400 capitalize flex items-center gap-1.5 truncate">
                              <Layers size={12} /> {commandResult.mlDetails.domain}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* CENTER PANEL: Active Feature or Result */}
                <div className="relative z-10 w-full flex flex-col justify-start lg:col-span-1">
                  <AnimatePresence mode="wait">
                    {commandResult ? (
                      <motion.div
                        key="result"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.05 }}
                        className="w-full flex flex-col gap-8"
                      >
                        {/* FEATURE-SPECIFIC PRIMARY OUTPUT (80% Focus) */}
                        <div className="glass-card p-10 border border-purple-500/30 shadow-2xl relative overflow-hidden">
                           <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-purple-500/30 to-transparent" />
                           {renderPrimaryOutput()}
                        </div>

                        <button
                          onClick={() => setCommandResult(null)}
                          className="w-full py-4 bg-white/5 hover:bg-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-all border border-white/10"
                        >
                          Start New Intelligence Cycle
                        </button>
                      </motion.div>
                    ) : (
                      <TabInputGating
                        key="gating"
                        activeTab={activeTab}
                        onSubmit={handleCommand}
                        loading={isAnswering}
                        loadingText={systemState.status}
                        onStateChange={(state) => {
                          if (state.isTyping) {
                            setSystemState(prev => ({ ...prev, status: 'Typing', context: state.inputs }));
                          } else {
                            setSystemState(prev => ({ ...prev, status: 'Idle', context: {} }));
                          }
                        }}
                      />
                    )}
                  </AnimatePresence>
                </div>

                {/* RIGHT PANEL: Intelligence Panel (Contextual Metrics) */}
                <IntelligencePanel 
                  activeTab={activeTab}
                  commandResult={commandResult}
                  retentionScore={retentionScore}
                  isAnswering={isAnswering}
                  status={systemState.status}
                />
              </motion.div>
            ) : ['fatigue', 'retention', 'guard'].includes(activeTab) ? (
              <PassiveTrackerView
                key="passive"
                activeTab={activeTab}
              />
            ) : (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-12"
              >
                <div className="flex justify-between items-end">
                  <div onDoubleClick={toggleDemoMode} className="cursor-default select-none">
                    <p className="text-xs font-bold text-purple-500 uppercase tracking-widest mb-2">Neural Command Center</p>
                    <h1 className="text-5xl font-black">
                      Welcome back, <span className="neon-text">{user?.name?.toLowerCase() || 'agent'}</span>
                    </h1>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">System Status</span>
                    <button onClick={logout} className="text-xs font-black text-slate-300 hover:text-white transition-colors">LOGOUT SESSION</button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="glass-card p-8 group">
                    <div className="flex justify-between items-start mb-6">
                      <Activity className="text-purple-400" size={32} />
                      <span className="text-xs font-bold text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded">+4% vs yesterday</span>
                    </div>
                    <h3 className="text-xl font-bold mb-2">Neural Stability</h3>
                    <p className="text-sm text-slate-400 mb-6">Real-time focus and cognitive load tracking.</p>
                    <div className="text-6xl font-black">{data?.focusScore || 82}%</div>
                  </div>

                  <div className="glass-card p-8">
                    <Brain className="text-blue-400 mb-6" size={32} />
                    <h3 className="text-xl font-bold mb-2">Learning DNA</h3>
                    <p className="text-sm text-slate-400 mb-6">ML Signature: <span className="text-blue-400">{data?.dna?.signature || 'Analyzing...'}</span></p>
                    <div className="space-y-4">
                      {[
                        { label: 'Visual', value: data?.dna?.visual || 90 },
                        { label: 'Verbal', value: data?.dna?.verbal || 75 },
                        { label: 'Logical', value: data?.dna?.logical || 60 }
                      ].map((dna) => (
                        <div key={dna.label} className="space-y-1">
                          <div className="flex justify-between text-[10px] font-bold uppercase tracking-tighter">
                            <span>{dna.label}</span>
                            <span>{dna.value}%</span>
                          </div>
                          <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${dna.value}%` }}
                              className="h-full bg-blue-500"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="glass-card p-8">
                    <BarChart3 className="text-pink-400 mb-6" size={32} />
                    <h3 className="text-xl font-bold mb-2">Retention Forecast</h3>
                    <p className="text-sm text-slate-400 mb-6">Time-series memory stability projection.</p>
                    <div className="h-32 flex items-end gap-2">
                      {(data?.retentionTrend || [40, 70, 45, 90, 65, 80, 55]).map((val: number, i: number) => (
                        <motion.div
                          key={i}
                          initial={{ height: 0 }}
                          animate={{ height: `${data?.retentionTrend ? val * 5 : val}%` }}
                          className="flex-1 bg-gradient-to-t from-pink-500 to-purple-500 rounded-t-sm"
                        />
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-2 glass-card p-8 border-white/10 shadow-xl">
                    <div className="flex justify-between items-center mb-8">
                      <div className="flex items-center gap-3">
                        <Zap className="text-amber-400" size={24} />
                        <h3 className="text-2xl font-bold">Active Sessions</h3>
                      </div>
                      <button className="text-xs font-bold text-slate-500 hover:text-white uppercase">View All History</button>
                    </div>
                    <div className="space-y-4">
                      {(data?.history?.length > 0 ? data.history : [
                        { topic: 'Neural Architecture Overview', timeAgo: new Date(), intent: 'ROADMAP' },
                        { topic: 'Cognitive Science Basics', timeAgo: new Date(), intent: 'SYNTHESIS' }
                      ]).map((session: any, i: number) => (
                        <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:border-white/10 transition-all cursor-pointer group">
                          <div className="flex items-center gap-4">
                            <div className="p-3 bg-white/5 rounded-xl group-hover:bg-purple-500/10 transition-colors">
                              <BookOpen size={20} className="text-slate-400 group-hover:text-purple-400" />
                            </div>
                            <div>
                              <h4 className="font-bold">{session.topic}</h4>
                              <p className="text-[10px] text-slate-500 font-medium uppercase tracking-widest">
                                {mounted ? new Date(session.timeAgo).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''} • {session.intent} MODE
                              </p>
                            </div>
                          </div>
                          <ChevronRight size={16} className="text-slate-600 group-hover:text-white" />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="glass-card p-8 border-l-4 border-l-purple-500 flex flex-col justify-between">
                    <div>
                      <Sparkles className="text-purple-400 mb-4" size={24} />
                      <h3 className="text-xl font-bold mb-2">Neural Insight</h3>
                      <p className="text-sm text-slate-300 leading-relaxed">
                        {data?.history?.length > 0 ? 
                          `Your ${data.dna.signature} profile is evolving. You have focused most on ${data.history[0].topic} recently.` :
                          "Your logical processing is peaking. Now is the best time to tackle Differential Equations for maximum retention."}
                      </p>
                    </div>
                    <button className="w-full py-4 glass bg-white/5 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-white/10 transition-all">
                      Accept Recommendation
                    </button>
                  </div>
                </div>

                <IntelligencePanel 
                  activeTab={activeTab}
                  commandResult={commandResult}
                  retentionScore={retentionScore}
                  isAnswering={isAnswering}
                  status={systemState.status}
                />
              </motion.div>
            )
          ) : (
            <motion.div
              key="session"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="max-w-4xl mx-auto"
            >
              <SessionView
                session={currentSession}
                onAnswer={submitAnswer}
                loading={loading}
                adaptationResult={adaptationResult}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {aiResponse && (
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
            className="fixed bottom-12 right-12 glass px-6 py-4 rounded-2xl border border-purple-500/30 flex items-center gap-4 z-[60]"
          >
            <div className="p-2 bg-purple-500/20 rounded-lg text-purple-400">
              <Sparkles size={18} />
            </div>
            <p className="text-sm font-medium">{aiResponse}</p>
            <button onClick={() => setAiResponse(null)} className="text-slate-500 hover:text-white ml-4">×</button>
          </motion.div>
        )}
      </AnimatePresence>

      {isLiveInterviewOpen && liveInterviewData && (
        <LiveInterviewModal
          interviewData={liveInterviewData}
          onClose={() => setIsLiveInterviewOpen(false)}
        />
      )}
    </main>
  );
}
