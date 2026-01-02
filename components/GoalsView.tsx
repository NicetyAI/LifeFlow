
import React, { useState } from 'react';
import { Plus, MoreVertical, Target, Star, X } from 'lucide-react';
import { Goal } from '../types';
import Card from './common/Card';
import ProgressBar from './common/ProgressBar';
import { CATEGORIES, generateId } from '../constants';
import { motion, AnimatePresence } from 'framer-motion';

interface GoalsViewProps {
  goals: Goal[];
  setGoals: React.Dispatch<React.SetStateAction<Goal[]>>;
  type: 'monthly' | 'yearly';
}

const GoalsView: React.FC<GoalsViewProps> = ({ goals, setGoals, type }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCat, setNewCat] = useState('work');

  const filteredGoals = goals.filter(g => g.type === type);

  const addGoal = () => {
    if (!newTitle.trim()) return;
    const goal: Goal = {
      id: generateId(),
      title: newTitle,
      category: newCat,
      progress: 0,
      completed: false,
      type: type
    };
    setGoals([...goals, goal]);
    setNewTitle('');
    setIsAdding(false);
  };

  const updateProgress = (id: string, current: number) => {
    const next = Math.min(100, current + 10);
    setGoals(prev => prev.map(g => g.id === id ? { ...g, progress: next, completed: next === 100 } : g));
  };

  const deleteGoal = (id: string) => {
    setGoals(prev => prev.filter(g => g.id !== id));
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl lg:text-4xl font-black tracking-tight text-slate-900">{type === 'yearly' ? 'Vision 2025' : 'Monthly Focus'}</h2>
          <p className="text-sm lg:text-base text-slate-500 font-medium">{type === 'yearly' ? 'Major milestones for the year' : 'The next 30 days of growth'}</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="w-full sm:w-auto bg-primary text-white h-touch px-6 py-3 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/20 hover:scale-105 transition-all"
        >
          <Plus size={20} /> Add Goal
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
            <Card className="border-primary border-2">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold">Set New {type === 'yearly' ? 'Milestone' : 'Objective'}</h3>
                <button onClick={() => setIsAdding(false)}><X size={20}/></button>
              </div>
              <div className="flex flex-col gap-4">
                <input 
                  type="text" 
                  value={newTitle} 
                  onChange={e => setNewTitle(e.target.value)}
                  className="h-touch border rounded-xl px-4"
                  placeholder="What is the outcome?"
                />
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map(c => (
                    <button 
                      key={c.id} 
                      onClick={() => setNewCat(c.id)}
                      className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${newCat === c.id ? 'bg-primary text-white border-primary' : 'bg-slate-50 text-slate-400'}`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
                <button 
                  onClick={addGoal}
                  className="bg-primary text-white px-8 h-touch rounded-xl font-bold"
                >
                  Create Goal
                </button>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {CATEGORIES.map(cat => (
          <Card key={cat.id} className="relative overflow-hidden group hover:shadow-xl transition-all border-none">
            <div className={`absolute top-0 left-0 w-full h-1.5 ${cat.color}`} />
            <div className="flex items-center justify-between mb-6">
              <h3 className={`font-black ${cat.textColor} uppercase text-[10px] tracking-widest flex items-center gap-2`}>
                {cat.icon}
                {cat.label}
              </h3>
            </div>
            <div className="space-y-6 min-h-[120px]">
              {filteredGoals.filter(g => g.category === cat.id).map(goal => (
                <div key={goal.id} className="space-y-3 group/goal">
                  <div className="flex justify-between items-end">
                    <span className="text-sm font-bold text-slate-800">{goal.title}</span>
                    <div className="flex gap-2">
                       <button onClick={() => deleteGoal(goal.id)} className="opacity-0 group-hover/goal:opacity-100 text-slate-300 hover:text-red-500 transition-all"><X size={14}/></button>
                       <span className="text-[10px] font-black text-slate-400">{goal.progress}%</span>
                    </div>
                  </div>
                  <div className="cursor-pointer" onClick={() => updateProgress(goal.id, goal.progress)}>
                    <ProgressBar progress={goal.progress} color={cat.color} height="h-2" />
                  </div>
                </div>
              ))}
              {filteredGoals.filter(g => g.category === cat.id).length === 0 && (
                <div className="py-6 text-center">
                   <p className="text-xs text-slate-400 font-medium">No goals set yet</p>
                </div>
              )}
              <button 
                onClick={() => {
                  setNewCat(cat.id);
                  setIsAdding(true);
                }}
                className="w-full py-2.5 text-[10px] font-black text-slate-400 border-2 border-dashed border-slate-100 rounded-2xl hover:border-slate-200 hover:text-slate-500 transition-all uppercase tracking-widest"
              >
                + Set Goal
              </button>
            </div>
          </Card>
        ))}
      </div>

      <Card className="bg-slate-50 border-dashed border-2 border-slate-200 p-6 sm:p-10">
        <h3 className="font-black text-center mb-10 text-slate-400 uppercase tracking-widest flex items-center justify-center gap-3">
          <Star size={18} /> Top 3 Imperatives
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { id: 1, title: 'Master Cloud Architecture', desc: 'Complete professional certification and build production-grade apps.' },
            { id: 2, title: 'Financial Independence', desc: 'Achieve stable passive income through investments and ventures.' },
            { id: 3, title: 'Ironman Triathlon', desc: 'Complete a full distance Ironman under 12 hours. Focus on endurance.' }
          ].map((item) => (
            <div key={item.id} className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm flex flex-col items-center text-center space-y-4 relative group hover:shadow-md transition-all">
              <div className="absolute -top-4 -left-4 w-10 h-10 bg-primary text-white rounded-2xl flex items-center justify-center font-black shadow-lg shadow-primary/30 group-hover:scale-110 transition-transform">{item.id}</div>
              <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                <Target size={28} />
              </div>
              <h4 className="font-bold text-slate-900 leading-tight">{item.title}</h4>
              <p className="text-xs text-slate-500 leading-relaxed font-medium">{item.desc}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default GoalsView;
