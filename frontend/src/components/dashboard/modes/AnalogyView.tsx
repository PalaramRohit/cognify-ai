'use client';

import { motion } from 'framer-motion';
import { Sparkles, ArrowRightLeft, BookOpen } from 'lucide-react';
import { MermaidRenderer } from '../MermaidRenderer';

export function AnalogyView({ data }: { data: any }) {
  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-700">
      <div className="p-8 rounded-3xl bg-gradient-to-br from-amber-500/10 to-orange-600/10 border border-amber-500/20 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-40 h-40 bg-amber-500/5 blur-3xl rounded-full" />
        
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-amber-500/20 rounded-lg">
            <Sparkles size={20} className="text-amber-400" />
          </div>
          <h3 className="text-sm font-black text-white uppercase tracking-widest">Simplified Analogy</h3>
        </div>

        <div className="text-xl md:text-2xl font-bold text-slate-100 leading-relaxed italic border-l-4 border-amber-500/50 pl-6 py-2">
          "{data?.summary || 'Synthesizing analogy...'}"
        </div>
      </div>

      {data?.mermaid && <MermaidRenderer chart={data.mermaid} />}

      {/* Comparison Grid (Secondary Focus) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 opacity-80 hover:opacity-100 transition-opacity">
        <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/5">
          <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
            <BookOpen size={12} /> Technical Concept
          </div>
          <div className="text-sm text-slate-300 font-medium">
             Understanding the deep logic and architectural constraints of the subject.
          </div>
        </div>
        <div className="p-6 rounded-2xl bg-amber-500/5 border border-amber-500/10">
          <div className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-4 flex items-center gap-2">
            <ArrowRightLeft size={12} /> Real-World Mapping
          </div>
          <div className="text-sm text-amber-100/70 font-medium italic">
             Mapping abstract logic to familiar physical patterns for intuition.
          </div>
        </div>
      </div>
    </div>
  );
}
