
import React, { useState, useEffect } from 'react';
import { Clock, Plus, Settings, Play, Pause, RotateCcw, BookOpen, BarChart2, Zap, X } from 'lucide-react';
import Card from './common/Card';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';

interface StudyViewProps {
  subjects: string[];
  setSubjects: React.Dispatch<React.SetStateAction<string[]>>;
}

const StudyView: React.FC<StudyViewProps> = ({ subjects, setSubjects }) => {
  const [timer, setTimer] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [sessionType, setSessionType] = useState<'pomodoro' | 'shortBreak' | 'longBreak'>('pomodoro');
  const [isAdding, setIsAdding] = useState(false);
  const [newSubject, setNewSubject] = useState('');

  useEffect(() => {
    let interval: any = null;
    if (isActive && timer > 0) {
      interval = setInterval(() => setTimer(prev => prev - 1), 1000);
    } else if (timer === 0) {
      setIsActive(false);
    }
    return () => clearInterval(interval);
  }, [isActive, timer]);

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => {
    setIsActive(false);
    setTimer(sessionType === 'pomodoro' ? 25 * 60 : sessionType === 'shortBreak' ? 5 * 60 : 15 * 60);
  };

  const addSubject = () => {
    if (!newSubject.trim()) return;
    setSubjects([...subjects, newSubject]);
    setNewSubject('');
    setIsAdding(false);
  };

  const removeSubject = (s: string) => {
    setSubjects(prev => prev.filter(item => item !== s));
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const studyData = [
    { name: 'CS', value: 450, color: '#6366f1' },
    { name: 'Phil', value: 120, color: '#10b981' },
    { name: 'Econ', value: 300, color: '#f59e0b' },
    { name: 'Lang', value: 200, color: '#8b5cf6' }
  ];

  return (
    <div className="space-y-6 lg:space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl lg:text-4xl font-black tracking-tight text-slate-900">Deep Work</h2>
          <p className="text-sm lg:text-base text-slate-500 font-medium">Focus is a superpower.</p>
        </div>
        <button className="w-full sm:w-auto bg-white border border-slate-200 h-touch px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 active:bg-slate-50">
          <BarChart2 size={16} /> History
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card className="text-center py-8 lg:py-12 relative overflow-hidden border-none shadow-xl bg-slate-900 text-white">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent pointer-events-none" />
            <div className="relative z-10">
              <div className="flex flex-wrap justify-center gap-2 mb-6 lg:mb-8">
                {[
                  { id: 'pomodoro', label: 'Pomodoro', duration: 25 },
                  { id: 'shortBreak', label: 'Break', duration: 5 },
                  { id: 'longBreak', label: 'Rest', duration: 15 }
                ].map(type => (
                  <button 
                    key={type.id} 
                    onClick={() => {
                      setSessionType(type.id as any);
                      setTimer(type.duration * 60);
                      setIsActive(false);
                    }}
                    className={`px-4 py-2 rounded-full text-[10px] lg:text-xs font-black uppercase tracking-widest transition-all ${sessionType === type.id ? 'bg-white text-slate-900 shadow-lg' : 'text-slate-400 active:text-white'}`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>

              <div className="text-[80px] sm:text-[100px] lg:text-[120px] font-black tracking-tighter tabular-nums mb-6 lg:mb-8 leading-none">
                {formatTime(timer)}
              </div>

              <div className="flex justify-center items-center gap-4 lg:gap-6">
                <button onClick={resetTimer} className="w-touch h-touch rounded-full border border-slate-700 text-slate-400 active:text-white active:border-slate-500 flex items-center justify-center transition-all">
                  <RotateCcw size={24} />
                </button>
                <button 
                  onClick={toggleTimer} 
                  className={`w-20 h-20 lg:w-24 lg:h-24 rounded-full flex items-center justify-center transition-all active:scale-90 ${isActive ? 'bg-red-500 shadow-red-500/20 shadow-2xl' : 'bg-primary shadow-primary/20 shadow-2xl scale-105 lg:scale-110'}`}
                >
                  {isActive ? <Pause size={32} lg:size={40} fill="currentColor" /> : <Play size={32} lg:size={40} className="ml-1" fill="currentColor" />}
                </button>
                <button className="w-touch h-touch rounded-full border border-slate-700 text-slate-400 active:text-white active:border-slate-500 flex items-center justify-center transition-all">
                  <Settings size={24} />
                </button>
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="flex flex-col gap-4">
              <h3 className="font-bold flex items-center gap-2"><BookOpen size={18} className="text-primary" /> Subjects</h3>
              <div className="space-y-2">
                {subjects.map((subject, i) => (
                  <div key={i} className="flex items-center justify-between p-4 lg:p-3 bg-slate-50 rounded-2xl active:bg-slate-100 transition-all group h-touch lg:h-auto">
                    <span className="text-sm font-bold text-slate-700">{subject}</span>
                    <div className="flex gap-2">
                       <button onClick={() => removeSubject(subject)} className="p-2 text-slate-300 hover:text-red-500 transition-all"><X size={14} /></button>
                       <button className="lg:opacity-0 group-hover:opacity-100 p-2 text-primary active:scale-110 transition-all"><Play size={16} fill="currentColor" /></button>
                    </div>
                  </div>
                ))}
                
                <AnimatePresence>
                  {isAdding ? (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-2">
                      <input 
                        type="text" 
                        value={newSubject} 
                        onChange={e => setNewSubject(e.target.value)}
                        placeholder="Subject name..."
                        className="flex-1 h-touch border rounded-xl px-4 text-sm"
                        onKeyDown={e => e.key === 'Enter' && addSubject()}
                      />
                      <button onClick={addSubject} className="bg-primary text-white px-4 rounded-xl font-bold">Add</button>
                    </motion.div>
                  ) : (
                    <button 
                      onClick={() => setIsAdding(true)}
                      className="w-full py-3 lg:py-2.5 border-2 border-dashed border-slate-100 rounded-2xl text-[10px] font-black text-slate-400 uppercase tracking-widest active:border-slate-200 transition-all"
                    >
                      + Add New
                    </button>
                  )}
                </AnimatePresence>
              </div>
            </Card>
            <Card className="bg-primary/5 border-none flex flex-col items-center justify-center text-center p-6 lg:p-8">
               <div className="w-14 h-14 lg:w-16 lg:h-16 bg-white rounded-3xl flex items-center justify-center text-primary shadow-sm mb-4">
                 <Zap size={28} lg:size={32} fill="currentColor" />
               </div>
               <h4 className="font-bold text-slate-900 mb-1 text-sm lg:text-base">Focus Today</h4>
               <p className="text-2xl lg:text-3xl font-black text-primary">4.5 <span className="text-xs uppercase">Hrs</span></p>
               <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Consistency is key</p>
            </Card>
          </div>
        </div>

        <div className="space-y-6">
          <Card className="hidden sm:block">
            <h3 className="font-bold mb-4 flex items-center gap-2">Study Distribution</h3>
            <div className="h-[200px] lg:h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={studyData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {studyData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-4">
               {studyData.map((entry, i) => (
                 <div key={i} className="flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: entry.color }} />
                   <span className="text-[10px] font-bold text-slate-600 truncate">{entry.name}</span>
                 </div>
               ))}
            </div>
          </Card>

          <Card className="bg-gradient-to-br from-orange-400 to-amber-500 text-white border-none shadow-lg shadow-amber-500/20 p-6">
             <h4 className="font-bold mb-2 text-sm lg:text-base">Pro Tip</h4>
             <p className="text-xs font-medium opacity-90 leading-relaxed italic">"Take a 15-minute walk after 4 Pomodoros to improve retention."</p>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default StudyView;
