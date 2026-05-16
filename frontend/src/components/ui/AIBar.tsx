'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Brain, Zap, Target, BookOpen, MessageCircle, BarChart3, 
  ShieldCheck, Map, Users, Globe, Activity, Search, Sparkles, Shield
} from 'lucide-react';
import Link from 'next/link';

interface AIBarProps {
  onCommand?: (command: string) => void;
  activeTab?: string;
  onTabSelect?: (tabId: string) => void;
  isLLMEnabled?: boolean;
  onToggleLLM?: (enabled: boolean) => void;
}

export function AIBar({ onCommand, activeTab, onTabSelect, isLLMEnabled = true, onToggleLLM }: AIBarProps) {
  const [input, setInput] = useState('');

  const tabs = [
    { id: 'dna', icon: Brain, label: 'Neural DNA' },
    { id: 'interview', icon: MessageCircle, label: 'Mock Interview' },
    { id: 'analogy', icon: Zap, label: 'Analogy' },
    { id: 'socratic', icon: Target, label: 'Socratic' },
    { id: 'roadmap', icon: Map, label: 'Roadmap' },
    { id: 'fatigue', icon: Activity, label: 'Fatigue' },
    { id: 'retention', icon: BarChart3, label: 'Retention' },
    { id: 'synthesis', icon: BookOpen, label: 'Synthesis' },
    { id: 'partner', icon: Users, label: 'Study Partner' },
    { id: 'guard', icon: ShieldCheck, label: 'Integrity' },
    { id: 'cross', icon: Globe, label: 'Cross-Domain' },
  ];

  const handleTabClick = (tabId: string) => {
    if (onTabSelect) {
      onTabSelect(tabId);
    }
  };

  return (
    <nav className="fixed top-0 left-0 w-full z-50 p-6 flex flex-col items-center">
      {/* The Main Top Bar */}
      <div className="glass rounded-full px-6 py-2 flex items-center gap-6 border border-white/10 shadow-2xl max-w-7xl w-full">
        {/* Logo Section */}
        <div className="flex items-center gap-2 border-r border-white/10 pr-6 mr-2">
          <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
            <Sparkles size={18} className="text-white" />
          </div>
          <span className="font-black tracking-tighter text-lg uppercase">Cognify</span>
        </div>

        {/* Scrollable Tabs Section */}
        <div className="flex-1 flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all whitespace-nowrap text-[10px] font-black uppercase tracking-widest ${
                activeTab === tab.id 
                ? 'bg-purple-500 text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]' 
                : 'text-slate-500 hover:text-white hover:bg-white/5'
              }`}
            >
              <tab.icon size={14} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search/Command Input */}
        <div className="hidden lg:flex items-center gap-3 bg-white/5 rounded-full px-4 py-2 border border-white/5 focus-within:border-purple-500/50 transition-all min-w-[200px]">
          <Search size={14} className="text-slate-500" />
          <input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onCommand?.(input)}
            placeholder="Neural Search..."
            className="bg-transparent border-none outline-none text-xs text-slate-200 placeholder:text-slate-600 w-full"
          />
        </div>

        {/* LLM Engine Toggle */}
        <div className="hidden md:flex items-center gap-2 border-l border-white/10 pl-6">
          <Link 
            href="/admin"
            className="flex items-center gap-2 px-4 py-2 bg-purple-500/10 border border-purple-500/30 rounded-xl hover:bg-purple-500/20 transition-all text-purple-400 group"
          >
            <Shield size={14} className="group-hover:rotate-12 transition-transform" />
            <span className="text-[10px] font-black uppercase tracking-widest hidden md:block">System Overseer</span>
          </Link>

          <button
            onClick={() => onToggleLLM?.(!isLLMEnabled)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all border ${
              isLLMEnabled 
                ? 'bg-purple-500/10 border-purple-500/50 text-purple-400' 
                : 'bg-white/5 border-white/10 text-slate-500'
            }`}
          >
            <Brain size={14} />
            <span className="text-[10px] font-bold uppercase tracking-widest hidden md:block">
              {isLLMEnabled ? 'Neural Active' : 'Offline'}
            </span>
          </button>
        </div>

        {/* System Status */}
        <div className="border-l border-white/10 pl-6 flex items-center gap-3">
          <div className="flex flex-col items-end">
            <span className="text-[8px] font-bold text-slate-500 uppercase">Latency</span>
            <span className="text-[10px] font-black text-emerald-400">917ms</span>
          </div>
          <div className="w-10 h-10 rounded-full glass border border-purple-500/30 flex items-center justify-center text-purple-400">
            <Brain size={20} />
          </div>
        </div>
      </div>
    </nav>
  );
}
