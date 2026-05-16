'use client';

import { motion } from 'framer-motion';
import { Share2, Network, Cpu, Database, BookOpen } from 'lucide-react';
import { MermaidRenderer } from '../MermaidRenderer';
import { InteractiveQuizHub } from '../InteractiveQuizHub';

export function SynthesisView({ data }: { data: any }) {
  return (
    <div className="flex flex-col gap-8 animate-in fade-in zoom-in-95 duration-1000">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-purple-500/20 rounded-lg">
          <Share2 size={20} className="text-purple-400" />
        </div>
        <h3 className="text-sm font-black text-white uppercase tracking-widest">Neural Relationship Graph</h3>
      </div>

      {data.mermaid ? (
        <div className="relative z-10 w-full">
           <MermaidRenderer chart={data.mermaid} />
        </div>
      ) : (
        <div className="p-12 bg-black/40 rounded-3xl border border-white/10 flex flex-col items-center text-slate-600 gap-3">
           <Network size={48} className="animate-pulse" />
           <p className="text-xs uppercase font-bold tracking-widest">Constructing Visual Mapping...</p>
        </div>
      )}

      <div className="p-8 rounded-3xl bg-white/[0.03] border border-white/10 mb-6">
        <p className="text-slate-300 leading-relaxed text-sm whitespace-pre-wrap">{data?.summary}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center shrink-0">
            <Cpu size={18} />
          </div>
          <div>
            <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Synthesis Engine</div>
            <div className="text-xs text-slate-200 font-bold">1.5T Parameters</div>
          </div>
        </div>
        <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0">
            <Database size={18} />
          </div>
          <div>
            <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Contextual Nodes</div>
            <div className="text-xs text-slate-200 font-bold">{data.visualData?.nodes?.length || 0} Entities</div>
          </div>
        </div>
        <div className="p-5 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center gap-4">
          <div className="text-xs font-black text-purple-400 uppercase leading-tight">
            Relationships Integrated Successfully
          </div>
        </div>
      </div>

      {data.quiz && data.quiz.length > 0 && (
        <div className="mt-12 pt-12 border-t border-white/10">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 bg-pink-500/20 rounded-lg">
              <BookOpen size={20} className="text-pink-400" />
            </div>
            <h3 className="text-sm font-black text-white uppercase tracking-widest">Synthesis Assessment</h3>
          </div>
          <InteractiveQuizHub questions={data.quiz} onComplete={() => {}} />
        </div>
      )}
    </div>
  );
}
