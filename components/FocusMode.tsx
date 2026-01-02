
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Play, Pause, RotateCcw, CheckCircle2, Wind } from 'lucide-react';
import { Task } from '../types';

interface FocusModeProps {
  task: Task | null;
  onExit: () => void;
  onComplete: () => void;
}

const FocusMode: React.FC<FocusModeProps> = ({ task, onExit, onComplete }) => {
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(true);
  const [showBreathing, setShowBreathing] = useState(false);

  useEffect(() => {
    let interval: any = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft(t => t - 1), 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-slate-950 text-white flex flex-col items-center justify-center p-6 sm:p-8 overflow-hidden"
    >
      {/* Background Ambience */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[60%] lg:w-[40%] h-[40%] bg-primary rounded-full blur-[80px] lg:blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] lg:w-[40%] h-[40%] bg-blue-900 rounded-full blur-[80px] lg:blur-[120px] animate-pulse delay-700" />
      </div>

      {/* Header Controls */}
      <div className="absolute top-6 left-6 right-6 flex justify-between items-center z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
            <Wind size={18} className="text-primary" />
          </div>
          <span className="text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] text-slate-400">Deep Focus</span>
        </div>
        <button 
          onClick={onExit}
          className="w-touch h-touch flex items-center justify-center bg-white/5 active:bg-white/10 rounded-full transition-all text-slate-400 active:text-white"
          aria-label="Exit Focus Mode"
        >
          <X size={24} />
        </button>
      </div>

      {/* Main Focus UI */}
      <div className="relative z-10 w-full max-w-2xl text-center space-y-12 lg:space-y-16">
        <div className="space-y-3 lg:space-y-4">
          <motion.h2 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-slate-500 text-[10px] lg:text-sm font-black uppercase tracking-[0.3em]"
          >
            Current Priority
          </motion.h2>
          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-3xl md:text-5xl lg:text-6xl font-black leading-tight px-4"
          >
            {task ? task.title : 'General Session'}
          </motion.h1>
        </div>

        <div className="relative flex flex-col items-center">
          <motion.div 
            layout
            className="text-[90px] sm:text-[140px] md:text-[180px] lg:text-[200px] font-black tracking-tighter tabular-nums leading-none select-none"
          >
            {formatTime(timeLeft)}
          </motion.div>
          
          <div className="flex items-center gap-6 sm:gap-8 mt-10 lg:mt-12">
            <button 
              onClick={() => setTimeLeft(25 * 60)}
              className="w-touch h-touch lg:w-16 lg:h-16 flex items-center justify-center rounded-2xl bg-white/5 active:bg-white/10 text-slate-400 transition-all"
              aria-label="Reset timer"
            >
              <RotateCcw size={24} lg:size={28} />
            </button>
            <button 
              onClick={() => setIsActive(!isActive)}
              className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center transition-all active:scale-90 ${isActive ? 'bg-white/10 text-white' : 'bg-primary text-white shadow-2xl shadow-primary/30 scale-110'}`}
              aria-label={isActive ? 'Pause timer' : 'Start timer'}
            >
              {isActive ? <Pause size={32} lg:size={40} fill="currentColor" /> : <Play size={32} lg:size={40} className="ml-1.5" fill="currentColor" />}
            </button>
            <button 
              onClick={() => {
                onComplete();
                onExit();
              }}
              className="w-touch h-touch lg:w-16 lg:h-16 flex items-center justify-center rounded-2xl bg-white/5 active:bg-white/10 text-emerald-500 transition-all"
              aria-label="Complete task"
            >
              <CheckCircle2 size={24} lg:size={28} />
            </button>
          </div>
        </div>

        <div className="flex flex-col items-center gap-4 lg:gap-6">
          <button 
            onClick={() => setShowBreathing(!showBreathing)}
            className="text-[10px] lg:text-xs font-black text-slate-500 active:text-primary transition-all uppercase tracking-widest flex items-center gap-2 h-touch px-4"
          >
            <Wind size={14} />
            {showBreathing ? 'Hide Breath Guide' : 'Show Breath Guide'}
          </button>
          
          <AnimatePresence>
            {showBreathing && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex items-center gap-4"
              >
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-full border border-white/20 flex items-center justify-center animate-ping">
                     <div className="w-4 h-4 bg-primary rounded-full" />
                   </div>
                   <span className="text-xs font-bold text-slate-400 italic">Inhale... Exhale...</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Footer Info - Hidden on very small screens */}
      <div className="hidden sm:flex absolute bottom-8 lg:bottom-12 gap-8 lg:gap-12 text-[9px] lg:text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">
        <span>No Distractions</span>
        <span className="text-primary">•</span>
        <span>LifeFlow Focus</span>
        <span className="text-primary">•</span>
        <span>Deep Work Mode</span>
      </div>
    </motion.div>
  );
};

export default FocusMode;
