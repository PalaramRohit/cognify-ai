'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, BrainCircuit, ChevronRight, CheckCircle2, XCircle } from 'lucide-react';

interface SessionViewProps {
  session: any;
  onAnswer: (answer: string) => void;
  loading: boolean;
  adaptationResult: any;
}

export function SessionView({ session, onAnswer, loading, adaptationResult }: SessionViewProps) {
  const [userAnswer, setUserAnswer] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userAnswer.trim()) return;
    onAnswer(userAnswer);
    setSubmitted(true);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="w-full max-w-3xl glass-card p-10"
    >
      <div className="flex justify-between items-center mb-10">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-500/10 rounded-lg">
            <BrainCircuit className="text-amber-400" size={24} />
          </div>
          <div>
            <h2 className="text-xl font-black">{session.topic}</h2>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">{session.mode} MODE | {session.difficulty} DIFFICULTY</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10px] text-slate-500 font-black uppercase mb-1">Neural Stability</div>
          <div className="text-xl font-black neon-text">{session.stats.focusScore}%</div>
        </div>
      </div>

      <div className="mb-12">
        <h3 className="text-2xl font-bold text-slate-200 leading-tight mb-8">
          How would you explain the relationship between time complexity and memory allocation in this context?
        </h3>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <textarea 
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
            disabled={submitted || loading}
            placeholder="Type your explanation here..."
            className="w-full bg-white/5 border border-white/10 rounded-3xl p-6 min-h-[150px] outline-none focus:border-purple-500/50 focus:bg-white/10 transition-all text-slate-200 resize-none"
          />
          
          <button 
            disabled={submitted || loading}
            className="px-10 py-4 bg-white text-black rounded-full font-black text-lg hover:scale-105 active:scale-95 transition-all shadow-xl disabled:opacity-50"
          >
            {loading ? 'Analyzing...' : 'Submit to Engine'}
          </button>
        </form>
      </div>

      <AnimatePresence>
        {adaptationResult && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-12 pt-12 border-t border-white/10"
          >
            <div className="flex items-center gap-2 mb-6">
              <Sparkles className="text-purple-400" size={20} />
              <h4 className="text-sm font-bold uppercase tracking-widest text-purple-400">Adaptive Feedback</h4>
            </div>
            
            <div className="p-6 bg-purple-500/5 rounded-3xl border border-purple-500/10 mb-6">
              <p className="text-slate-300 leading-relaxed italic">
                "{adaptationResult.conceptExplanation}"
              </p>
            </div>

            <div className="flex items-center gap-3 text-sm font-bold text-amber-400">
              <ChevronRight size={18} />
              <span>{adaptationResult.whyChanged}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
