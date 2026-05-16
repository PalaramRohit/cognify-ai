'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, BrainCircuit, Target, MessageCircle, Map, Zap, BookOpen, Globe, Users } from 'lucide-react';

interface TabInputGatingProps {
  activeTab: string;
  onSubmit: (payload: any) => void;
  loading: boolean;
  loadingText?: string;
  onStateChange?: (state: { isTyping: boolean, inputs: any }) => void;
}

export function TabInputGating({ activeTab, onSubmit, loading, loadingText = "Processing via ML...", onStateChange }: TabInputGatingProps) {
  const [formData, setFormData] = useState<Record<string, string>>({});

  useEffect(() => {
    // Reset form when tab changes
    setFormData({});
    if (onStateChange) onStateChange({ isTyping: false, inputs: {} });
  }, [activeTab]);

  const handleChange = (field: string, value: string) => {
    const newData = { ...formData, [field]: value };
    setFormData(newData);
    if (onStateChange) {
      onStateChange({ isTyping: true, inputs: newData });
    }
  };

  const getTabConfig = () => {
    switch (activeTab) {
      case 'interview':
        return {
          icon: <MessageCircle size={32} className="text-pink-400" />,
          title: 'Mock Interview Simulator',
          desc: 'Configure your interview session parameters.',
          action: 'Start Simulation',
          fields: [
            { id: 'targetRole', label: 'Target Role', type: 'text', placeholder: 'e.g., SDE, Data Analyst' },
            { id: 'experienceLevel', label: 'Experience Level', type: 'select', options: ['Fresher', '1-3 years', '3-5 years', '5+ years'] },
            { id: 'techStack', label: 'Tech Stack', type: 'text', placeholder: 'e.g., React, Python, Node.js' },
            { id: 'difficulty', label: 'Difficulty Level', type: 'select', options: ['Easy', 'Medium', 'Hard'] },
            { id: 'interviewType', label: 'Interview Type', type: 'select', options: ['Technical', 'System Design', 'HR'] },
            { id: 'videoMode', label: 'Gemini Voice Mode (Real-time)', type: 'toggle' }
          ]
        };
      case 'analogy':
        return {
          icon: <Zap size={32} className="text-amber-400" />,
          title: 'Neural Analogy Engine',
          desc: 'Translate complex concepts into familiar terms.',
          action: 'Generate Analogy',
          fields: [
            { id: 'concept', label: 'Concept Name', type: 'text', placeholder: 'e.g., Quantum Entanglement, Closures' },
            { id: 'domain', label: 'Domain', type: 'text', placeholder: 'e.g., Computer Science, Physics' },
            { id: 'userLevel', label: 'Your Level', type: 'select', options: ['Beginner', 'Intermediate', 'Expert'] },
            { id: 'style', label: 'Preferred Style', type: 'select', options: ['Story-based', 'Real-life', 'Visual/Spatial'] },
            { id: 'complexity', label: 'Complexity Level', type: 'select', options: ['Simple', 'Detailed', 'Academic'] }
          ]
        };
      case 'socratic':
        return {
          icon: <Target size={32} className="text-emerald-400" />,
          title: 'Socratic Guide',
          desc: 'Get hints and guided questions without direct answers.',
          action: 'Seek Guidance',
          fields: [
            { id: 'topic', label: 'Topic / Problem', type: 'text', placeholder: 'e.g., Implementing a Hash Map' },
            { id: 'userAnswer', label: 'Your Current Approach/Answer', type: 'textarea', placeholder: 'I am trying to use an array but...' },
            { id: 'depthRequired', label: 'Depth Required', type: 'select', options: ['Surface level hint', 'Deep conceptual guide', 'Code logic breakdown'] },
            { id: 'learningGoal', label: 'Learning Goal', type: 'text', placeholder: 'What do you want to achieve?' }
          ]
        };
      case 'roadmap':
        return {
          icon: <Map size={32} className="text-blue-400" />,
          title: 'Learning Roadmap',
          desc: 'Generate a step-by-step personalized curriculum.',
          action: 'Generate Path',
          fields: [
            { id: 'goal', label: 'Learning Goal', type: 'text', placeholder: 'e.g., Crack FAANG, Master Rust' },
            { id: 'currentLevel', label: 'Current Level', type: 'select', options: ['Novice', 'Basic Knowledge', 'Advanced'] },
            { id: 'cgpa', label: 'Current CGPA / Academic Standing', type: 'text', placeholder: 'e.g., 8.5 (Optional)' },
            { id: 'timeAvailable', label: 'Time Available', type: 'text', placeholder: 'e.g., 2 hrs/day' },
            { id: 'deadline', label: 'Target Deadline', type: 'text', placeholder: 'e.g., 3 months' }
          ]
        };
      case 'synthesis':
        return {
          icon: <BookOpen size={32} className="text-purple-400" />,
          title: 'Synthesis Engine',
          desc: 'Combine and relate multiple concepts.',
          action: 'Synthesize Concepts',
          fields: [
            { id: 'conceptA', label: 'Concept A', type: 'text', placeholder: 'e.g., Neural Networks' },
            { id: 'conceptB', label: 'Concept B', type: 'text', placeholder: 'e.g., Evolutionary Biology' },
            { id: 'context', label: 'Context / Application', type: 'textarea', placeholder: 'How can these be combined for a project?' },
            { id: 'difficulty', label: 'Difficulty Level', type: 'select', options: ['Introductory', 'Advanced', 'Research Level'] },
            { id: 'outputType', label: 'Output Type', type: 'select', options: ['Project Idea', 'Theoretical Explanation', 'Code Architecture'] }
          ]
        };
      case 'cross':
        return {
          icon: <Globe size={32} className="text-indigo-400" />,
          title: 'Cross-Domain Mapper',
          desc: 'Explain concepts using terms from a different field.',
          action: 'Map Domains',
          fields: [
            { id: 'sourceDomain', label: 'Source Domain (Target Concept)', type: 'text', placeholder: 'e.g., Computer Science' },
            { id: 'targetDomain', label: 'Target Domain (Familiar Field)', type: 'text', placeholder: 'e.g., Culinary Arts' },
            { id: 'concept', label: 'Concept to Explain', type: 'text', placeholder: 'e.g., Event Loop' },
            { id: 'userLevel', label: 'Your Level in Target Domain', type: 'select', options: ['Beginner', 'Enthusiast', 'Expert'] },
            { id: 'mappingDepth', label: 'Mapping Depth', type: 'select', options: ['High-level overview', 'Deep structural mapping'] }
          ]
        };
      case 'partner':
        return {
          icon: <Users size={32} className="text-teal-400" />,
          title: 'Study Partner',
          desc: 'Configure an interactive co-studying session.',
          action: 'Start Session',
          fields: [
            { id: 'topic', label: 'Study Topic', type: 'text', placeholder: 'e.g., System Design' },
            { id: 'duration', label: 'Session Duration', type: 'text', placeholder: 'e.g., 45 mins' },
            { id: 'studyMode', label: 'Study Mode', type: 'select', options: ['Quiz me', 'Open Discussion', 'Teach me'] },
            { id: 'energyLevel', label: 'Your Current Energy Level', type: 'select', options: ['High', 'Normal', 'Fatigued'] },
            { id: 'goal', label: 'Session Goal', type: 'text', placeholder: 'e.g., Master load balancers' }
          ]
        };
      default:
        return null;
    }
  };

  const config = getTabConfig();

  if (!config) return null;

  // Check if all text/textarea fields have some value
  const isFormValid = config.fields.every(f => {
    if (f.type === 'select') return true; 
    return (formData[f.id] || '').trim().length > 0;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;
    
    // Ensure all selects have a default value if not touched
    const finalData = { ...formData };
    config.fields.forEach(f => {
      if (f.type === 'select' && !finalData[f.id]) {
        finalData[f.id] = f.options?.[0] || '';
      }
    });

    const payload = {
      action: activeTab,
      data: finalData
    };
    
    onSubmit(payload);
  };

  const getTabColor = () => {
    switch (activeTab) {
      case 'interview': return 'border-pink-500/30 shadow-pink-500/10';
      case 'analogy': return 'border-amber-500/30 shadow-amber-500/10';
      case 'socratic': return 'border-emerald-500/30 shadow-emerald-500/10';
      case 'roadmap': return 'border-blue-500/30 shadow-blue-500/10';
      case 'synthesis': return 'border-purple-500/30 shadow-purple-500/10';
      case 'cross': return 'border-indigo-500/30 shadow-indigo-500/10';
      case 'partner': return 'border-teal-500/30 shadow-teal-500/10';
      default: return 'border-white/10';
    }
  };

  return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className={`glass-card p-8 border ${getTabColor()} shadow-2xl relative z-10 w-full transition-all duration-500`}
      >
      <div className="flex items-center gap-6 mb-8">
        <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
          {config.icon}
        </div>
        <div>
          <h2 className="text-3xl font-black text-white">{config.title}</h2>
          <p className="text-slate-400 mt-2">{config.desc}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {config.fields.map((field) => (
            <div key={field.id} className={field.type === 'textarea' ? 'md:col-span-2' : ''}>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                {field.label}
              </label>
              
              {field.type === 'select' ? (
                <select
                  value={formData[field.id] || field.options?.[0]}
                  onChange={(e) => handleChange(field.id, e.target.value)}
                  disabled={loading}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-4 outline-none focus:border-purple-500/50 focus:bg-black/40 focus-within:ring-2 focus-within:ring-purple-500/40 transition-all text-slate-200"
                >
                  {field.options?.map(opt => <option key={opt} value={opt} className="bg-slate-900">{opt}</option>)}
                </select>
              ) : field.type === 'toggle' ? (
                <div 
                  onClick={() => handleChange(field.id, formData[field.id] === 'true' ? 'false' : 'true')}
                  className={`w-full flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${formData[field.id] === 'true' ? 'bg-purple-500/20 border-purple-500/50' : 'bg-black/20 border-white/10'}`}
                >
                  <span className="text-sm font-bold text-slate-300">{field.label}</span>
                  <div className={`w-12 h-6 rounded-full p-1 transition-all ${formData[field.id] === 'true' ? 'bg-purple-500' : 'bg-slate-700'}`}>
                    <div className={`w-4 h-4 bg-white rounded-full transition-transform ${formData[field.id] === 'true' ? 'translate-x-6 shadow-[0_0_10px_white]' : 'translate-x-0'}`} />
                  </div>
                </div>
              ) : field.type === 'textarea' ? (
                <textarea
                  value={formData[field.id] || ''}
                  onChange={(e) => handleChange(field.id, e.target.value)}
                  disabled={loading}
                  placeholder={field.placeholder}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-4 min-h-[120px] outline-none focus:border-purple-500/50 focus:bg-black/40 focus-within:ring-2 focus-within:ring-purple-500/40 transition-all text-slate-200 resize-none"
                />
              ) : (
                <input
                  type="text"
                  value={formData[field.id] || ''}
                  onChange={(e) => handleChange(field.id, e.target.value)}
                  disabled={loading}
                  placeholder={field.placeholder}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-4 outline-none focus:border-purple-500/50 focus:bg-black/40 focus-within:ring-2 focus-within:ring-purple-500/40 transition-all text-slate-200"
                />
              )}
            </div>
          ))}
        </div>
        
        <button 
          disabled={loading || !isFormValid}
          className="w-full mt-8 py-5 bg-gradient-to-r from-purple-600 via-fuchsia-500 to-pink-600 text-white rounded-xl font-black text-lg hover:shadow-[0_0_30px_rgba(168,85,247,0.4)] transition-all disabled:opacity-50 disabled:hover:shadow-none flex items-center justify-center gap-3 relative overflow-hidden"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <Sparkles className="animate-spin" size={20} /> {loadingText}
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <BrainCircuit size={20} /> {config.action}
            </span>
          )}
        </button>
      </form>
    </motion.div>
  );
}
