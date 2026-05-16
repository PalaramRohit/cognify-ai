'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, CheckCircle2, XCircle, BrainCircuit, ChevronRight, Trophy, Timer, Zap, Target } from 'lucide-react';

interface QuizQuestion {
  question: string;
  options: string[];
  answer: string;
  explanation: string;
  difficulty?: string;
}

interface InteractiveQuizHubProps {
  questions: QuizQuestion[];
  onComplete?: (score: number) => void;
}

export function InteractiveQuizHub({ questions, onComplete }: InteractiveQuizHubProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [startTime, setStartTime] = useState(Date.now());

  useEffect(() => {
    setStartTime(Date.now());
  }, [currentIdx]);

  if (!questions || questions.length === 0) return null;

  const currentQuestion = questions[currentIdx];
  const isCorrect = selectedOption === currentQuestion.answer;
  const progress = ((currentIdx + 1) / questions.length) * 100;

  const handleNext = () => {
    const newScore = isCorrect ? score + 1 : score;
    setScore(newScore);

    if (currentIdx < questions.length - 1) {
      setCurrentIdx(currentIdx + 1);
      setSelectedOption(null);
      setIsConfirmed(false);
    } else {
      setShowResult(true);
      if (onComplete) onComplete(Math.round((newScore / questions.length) * 100));
    }
  };

  if (showResult) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="p-12 rounded-[40px] bg-gradient-to-br from-purple-900/40 via-black to-pink-900/40 border border-purple-500/30 text-center shadow-3xl"
      >
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="w-20 h-20 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_40px_rgba(168,85,247,0.6)]"
        >
          <Trophy className="text-white" size={40} />
        </motion.div>
        
        <h3 className="text-3xl font-black text-white mb-2 tracking-tighter uppercase">Neural Synthesis Complete</h3>
        <p className="text-slate-400 mb-8 text-sm">Knowledge nodes successfully integrated into long-term memory.</p>
        
        <div className="flex justify-center gap-12 mb-10">
          <div className="text-center">
             <div className="text-[10px] font-black text-slate-500 uppercase mb-2">Accuracy</div>
             <div className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
               {Math.round((score / questions.length) * 100)}%
             </div>
          </div>
          <div className="text-center">
             <div className="text-[10px] font-black text-slate-500 uppercase mb-2">Stability</div>
             <div className="text-4xl font-black text-emerald-400">High</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
           <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
              <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest mb-1">{score} Correct</div>
              <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                 <div className="h-full bg-emerald-500" style={{ width: `${(score/questions.length)*100}%` }} />
              </div>
           </div>
           <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
              <div className="text-[10px] font-bold text-red-400 uppercase tracking-widest mb-1">{questions.length - score} Incorrect</div>
              <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                 <div className="h-full bg-red-500" style={{ width: `${((questions.length-score)/questions.length)*100}%` }} />
              </div>
           </div>
        </div>

        <button 
          onClick={() => window.location.reload()}
          className="w-full py-4 bg-white/5 hover:bg-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-200 transition-all border border-white/10"
        >
          Initialize New Assessment
        </button>
      </motion.div>
    );
  }

  return (
    <div className="p-10 rounded-[32px] bg-white/[0.02] border border-white/10 relative overflow-hidden group shadow-2xl backdrop-blur-xl">
      {/* Neural Sync Bar */}
      <div className="absolute top-0 left-0 w-full h-1.5 bg-white/5 overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          className="h-full bg-gradient-to-r from-purple-600 via-fuchsia-500 to-pink-500 shadow-[0_0_15px_rgba(168,85,247,0.8)]"
        />
      </div>

      <div className="flex justify-between items-center mb-10 pt-4 relative z-10">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-purple-500/20 rounded-xl border border-purple-500/30">
            <Target size={20} className="text-purple-400" />
          </div>
          <div>
            <h3 className="text-xs font-black text-white uppercase tracking-[0.2em]">Active Recall Arena</h3>
            <div className="flex items-center gap-3 mt-1">
               <span className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1">
                 <Zap size={10} className="text-amber-400" /> {currentQuestion.difficulty || 'Advanced'}
               </span>
               <span className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1">
                 <Timer size={10} className="text-blue-400" /> Neural Sync Active
               </span>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-end">
           <div className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-1">Packet</div>
           <div className="text-lg font-black text-white">{currentIdx + 1}<span className="text-slate-600">/{questions.length}</span></div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentIdx}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="relative z-10"
        >
          <div className="min-h-[100px] mb-10">
            <h2 className="text-2xl font-bold text-slate-100 leading-tight">
              {currentQuestion.question}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 mb-10">
            {currentQuestion.options.map((opt, i) => (
              <button
                key={opt}
                disabled={isConfirmed}
                onClick={() => setSelectedOption(opt)}
                className={`p-6 rounded-2xl text-sm font-bold transition-all text-left flex items-center justify-between group/opt ${
                  selectedOption === opt
                    ? isConfirmed
                      ? opt === currentQuestion.answer
                        ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                        : 'bg-red-500/20 border-red-500/40 text-red-300'
                      : 'bg-purple-500/20 border-purple-500/40 text-purple-200'
                    : 'bg-white/[0.03] border-white/5 hover:bg-white/[0.08] text-slate-400 hover:text-slate-100'
                } border relative overflow-hidden`}
              >
                <div className="flex items-center gap-4">
                   <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-[10px] border transition-colors ${
                     selectedOption === opt ? 'bg-purple-500 text-white border-purple-400' : 'bg-white/5 text-slate-500 border-white/10 group-hover/opt:border-white/30'
                   }`}>
                     {String.fromCharCode(65 + i)}
                   </div>
                   <span>{opt}</span>
                </div>
                {isConfirmed && opt === currentQuestion.answer && <CheckCircle2 size={18} className="text-emerald-400" />}
                {isConfirmed && selectedOption === opt && opt !== currentQuestion.answer && <XCircle size={18} className="text-red-400" />}
                
                {/* Selection Indicator */}
                {selectedOption === opt && !isConfirmed && (
                   <motion.div layoutId="selection" className="absolute left-0 w-1 h-8 bg-purple-500 rounded-r-full" />
                )}
              </button>
            ))}
          </div>

          <AnimatePresence>
            {isConfirmed && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className={`p-6 rounded-2xl mb-10 border ${isCorrect ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-red-500/5 border-red-500/20'}`}
              >
                <div className="flex items-center gap-2 mb-3">
                   <Sparkles size={14} className={isCorrect ? 'text-emerald-400' : 'text-red-400'} />
                   <div className={`text-[10px] font-black uppercase tracking-widest ${isCorrect ? 'text-emerald-400' : 'text-red-400'}`}>
                    {isCorrect ? 'Neural Logic Validated' : 'Logic Mismatch Detected'}
                   </div>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {currentQuestion.explanation}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex gap-4">
            {!isConfirmed ? (
              <button
                disabled={!selectedOption}
                onClick={() => setIsConfirmed(true)}
                className="flex-1 py-5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 disabled:opacity-50 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all shadow-[0_0_30px_rgba(168,85,247,0.4)] flex items-center justify-center gap-2"
              >
                Validate Neural Link <ChevronRight size={14} />
              </button>
            ) : (
              <button
                onClick={handleNext}
                className="flex-1 py-5 bg-white/5 hover:bg-white/10 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all border border-white/10 flex items-center justify-center gap-2"
              >
                {currentIdx < questions.length - 1 ? 'Advance to Next Packet' : 'Finish Session'} <ChevronRight size={14} />
              </button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
