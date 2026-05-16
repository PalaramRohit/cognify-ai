'use client';

import { InteractiveQuizHub } from '../InteractiveQuizHub';
import { motion } from 'framer-motion';
import { Trophy, BrainCircuit, Zap } from 'lucide-react';

export function StudyView({ data, onComplete }: { data: any, onComplete: (score: number) => void }) {
   return (
      <div className="flex flex-col gap-10 animate-in slide-in-from-right-4 duration-700">
         <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
               <div className="p-3 bg-pink-500/20 rounded-2xl border border-pink-500/30">
                  <Trophy size={24} className="text-pink-400" />
               </div>
               <div>
                  <h3 className="text-xl font-black text-white uppercase tracking-tighter">Active Recall Arena</h3>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Validated Learning Node</p>
               </div>
            </div>
            <div className="flex items-center gap-3">
               <div className="text-right hidden md:block">
                  <div className="text-[9px] font-black text-slate-600 uppercase">Estimated Retention</div>
                  <div className="text-sm font-black text-emerald-400">+12% Gain</div>
               </div>
               <div className="px-4 py-2 bg-pink-500/10 border border-pink-500/20 rounded-full text-[10px] font-black text-pink-400 uppercase tracking-widest shadow-[0_0_15px_rgba(236,72,153,0.2)]">
                  Live Evaluation
               </div>
            </div>
         </div>

         <div className="grid grid-cols-1 lg:grid-cols-[1fr_250px] gap-8">
            <div className="relative">
               <InteractiveQuizHub
                  questions={data.quiz || []}
                  onComplete={onComplete}
               />
            </div>

            <div className="space-y-6">
               <div className="glass-card p-6 border-white/5 bg-white/[0.02]">
                  <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                     <BrainCircuit size={12} /> Neural Briefing
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed italic">
                     {data?.summary || 'The neural engine has synthesized a custom assessment based on your session history and cognitive load.'}
                  </p>
               </div>

               <div className="glass-card p-6 border-white/5 bg-white/[0.02]">
                  <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                     <Zap size={12} /> Stability Predictor
                  </h4>
                  <div className="space-y-3">
                     <div className="flex justify-between text-[9px] font-bold uppercase">
                        <span className="text-slate-500">Retrieval Speed</span>
                        <span className="text-white">Fast</span>
                     </div>
                     <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-pink-500 w-[85%]" />
                     </div>
                     <div className="flex justify-between text-[9px] font-bold uppercase">
                        <span className="text-slate-500">Logic Accuracy</span>
                        <span className="text-white">High</span>
                     </div>
                     <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-purple-500 w-[92%]" />
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </div>
   );
}
