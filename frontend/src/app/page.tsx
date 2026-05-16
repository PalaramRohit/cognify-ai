'use client';

import { motion } from 'framer-motion';
import { AIBar } from '@/components/ui/AIBar';
import { Brain, Zap, Target, BarChart3, Lock } from 'lucide-react';
import Link from 'next/link';

export default function LandingPage() {
  const features = [
    { title: 'Neural Stability', desc: 'Real-time focus monitoring via ML', icon: Brain, color: 'text-purple-400' },
    { title: 'Adaptive Pathing', desc: 'Dynamic roadmap adjustments', icon: Zap, color: 'text-amber-400' },
    { title: 'Socratic Tutor', desc: 'Guided thinking, not just answers', icon: Target, color: 'text-blue-400' },
    { title: 'Retention Matrix', desc: 'Time-series memory forecasting', icon: BarChart3, color: 'text-pink-400' },
  ];

  return (
    <div className="w-full max-w-7xl px-6 pt-32 pb-48 flex flex-col items-center text-center">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border-white/10 mb-8">
          <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
          <span className="text-xs font-bold uppercase tracking-widest text-slate-300">Neural Link Active</span>
        </div>
        
        <h1 className="text-6xl md:text-8xl font-black mb-6 tracking-tight">
          Your Brain, <br />
          <span className="neon-text">Upgraded by AI.</span>
        </h1>
        
        <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-12 leading-relaxed">
          Cognify AI is a real-time cognitive intelligence engine that adapts to your thinking patterns, 
          optimizing retention through LLM-orchestrated training.
        </p>

        <div className="flex gap-4 justify-center">
          <Link href="/auth" className="px-8 py-4 bg-white text-black rounded-full font-black text-lg hover:scale-105 transition-transform">
            Start Cognitive Training
          </Link>
          <button onClick={() => {
            const el = document.getElementById('sandbox');
            el?.scrollIntoView({ behavior: 'smooth' });
          }} className="px-8 py-4 glass text-white rounded-full font-black text-lg hover:bg-white/10 transition-colors">
            Neural Sync
          </button>
        </div>
      </motion.div>

      {/* Interactive Neural Sandbox */}
      <div id="sandbox" className="w-full mt-48 py-20 px-8 rounded-[40px] bg-gradient-to-b from-purple-500/5 to-transparent border border-white/5 relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[1px] bg-gradient-to-r from-transparent via-purple-500/50 to-transparent" />
        
        <h2 className="text-3xl font-black mb-12">Neural Sandbox <span className="text-slate-600 font-medium text-lg ml-2">v0.4.2</span></h2>
        
        <div className="max-w-2xl mx-auto space-y-8">
           <div className="relative group">
              <input 
                type="text" 
                placeholder="Simulate a Roadmap for: Quantum Computing..."
                className="w-full bg-black/40 border border-white/10 rounded-2xl p-6 text-slate-300 focus:outline-none focus:border-purple-500/50 transition-all pr-16"
              />
              <button 
                onClick={() => {
                  const btn = document.getElementById('sandbox-btn');
                  if (btn) {
                    btn.innerHTML = 'Analyzing...';
                    setTimeout(() => {
                      btn.innerHTML = 'Scanning...';
                      document.getElementById('sandbox-preview')?.classList.remove('hidden');
                    }, 800);
                    setTimeout(() => {
                      btn.innerHTML = 'Neural Lock';
                      document.getElementById('sandbox-overlay')?.classList.remove('hidden');
                    }, 2200);
                  }
                }}
                id="sandbox-btn"
                className="absolute right-3 top-3 bottom-3 px-6 bg-purple-600 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-purple-500 transition-all"
              >
                Scan
              </button>
           </div>

           {/* Preview Teaser */}
           <div id="sandbox-preview" className="hidden animate-in fade-in zoom-in-95 duration-700">
              <div className="p-6 bg-white/[0.02] border border-white/10 rounded-2xl text-left relative overflow-hidden">
                 <div className="absolute top-0 right-0 p-4 opacity-20"><Brain size={48} /></div>
                 <div className="text-[10px] font-black text-purple-500 uppercase tracking-widest mb-2">Phase 1: Foundation</div>
                 <h4 className="text-lg font-bold mb-3">Neural Core Architecture</h4>
                 <p className="text-xs text-slate-500 leading-relaxed max-w-md">
                    Initializing cognitive mapping for the requested domain. Established first principles and architectural overview...
                 </p>
                 <div className="mt-4 pt-4 border-t border-white/5 flex gap-2">
                    <div className="w-2 h-2 rounded-full bg-purple-500/50" />
                    <div className="w-2 h-2 rounded-full bg-slate-800" />
                    <div className="w-2 h-2 rounded-full bg-slate-800" />
                 </div>
              </div>
           </div>

           <div id="sandbox-overlay" className="hidden animate-in fade-in slide-in-from-bottom-8 duration-500">
              <div className="p-12 glass border-purple-500/30 rounded-3xl flex flex-col items-center gap-6">
                 <div className="w-16 h-16 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400">
                    <Lock size={32} />
                 </div>
                 <div>
                    <h3 className="text-2xl font-black mb-2">Neural Synchronization Required</h3>
                    <p className="text-slate-400 text-sm max-w-sm mx-auto">
                       To access the full Socratic Engine and Neural Roadmap generators, please authenticate your cognitive profile.
                    </p>
                 </div>
                 <div className="flex gap-4">
                    <Link href="/auth" className="px-6 py-3 bg-purple-600 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-purple-500 transition-all">
                       Sign Up Now
                    </Link>
                    <Link href="/auth" className="px-6 py-3 glass text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-white/10 transition-all">
                       Login
                    </Link>
                 </div>
              </div>
           </div>
        </div>
      </div>

      {/* Feature Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-32 w-full">
        {features.map((f, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.1 }}
            className="glass-card p-8 text-left group cursor-default"
          >
            <f.icon className={`${f.color} mb-6 group-hover:scale-110 transition-transform`} size={32} />
            <h3 className="text-xl font-bold mb-2">{f.title}</h3>
            <p className="text-slate-400 text-sm">{f.desc}</p>
          </motion.div>
        ))}
      </div>

      <AIBar />
    </div>
  );
}
