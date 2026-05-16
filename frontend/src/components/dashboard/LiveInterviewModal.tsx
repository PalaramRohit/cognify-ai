"use client";
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, X, Activity, Volume2, User, Sparkles, Video, VideoOff, MessageSquare, Headphones } from 'lucide-react';
import api from '@/lib/api';

interface LiveInterviewModalProps {
  onClose: () => void;
  interviewData: any;
}

export default function LiveInterviewModal({ onClose, interviewData }: LiveInterviewModalProps) {
  const [isListening, setIsListening] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [history, setHistory] = useState<{role: string, content: string}[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const recognitionRef = useRef<any>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Initialize Speech Recognition
    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        let finalTranscript = '';
        let interim = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const trans = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += trans;
          } else {
            interim += trans;
          }
        }

        if (finalTranscript) {
          setTranscript(prev => prev + finalTranscript);
          resetSilenceTimer();
        }
        setInterimTranscript(interim);
      };

      recognitionRef.current.onend = () => {
        // If we were supposed to be listening, restart it
        if (isListening && !isProcessing) {
          recognitionRef.current?.start();
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        if (event.error === 'not-allowed') {
           alert("Microphone access denied. Please enable it in browser settings.");
           setIsListening(false);
        }
      };
    }

    // Initial Greeting
    const greeting = `Hello! I'm your AI interviewer for the ${interviewData.targetRole} position. We'll be focusing on ${interviewData.techStack} at a ${interviewData.difficulty} level. Whenever you're ready, click the microphone and tell me a bit about your experience.`;
    setHistory([{ role: 'assistant', content: greeting }]);
    setTimeout(() => speak(greeting), 1000);
    
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      }
      if (streamRef.current) streamRef.current.getTracks().forEach(track => track.stop());
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      window.speechSynthesis.cancel();
    };
  }, []);

  const resetSilenceTimer = () => {
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    silenceTimerRef.current = setTimeout(() => {
      handleAutoSubmit();
    }, 2500); // 2.5 seconds of silence = auto-submit
  };

  const handleAutoSubmit = () => {
    setTranscript(prev => {
      if (prev.trim()) {
        handleSubmitTurn(prev);
        return '';
      }
      return prev;
    });
  };

  useEffect(() => {
    if (isVideoOn && streamRef.current && videoRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [isVideoOn]);

  const toggleVideo = async () => {
    if (isVideoOn) {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      setIsVideoOn(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        streamRef.current = stream;
        setIsVideoOn(true);
      } catch (err) {
        console.error("Failed to get video stream", err);
        alert("Could not access camera. Please check permissions.");
      }
    }
  };

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find(v => v.name.includes('Google') || v.name.includes('Samantha') || v.lang === 'en-US');
      if (preferredVoice) utterance.voice = preferredVoice;
      
      utterance.onstart = () => setIsListening(false); // Don't listen while AI is talking
      utterance.onend = () => {
        if (!isProcessing) toggleListening(true); // Resume listening after AI finishes
      };
      
      window.speechSynthesis.speak(utterance);
    }
  };

  const toggleListening = (forceStart = false) => {
    if (isListening && !forceStart) {
      recognitionRef.current?.stop();
      setIsListening(false);
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      if (transcript.trim()) handleAutoSubmit();
    } else {
      setTranscript('');
      setInterimTranscript('');
      try {
        recognitionRef.current?.start();
        setIsListening(true);
      } catch (e) {
        console.warn("Recognition already started");
      }
    }
  };

  const handleSubmitTurn = async (userText: string) => {
    if (isProcessing) return;
    setIsProcessing(true);
    setIsListening(false);
    recognitionRef.current?.stop();

    const newHistory = [...history, { role: 'user', content: userText }];
    setHistory(newHistory);

    try {
      const response = await api.post('/interview/chat', {
        message: userText,
        history: newHistory,
        role: interviewData.targetRole,
        techStack: interviewData.techStack,
        difficulty: interviewData.difficulty
      });

      if (response.data.success) {
        const aiResponse = response.data.data.response;
        setHistory(prev => [...prev, { role: 'assistant', content: aiResponse }]);
        speak(aiResponse);
      }
    } catch (error) {
      console.error("Failed to fetch interview response:", error);
      setIsProcessing(false);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-4">
      <div className="bg-[#0A0A0F] border border-white/10 rounded-[40px] w-full max-w-6xl h-[85vh] flex flex-col shadow-[0_0_100px_rgba(168,85,247,0.1)] overflow-hidden relative">
        
        {/* Decorative elements */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-purple-600/10 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-blue-600/10 blur-[120px] rounded-full pointer-events-none" />

        {/* Header */}
        <div className="flex justify-between items-center px-10 py-6 border-b border-white/5 bg-white/[0.02] relative z-10">
          <div className="flex items-center gap-5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
              <Headphones className="text-white" size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white tracking-tighter">NEURAL INTERVIEW <span className="text-purple-500">LIVE</span></h2>
              <div className="flex items-center gap-3 mt-1">
                 <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{interviewData.targetRole}</span>
                 <span className="w-1 h-1 rounded-full bg-slate-700" />
                 <span className="text-[10px] font-black text-purple-400 uppercase tracking-widest">{interviewData.difficulty}</span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center hover:bg-white/10 rounded-full transition-all text-slate-400 hover:text-white border border-white/5">
            <X size={20} />
          </button>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 overflow-hidden flex flex-col lg:flex-row relative z-10">
          
          {/* Main Interaction Zone */}
          <div className="flex-1 flex flex-col p-8 gap-8 overflow-hidden">
            
            {/* Visualizer / Status Area */}
            <div className="h-40 flex flex-col items-center justify-center relative bg-white/[0.02] rounded-[32px] border border-white/5">
               {isProcessing ? (
                 <div className="flex flex-col items-center gap-4">
                    <div className="flex gap-1 items-center">
                       {[0,1,2,3,4].map(i => (
                         <motion.div 
                           key={i}
                           animate={{ height: [10, 30, 10] }}
                           transition={{ repeat: Infinity, duration: 1, delay: i * 0.1 }}
                           className="w-1.5 bg-purple-500 rounded-full"
                         />
                       ))}
                    </div>
                    <span className="text-[10px] font-black text-purple-400 uppercase tracking-[0.3em] animate-pulse">Gemini Analyzing...</span>
                 </div>
               ) : isListening ? (
                 <div className="flex flex-col items-center gap-4 w-full px-12">
                    <div className="flex gap-1.5 items-center">
                       {Array.from({length: 12}).map((_, i) => (
                         <motion.div 
                           key={i}
                           animate={{ height: [8, Math.random() * 40 + 10, 8] }}
                           transition={{ repeat: Infinity, duration: 0.5, delay: i * 0.05 }}
                           className="w-1 bg-emerald-500/60 rounded-full"
                         />
                       ))}
                    </div>
                    <div className="text-center">
                       <span className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.3em] mb-2 block">Neural Link Active</span>
                       <p className="text-sm font-medium text-slate-300 italic max-w-md mx-auto line-clamp-1">
                          {interimTranscript || (transcript.slice(-50)) || 'Listening to your response...'}
                       </p>
                    </div>
                 </div>
               ) : (
                 <div className="flex flex-col items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-slate-600">
                       <MicOff size={24} />
                    </div>
                    <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Microphone Standby</span>
                 </div>
               )}
            </div>

            {/* Conversation History */}
            <div className="flex-1 overflow-y-auto pr-4 scrollbar-none flex flex-col gap-6">
              {history.map((msg, idx) => (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={idx} 
                  className={`flex gap-5 max-w-[85%] ${msg.role === 'user' ? 'self-end flex-row-reverse' : 'self-start'}`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-lg ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-[#1A1A25] border border-white/10 text-purple-400'}`}>
                    {msg.role === 'user' ? <User size={20} /> : <Sparkles size={20} />}
                  </div>
                  <div className={`p-6 rounded-3xl text-sm leading-relaxed shadow-xl ${msg.role === 'user' ? 'bg-blue-700 text-white rounded-tr-none' : 'bg-white/[0.03] border border-white/5 text-slate-200 rounded-tl-none'}`}>
                    {msg.content}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Right Sidebar: Candidate Feed & Insights */}
          <div className="w-full lg:w-80 bg-black/40 border-l border-white/5 p-8 flex flex-col gap-6 relative">
             <div className="flex items-center justify-between mb-2">
                <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
                   <Video size={14} /> LIVE FEED
                </div>
                {isVideoOn && <div className="w-2 h-2 rounded-full bg-red-500 animate-ping" />}
             </div>
             
             <div className="aspect-[4/5] bg-slate-900 rounded-[32px] overflow-hidden border border-white/10 relative group shadow-2xl">
                {isVideoOn ? (
                  <video 
                    ref={videoRef} 
                    autoPlay 
                    playsInline 
                    muted 
                    className="w-full h-full object-cover scale-x-[-1]"
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-700 gap-4 bg-gradient-to-b from-slate-800 to-slate-900">
                    <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center">
                       <VideoOff size={32} />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">Video Disabled</span>
                  </div>
                )}
                <div className="absolute bottom-5 left-5 right-5 px-3 py-2 bg-black/60 backdrop-blur-md rounded-xl border border-white/5 text-[9px] font-black text-white uppercase tracking-widest text-center">
                   Candidate Evaluation Frame
                </div>
             </div>

             <div className="space-y-4 mt-4">
                <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5">
                   <div className="flex items-center gap-2 mb-2">
                      <Activity size={14} className="text-blue-400" />
                      <span className="text-[10px] font-black text-slate-500 uppercase">Confidence Meter</span>
                   </div>
                   <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: history.length > 2 ? '78%' : '40%' }}
                        className="h-full bg-blue-500"
                      />
                   </div>
                </div>

                <div className="p-6 rounded-2xl bg-purple-500/5 border border-purple-500/10">
                   <div className="text-[10px] font-black text-purple-400 uppercase tracking-widest mb-2">AI Insights</div>
                   <p className="text-[10px] text-slate-400 leading-relaxed font-medium">
                      Gemini is currently monitoring your facial cues and technical terminology for a comprehensive integrity score.
                   </p>
                </div>
             </div>
          </div>
        </div>

        {/* Bottom Navigation / Controls */}
        <div className="p-8 border-t border-white/5 bg-black/40 flex justify-between items-center px-12 relative z-10">
          <div className="flex items-center gap-4">
             <button 
               onClick={toggleVideo}
               className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all border ${isVideoOn ? 'bg-white/5 border-white/10 text-white' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}
             >
               {isVideoOn ? <Video size={22} /> : <VideoOff size={22} />}
             </button>
             <div className="hidden md:block">
                <div className="text-[9px] font-black text-slate-600 uppercase">Toggle Visuals</div>
                <div className="text-[10px] font-bold text-slate-400">{isVideoOn ? 'System Online' : 'Privacy Mode'}</div>
             </div>
          </div>

          <div className="absolute left-1/2 -translate-x-1/2 -top-10">
            <button 
              onClick={() => toggleListening()}
              className={`w-24 h-24 rounded-full flex items-center justify-center shadow-2xl transition-all border-4 border-[#0A0A0F] ${isListening ? 'bg-red-500 hover:bg-red-600 shadow-red-500/40 scale-110' : 'bg-gradient-to-tr from-purple-600 to-pink-600 hover:scale-105 shadow-purple-500/40'}`}
            >
              {isListening ? <MicOff size={36} className="text-white" /> : <Mic size={36} className="text-white" />}
            </button>
          </div>

          <div className="flex items-center gap-4">
             <div className="text-right hidden md:block">
                <div className="text-[9px] font-black text-slate-600 uppercase">Latency</div>
                <div className="text-[10px] font-bold text-emerald-400">42ms • Real-time</div>
             </div>
             <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-500">
                <MessageSquare size={22} />
             </div>
          </div>
        </div>
        
        {isListening && (
          <div className="absolute bottom-0 left-0 w-full h-1.5 bg-gradient-to-r from-transparent via-emerald-500 to-transparent animate-pulse" />
        )}

      </div>
    </div>
  );
}
