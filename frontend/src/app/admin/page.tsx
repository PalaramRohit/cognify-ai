'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ShieldCheck, Users, BrainCircuit, Activity, 
  Terminal, Server, Zap, ChevronRight, Loader2
} from 'lucide-react';
import { adminApi } from '@/lib/api';
import Link from 'next/link';

export default function AdminPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [passcode, setPasscode] = useState('');
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [error, setError] = useState('');

  const handlePasscodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode === '123456789') {
      setIsAuthorized(true);
      fetchStats();
    } else {
      setError('Neural Key Invalidation: Identity Mismatch');
      setPasscode('');
      setTimeout(() => setError(''), 3000);
    }
  };

  useEffect(() => {
    if (isAuthorized) {
      const interval = setInterval(fetchStats, 10000);
      return () => clearInterval(interval);
    } else {
      setLoading(false);
    }
  }, [isAuthorized]);

  const fetchStats = async () => {
    try {
      const res = await adminApi.getStats();
      setStats(res.data.data);
    } catch (err) {
      console.error('Admin access denied');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="text-purple-500 animate-spin" size={48} />
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-12 p-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-6"
        >
          <div className="w-24 h-24 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-500 border border-purple-500/20 animate-pulse">
             <ShieldCheck size={48} />
          </div>
          <div className="text-center">
            <h1 className="text-3xl font-black tracking-tighter mb-2">SYSTEM_OVERSEER</h1>
            <p className="text-[10px] text-slate-500 uppercase tracking-[0.4em] font-bold">Neural Key Required</p>
          </div>
        </motion.div>

        <form onSubmit={handlePasscodeSubmit} className="w-full max-w-xs space-y-4">
          <input 
            type="password"
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            placeholder="Enter Admin Passcode"
            className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 text-center text-xl tracking-[0.5em] focus:outline-none focus:border-purple-500/50 transition-all font-black"
            autoFocus
          />
          {error && <p className="text-[10px] text-red-500 font-bold text-center uppercase tracking-widest animate-bounce">{error}</p>}
          <button className="w-full py-4 bg-purple-600 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-purple-500 transition-all shadow-[0_0_30px_rgba(168,85,247,0.2)]">
            Authorize Link
          </button>
        </form>
        
        <Link href="/dashboard" className="text-[10px] text-slate-600 font-bold uppercase tracking-widest hover:text-slate-400 transition-colors">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center gap-6">
        <Loader2 className="text-purple-500 animate-spin" size={32} />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Syncing System Logs...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-mono p-8 md:p-12 selection:bg-purple-500/30">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <div className="flex items-center gap-2 text-purple-400 mb-2">
              <ShieldCheck size={16} />
              <span className="text-[10px] font-black uppercase tracking-[0.3em]">System Overseer Active</span>
            </div>
            <h1 className="text-4xl font-black tracking-tighter flex items-center gap-4">
              COGNIFY_ADMIN <span className="text-xs bg-purple-500 text-white px-2 py-1 rounded">v0.4.2</span>
            </h1>
          </div>
          <div className="flex gap-4">
            <div className="px-4 py-2 bg-green-500/10 border border-green-500/30 rounded text-[10px] text-green-400 font-bold flex items-center gap-2">
               <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
               SYSTEM_STABLE
            </div>
            <Link href="/dashboard" className="px-4 py-2 bg-white/5 border border-white/10 rounded text-[10px] font-bold hover:bg-white/10 transition-all uppercase tracking-widest">
               Exit Console
            </Link>
          </div>
        </div>

        {/* Global Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'text-blue-400' },
            { label: 'Neural Sessions', value: stats.totalSessions, icon: BrainCircuit, color: 'text-purple-400' },
            { label: 'Avg Latency', value: stats.infra.apiLatency, icon: Activity, color: 'text-emerald-400' },
            { label: 'Throughput', value: stats.infra.cerebrasThroughput, icon: Zap, color: 'text-amber-400' },
          ].map((m, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="p-6 bg-white/[0.02] border border-white/10 rounded-2xl"
            >
              <m.icon className={`${m.color} mb-4`} size={24} />
              <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-1 font-bold">{m.label}</div>
              <div className="text-3xl font-black tracking-tighter">{m.value}</div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Neural Activity */}
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-xl font-black tracking-tighter flex items-center gap-2">
              <Terminal size={20} className="text-purple-400" />
              Live_Session_Logs
            </h2>
            <div className="bg-black/40 border border-white/10 rounded-3xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 bg-white/5">
                    <th className="p-4 font-black uppercase tracking-widest text-slate-500">Timestamp</th>
                    <th className="p-4 font-black uppercase tracking-widest text-slate-500">User</th>
                    <th className="p-4 font-black uppercase tracking-widest text-slate-500">Topic</th>
                    <th className="p-4 font-black uppercase tracking-widest text-slate-500">Mode</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {stats.recentSessions.map((s: any, i: number) => (
                    <tr key={i} className="hover:bg-white/[0.02] transition-colors">
                      <td className="p-4 text-slate-500">{new Date(s.createdAt).toLocaleTimeString()}</td>
                      <td className="p-4 font-bold">{s.userId?.username || 'Unknown'}</td>
                      <td className="p-4 text-slate-300">{s.topic}</td>
                      <td className="p-4">
                        <span className="px-2 py-1 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20 text-[9px] font-black">
                          {s.intent}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Infrastructure Health */}
          <div className="space-y-6">
            <h2 className="text-xl font-black tracking-tighter flex items-center gap-2">
              <Server size={20} className="text-emerald-400" />
              Core_Infra
            </h2>
            <div className="space-y-4">
              {[
                { label: 'Cerebras Cluster', value: stats.infra.neuralLinkStability, status: 'ok' },
                { label: 'Uptime', value: stats.infra.serverUptime, status: 'ok' },
                { label: 'Inference Nodes', value: stats.infra.activeInferenceNodes, status: 'ok' },
                { label: 'DB Connection', value: 'Active', status: 'ok' },
              ].map((h, i) => (
                <div key={i} className="p-4 bg-white/[0.02] border border-white/10 rounded-2xl flex items-center justify-between">
                   <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{h.label}</div>
                   <div className="text-[10px] text-green-400 font-black flex items-center gap-2">
                      {h.value}
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                   </div>
                </div>
              ))}
              
              <div className="p-6 bg-gradient-to-br from-purple-500/10 to-transparent border border-purple-500/20 rounded-3xl mt-6">
                 <h4 className="text-xs font-black uppercase tracking-widest mb-2 text-purple-400">Admin_Warning</h4>
                 <p className="text-[10px] text-slate-500 leading-relaxed italic">
                   All administrative actions are logged and audited via Neural Link security protocols.
                 </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
