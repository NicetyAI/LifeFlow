
import React, { useState } from 'react';
import { Flame, Plus, CheckCircle2, TrendingUp, Award, X } from 'lucide-react';
import { Habit } from '../types';
import Card from './common/Card';
import { getTodayString, generateId } from '../constants';
import { motion, AnimatePresence } from 'framer-motion';

interface HabitsViewProps {
  habits: Habit[];
  setHabits: React.Dispatch<React.SetStateAction<Habit[]>>;
}

const HabitsView: React.FC<HabitsViewProps> = ({ habits, setHabits }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newIcon, setNewIcon] = useState('✨');
  
  const toggleHabit = (id: string, date: string) => {
    setHabits(prev => prev.map(h => {
      if (h.id === id) {
        const current = !!h.history[date];
        const newHistory = { ...h.history, [date]: !current };
        
        // Simple streak calculation: count consecutive completions backwards from today
        let streak = 0;
        let d = new Date();
        while (true) {
          const dStr = d.toISOString().split('T')[0];
          if (newHistory[dStr]) {
            streak++;
            d.setDate(d.getDate() - 1);
          } else {
            break;
          }
        }

        return {
          ...h,
          history: newHistory,
          streak: streak
        };
      }
      return h;
    }));
  };

  const addHabit = () => {
    if (!newName.trim()) return;
    const habit: Habit = {
      id: generateId(),
      name: newName,
      icon: newIcon,
      color: '#6366f1',
      streak: 0,
      history: {}
    };
    setHabits([...habits, habit]);
    setNewName('');
    setIsAdding(false);
  };

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split('T')[0];
  });

  return (
    <div className="space-y-6 lg:space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl lg:text-4xl font-black tracking-tight text-slate-900">Consistency</h2>
          <p className="text-sm lg:text-base text-slate-500 font-medium">Build routines that last a lifetime.</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="w-full sm:w-auto bg-primary text-white h-touch px-6 py-3 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/20 active:scale-95 transition-all"
        >
          <Plus size={20} /> New Habit
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card className="border-primary border-2">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold">Add Ritual</h3>
                <button onClick={() => setIsAdding(false)}><X size={20}/></button>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <input 
                  type="text" 
                  value={newIcon} 
                  onChange={e => setNewIcon(e.target.value)}
                  className="w-16 h-touch border rounded-xl text-center text-xl"
                  placeholder="Emoji"
                />
                <input 
                  type="text" 
                  value={newName} 
                  onChange={e => setNewName(e.target.value)}
                  className="flex-1 h-touch border rounded-xl px-4"
                  placeholder="Habit name..."
                />
                <button 
                  onClick={addHabit}
                  className="bg-primary text-white px-8 h-touch rounded-xl font-bold"
                >
                  Save
                </button>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <Card className="p-0 border-none shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="p-6 font-black text-slate-400 text-[10px] uppercase tracking-widest sticky left-0 bg-white z-10">Ritual</th>
                {weekDays.map(date => {
                  const d = new Date(date);
                  const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
                  return (
                    <th key={date} className="p-6 text-center font-black text-slate-400 text-[10px] uppercase tracking-widest">
                      {dayName}
                    </th>
                  );
                })}
                <th className="p-6 text-right font-black text-slate-400 text-[10px] uppercase tracking-widest">Streak</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {habits.map(habit => (
                <tr key={habit.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="p-4 sm:p-6 sticky left-0 bg-white group-hover:bg-slate-50 z-10">
                    <div className="flex items-center gap-3 sm:gap-4">
                      <span className="text-xl sm:text-2xl bg-slate-100 w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center rounded-2xl group-hover:bg-white group-hover:shadow-sm transition-all">{habit.icon}</span>
                      <span className="font-bold text-slate-700 text-sm sm:text-base whitespace-nowrap">{habit.name}</span>
                    </div>
                  </td>
                  {weekDays.map(date => (
                    <td key={date} className="p-2 sm:p-4 text-center">
                      <button 
                        onClick={() => toggleHabit(habit.id, date)} 
                        className={`w-11 h-11 sm:w-12 sm:h-12 mx-auto rounded-2xl flex items-center justify-center transition-all active:scale-90 ${habit.history[date] ? 'bg-primary/20 text-primary shadow-inner scale-105' : 'bg-slate-100 text-transparent active:bg-slate-200 active:text-slate-300'}`}
                        aria-label="Toggle habit"
                      >
                        <CheckCircle2 size={24} />
                      </button>
                    </td>
                  ))}
                  <td className="p-4 sm:p-6 text-right">
                    <div className="flex items-center justify-end gap-1.5 text-orange-500 font-black text-lg sm:text-xl">
                      <Flame size={18} fill="currentColor" />
                      {habit.streak}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-primary/5 flex items-center justify-between border-none p-6">
          <div>
            <p className="text-[10px] text-primary font-black uppercase tracking-widest mb-1">Consistency Score</p>
            <h4 className="text-2xl lg:text-3xl font-black text-primary">87%</h4>
          </div>
          <div className="h-12 w-12 lg:h-14 lg:w-14 bg-white rounded-2xl flex items-center justify-center text-primary shadow-sm">
            <TrendingUp size={24} />
          </div>
        </Card>
        <Card className="bg-emerald-50 flex items-center justify-between border-none p-6">
          <div>
            <p className="text-[10px] text-emerald-600 font-black uppercase tracking-widest mb-1">Perfect Days</p>
            <h4 className="text-2xl lg:text-3xl font-black text-emerald-600">5</h4>
          </div>
          <div className="h-12 w-12 lg:h-14 lg:w-14 bg-white rounded-2xl flex items-center justify-center text-emerald-600 shadow-sm">
            <Award size={24} />
          </div>
        </Card>
        <Card className="sm:col-span-2 bg-slate-900 text-white border-none flex items-center gap-4 lg:gap-6 p-6">
           <div className="flex-1">
             <h4 className="text-base lg:text-lg font-bold mb-1">Habit Power</h4>
             <p className="text-[11px] lg:text-xs text-slate-400 leading-relaxed">Daily choices shape your future identity. Consistency is king.</p>
           </div>
           <div className="w-16 h-16 lg:w-20 lg:h-20 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
             <div className="w-10 h-10 lg:w-12 lg:h-12 bg-primary/40 rounded-full flex items-center justify-center">
               <div className="w-5 h-5 lg:w-6 lg:h-6 bg-primary rounded-full animate-pulse" />
             </div>
           </div>
        </Card>
      </div>
    </div>
  );
};

export default HabitsView;
