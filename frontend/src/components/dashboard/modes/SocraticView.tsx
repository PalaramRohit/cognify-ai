'use client';

import { motion } from 'framer-motion';
import { HelpCircle, ChevronRight, BrainCircuit, Lightbulb } from 'lucide-react';
import { MermaidRenderer } from '../MermaidRenderer';

export function SocraticView({ data }: { data: any }) {
  const hints = data.quiz || [];

  return (
    <div className="flex flex-col gap-6 animate-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 bg-emerald-500/20 rounded-lg">
          <HelpCircle size={20} className="text-emerald-400" />
        </div>
        <h3 className="text-sm font-black text-white uppercase tracking-widest">Heuristic Guidance</h3>
      </div>

      {data?.mermaid && <MermaidRenderer chart={data.mermaid} />}

      <div className="p-8 rounded-3xl bg-white/[0.03] border border-white/10 mb-6">
        <p className="text-slate-300 leading-relaxed text-sm whitespace-pre-wrap">{data?.summary}</p>
      </div>

      <div className="flex flex-col gap-4">
        {hints.length > 0 ? (
          hints.map((hint: any, idx: number) => (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              key={idx} 
              className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-emerald-500/30 transition-all group"
            >
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0 mt-1">
                  {idx + 1}
                </div>
                <div>
                  <p className="text-lg font-medium text-slate-200 mb-3 leading-relaxed">
                    {hint.question}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {hint.options?.map((opt: string, oIdx: number) => (
                      <button key={oIdx} className="px-4 py-2 rounded-full bg-white/5 border border-white/5 hover:bg-emerald-500/20 hover:border-emerald-500/30 text-[10px] font-bold text-slate-400 hover:text-emerald-300 transition-all uppercase tracking-widest">
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="p-8 rounded-3xl bg-emerald-500/5 border border-emerald-500/20 text-center">
            <BrainCircuit size={48} className="text-emerald-500/20 mx-auto mb-4" />
            <p className="text-slate-400">Deep-dive analysis complete. Reflect on the synthesis provided in the briefing.</p>
          </div>
        )}
      </div>

      {/* Background Context (20% Focus) */}
      <div className="mt-8 p-6 rounded-2xl bg-black/20 border border-white/5 opacity-50">
        <h4 className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2 flex items-center gap-2">
           <Lightbulb size={12} /> Strategic Context
        </h4>
        <p className="text-xs text-slate-500 leading-relaxed italic">
          "{data?.summary?.substring(0, 150) || 'Synthesizing strategic context...'}..."
        </p>
      </div>
    </div>
  );
}
