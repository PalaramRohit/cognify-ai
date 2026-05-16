'use client';

import { motion } from 'framer-motion';
import { Activity, BarChart3, ShieldCheck, AlertTriangle, TrendingUp, AlertCircle, CheckCircle2 } from 'lucide-react';

interface PassiveTrackerViewProps {
  activeTab: string;
}

export function PassiveTrackerView({ activeTab }: PassiveTrackerViewProps) {
  
  const getTrackerData = () => {
    switch (activeTab) {
      case 'fatigue':
        return {
          title: 'Fatigue Tracker',
          icon: <Activity size={32} className="text-orange-400" />,
          mainMetric: '42%',
          metricLabel: 'Cognitive Load',
          statusColor: 'text-orange-400',
          bgColor: 'from-orange-500/20 to-red-500/5',
          borderColor: 'border-orange-500/30',
          insights: [
            { label: 'Session Duration', value: '1h 45m', trend: 'High' },
            { label: 'Response Delay', value: '+450ms', trend: 'Increasing' },
            { label: 'Error Rate (Last 10m)', value: '18%', trend: 'Spiking' }
          ],
          recommendation: 'Neural Engine detects increased hesitation and error rates. Recommend a 10-minute break to restore cognitive baseline.',
          recIcon: <AlertTriangle size={20} className="text-orange-400" />
        };
      case 'retention':
        return {
          title: 'Retention Forecast',
          icon: <BarChart3 size={32} className="text-blue-400" />,
          mainMetric: '88%',
          metricLabel: 'Memory Stability',
          statusColor: 'text-blue-400',
          bgColor: 'from-blue-500/20 to-cyan-500/5',
          borderColor: 'border-blue-500/30',
          insights: [
            { label: 'Concepts Mastered', value: '14', trend: 'Stable' },
            { label: 'Decay Risk (48h)', value: 'Low', trend: 'Optimal' },
            { label: 'Revision Gap', value: '3 Days', trend: 'Warning' }
          ],
          recommendation: 'Your retention for "React Concurrency" is projected to drop below 70% in 48 hours. Schedule a brief Socratic review tomorrow.',
          recIcon: <TrendingUp size={20} className="text-blue-400" />
        };
      case 'guard':
        return {
          title: 'Integrity Guard',
          icon: <ShieldCheck size={32} className="text-emerald-400" />,
          mainMetric: '99%',
          metricLabel: 'Session Integrity',
          statusColor: 'text-emerald-400',
          bgColor: 'from-emerald-500/20 to-teal-500/5',
          borderColor: 'border-emerald-500/30',
          insights: [
            { label: 'Tab Switches', value: '2', trend: 'Normal' },
            { label: 'Paste Events', value: '0', trend: 'Optimal' },
            { label: 'Answer Pattern', value: 'Organic', trend: 'Verified' }
          ],
          recommendation: 'No anomalous behavior detected. Your neural signature and typing patterns match historical baseline data perfectly.',
          recIcon: <CheckCircle2 size={20} className="text-emerald-400" />
        };
      default:
        return null;
    }
  };

  const data = getTrackerData();

  if (!data) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      className="max-w-4xl mx-auto my-12"
    >
      <div className={`glass-card p-10 border ${data.borderColor}`}>
        <div className="flex items-start justify-between mb-12">
          <div className="flex items-center gap-6">
            <div className={`p-4 bg-gradient-to-br ${data.bgColor} rounded-2xl border ${data.borderColor}`}>
              {data.icon}
            </div>
            <div>
              <h2 className="text-3xl font-black text-white tracking-tight">{data.title}</h2>
              <p className="text-slate-400 mt-1 uppercase tracking-widest text-xs font-bold">Background Tracking Active</p>
            </div>
          </div>
          <div className="text-right">
            <div className={`text-6xl font-black ${data.statusColor} drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]`}>
              {data.mainMetric}
            </div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-2">{data.metricLabel}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {data.insights.map((insight, i) => (
            <div key={i} className="bg-black/20 rounded-2xl p-6 border border-white/5">
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">{insight.label}</div>
              <div className="text-2xl font-black text-white">{insight.value}</div>
              <div className={`text-xs font-bold mt-2 ${insight.trend === 'Warning' || insight.trend === 'Spiking' ? 'text-red-400' : 'text-slate-400'}`}>
                {insight.trend}
              </div>
            </div>
          ))}
        </div>

        <div className={`p-6 rounded-2xl bg-gradient-to-r ${data.bgColor} border ${data.borderColor} flex gap-4 items-start`}>
          <div className="mt-1">{data.recIcon}</div>
          <div>
            <h4 className="text-sm font-bold text-white mb-1 uppercase tracking-widest">Neural Recommendation</h4>
            <p className="text-slate-300 leading-relaxed">{data.recommendation}</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
