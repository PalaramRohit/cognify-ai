'use client';

import { motion } from 'framer-motion';
import { Map, ChevronRight, CheckCircle2, Clock, Layers } from 'lucide-react';
import { MermaidRenderer } from '../MermaidRenderer';

export function RoadmapView({ data }: { data: any }) {
  const steps = data.structuredContent || [];

  return (
    <div className="flex flex-col gap-8 animate-in zoom-in-95 duration-700">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-500/20 rounded-lg">
            <Map size={20} className="text-blue-400" />
          </div>
          <h3 className="text-sm font-black text-white uppercase tracking-widest">Neural Roadmap</h3>
        </div>
        <div className="flex items-center gap-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
           <span className="flex items-center gap-1"><Clock size={12} /> {steps.length * 2} Weeks</span>
           <span className="flex items-center gap-1"><Layers size={12} /> {steps.length} Phases</span>
        </div>
      </div>

      {data?.mermaid && <MermaidRenderer chart={data.mermaid} />}

      <div className="p-8 rounded-3xl bg-white/[0.03] border border-white/10 mb-8">
        <p className="text-slate-300 leading-relaxed text-sm whitespace-pre-wrap">{data?.summary}</p>
      </div>

      <div className="relative pl-8 border-l border-white/10 space-y-12 pb-8">
        {steps.map((step: any, idx: number) => (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1 }}
            key={idx} 
            className="relative"
          >
            {/* Timeline Node */}
            <div className="absolute -left-[41px] top-0 w-5 h-5 rounded-full bg-slate-900 border-4 border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)] z-10" />
            
            <div className="group">
              <div className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                Phase {idx + 1} • {step.phase}
              </div>
              <h4 className="text-xl font-bold text-slate-100 mb-4 group-hover:text-blue-400 transition-colors">
                {step.title}
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {step.tasks?.map((task: string, tIdx: number) => (
                  <div key={tIdx} className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/5 hover:bg-white/5 transition-all">
                    <CheckCircle2 size={14} className="text-blue-500/50 mt-0.5" />
                    <span className="text-xs text-slate-400 leading-tight">{task}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
