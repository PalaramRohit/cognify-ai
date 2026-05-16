'use client';

import { motion } from 'framer-motion';
import { Sparkles, Activity, Play, ChevronRight, BrainCircuit, Layers, Download } from 'lucide-react';

interface IntelligencePanelProps {
  activeTab: string;
  commandResult: any;
  retentionScore: number;
  isAnswering: boolean;
  status: string;
}

export function IntelligencePanel({ activeTab, commandResult, retentionScore, isAnswering, status }: IntelligencePanelProps) {
  const getTitle = () => {
    switch (activeTab) {
      case 'roadmap': return 'Curriculum Engine';
      case 'socratic': return 'Heuristic Analysis';
      case 'analogy': return 'Contextual Mapping';
      case 'partner': return 'Session Intelligence';
      case 'cross': return 'Translation Bridge';
      default: return 'Intelligence Panel';
    }
  };

  return (
    <div className="glass-card p-6 h-fit border-white/10 shadow-lg flex flex-col gap-6 relative z-10 transition-all duration-300">
      <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">{getTitle()}</h3>
      
      {isAnswering ? (
        <div className="flex flex-col items-center justify-center p-8 text-center gap-4 bg-black/20 rounded-2xl border border-white/5">
          <BrainCircuit size={32} className="text-purple-400 animate-pulse" />
          <div className="text-sm font-bold text-slate-300">{status}</div>
          <div className="text-[10px] text-slate-500 uppercase tracking-widest">Neural engine active</div>
        </div>
      ) : commandResult ? (
        <div className="flex flex-col gap-6">
          {/* CONTEXTUAL METRICS (80% for Right Panel Focus) */}
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
             <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Neural Performance</div>
             <div className="grid grid-cols-2 gap-4">
                <div>
                   <div className="text-[9px] text-slate-600 uppercase mb-1 font-bold">Retention</div>
                   <div className="text-xl font-black text-white">{retentionScore}%</div>
                </div>
                <div>
                   <div className="text-[9px] text-slate-600 uppercase mb-1 font-bold">Accuracy</div>
                   <div className="text-xl font-black text-purple-400">High</div>
                </div>
             </div>
          </div>

          {/* SECONDARY ELEMENTS (20% for System Consistency) */}
          {commandResult.resources && commandResult.resources.length > 0 && (
            <div className="flex flex-col gap-4 opacity-50 hover:opacity-100 transition-opacity">
              <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <Play size={12} /> References
              </h4>
              <div className="flex flex-col gap-2">
                {commandResult.resources.slice(0, 3).map((res: any, idx: number) => (
                  <a 
                    key={idx} 
                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(res.query)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-3 bg-white/5 border border-white/5 rounded-xl hover:bg-white/10 transition-colors"
                  >
                    <div className="text-[10px] font-bold text-slate-400 truncate flex-1">{res.title}</div>
                    <ChevronRight size={12} className="text-slate-600" />
                  </a>
                ))}
              </div>
            </div>
          )}
          
          {activeTab !== 'roadmap' && commandResult.structuredContent?.length > 0 && (
             <div className="opacity-40 hover:opacity-100 transition-opacity mt-2">
               <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                 <Layers size={12} /> Core Milestones
               </h4>
               <div className="flex flex-col gap-2">
                  {commandResult.structuredContent.slice(0, 3).map((step: any, i: number) => (
                    <div key={i} className="text-[10px] text-slate-500 flex items-center gap-2">
                       <div className="w-1 h-1 rounded-full bg-slate-700" />
                       <span className="truncate">{step.title}</span>
                    </div>
                  ))}
               </div>
             </div>
          )}
          {/* EXPORT ACTION (PRACTICALITY BOOSTER) */}
          <button 
            onClick={() => {
              const capsule = {
                topic: commandResult.topic,
                summary: commandResult.summary,
                mermaid: commandResult.mermaid,
                insights: commandResult.insights,
                timestamp: new Date().toISOString()
              };
              const blob = new Blob([JSON.stringify(capsule, null, 2)], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `neural_capsule_${commandResult.topic?.toLowerCase().replace(/\s+/g, '_') || 'export'}.json`;
              a.click();
            }}
            className="w-full py-4 mt-4 bg-purple-500/10 border border-purple-500/30 rounded-2xl flex items-center justify-center gap-2 hover:bg-purple-500/20 transition-all group"
          >
            <Download size={14} className="text-purple-400 group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-black text-purple-400 uppercase tracking-[0.2em]">Export Neural Capsule</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="p-4 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-400 leading-relaxed italic">
            Module initialized. Awaiting neural input to calibrate intelligence layers.
          </div>
          <div className="opacity-20 space-y-3 pt-4">
            <div className="h-2 w-full bg-slate-500 rounded-full"></div>
            <div className="h-2 w-2/3 bg-slate-500 rounded-full"></div>
            <div className="h-2 w-4/5 bg-slate-500 rounded-full"></div>
          </div>
        </div>
      )}
    </div>
  );
}

