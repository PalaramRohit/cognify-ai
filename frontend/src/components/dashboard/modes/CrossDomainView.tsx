'use client';

import { motion } from 'framer-motion';
import { ArrowRightLeft, Layers, Sparkles } from 'lucide-react';

export function CrossDomainView({ data }: { data: any }) {
  // We'll treat insights as the mapping pairs
  const mappings = data.insights || [];

  return (
    <div className="flex flex-col gap-8 animate-in slide-in-from-left-4 duration-700">
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 bg-indigo-500/20 rounded-lg">
          <ArrowRightLeft size={20} className="text-indigo-400" />
        </div>
        <h3 className="text-sm font-black text-white uppercase tracking-widest">Cross-Domain Translation</h3>
      </div>

      <div className="rounded-3xl border border-white/10 bg-black/40 overflow-hidden shadow-2xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white/5 border-b border-white/10">
              <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Source Domain</th>
              <th className="px-6 py-4 text-[10px] font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                <ArrowRightLeft size={10} /> Target Translation
              </th>
            </tr>
          </thead>
          <tbody>
            {mappings.map((mapping: string, idx: number) => {
              const [source, target] = mapping.includes(':') ? mapping.split(':') : [mapping, 'Implicit Mapping'];
              return (
                <tr key={idx} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors group">
                  <td className="px-6 py-5">
                    <div className="text-sm font-bold text-slate-300 group-hover:text-white transition-colors">{source}</div>
                    <div className="text-[10px] text-slate-500 mt-1 uppercase tracking-tighter">Native Concept</div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                       <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse shrink-0" />
                       <div className="text-sm text-indigo-100/80 font-medium italic">{target}</div>
                    </div>
                  </td>
                </tr>
              );
            })}
            {mappings.length === 0 && (
               <tr>
                 <td colSpan={2} className="px-6 py-12 text-center text-slate-500 italic text-sm">
                   Mapping neural patterns across domains... Provide more context for a deeper grid.
                 </td>
               </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="p-6 rounded-2xl bg-indigo-500/5 border border-indigo-500/10 opacity-60">
         <div className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2 flex items-center gap-2">
            <Sparkles size={12} /> Bridge Synthesis
         </div>
         <p className="text-xs text-slate-400 leading-relaxed">
           {data?.summary || 'Establishing bridge synthesis...'}
         </p>
      </div>
    </div>
  );
}
