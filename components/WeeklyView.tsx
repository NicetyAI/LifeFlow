
import React, { useState, useEffect } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Trash2, 
  Check, 
  X, 
  Sparkles,
  Edit3,
  Calendar as CalendarIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Card from './common/Card';
import { generateId } from '../constants';

interface WeeklyItem {
  id: string;
  text: string;
  category: 'work' | 'personal' | 'health' | 'urgent';
}

const CATEGORY_STYLES = {
  work: 'bg-indigo-50 text-indigo-600 border-indigo-100',
  personal: 'bg-purple-50 text-purple-600 border-purple-100',
  health: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  urgent: 'bg-rose-50 text-rose-600 border-rose-100'
};

const WeeklyView: React.FC = () => {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const [weeklyItems, setWeeklyItems] = useState<Record<string, WeeklyItem[]>>(() => {
    const saved = localStorage.getItem('lifeflow_weekly_items');
    return saved ? JSON.parse(saved) : {
      'Mon': [
        { id: '1', text: 'Team Alignment', category: 'work' },
        { id: '2', text: 'Design Review', category: 'personal' }
      ],
      'Wed': [
        { id: '3', text: 'Client Kickoff', category: 'work' }
      ]
    };
  });
  
  const [notes, setNotes] = useState(() => 
    localStorage.getItem('lifeflow_weekly_notes') || 
    "Think about the Q1 strategy. Focus on expansion. Mention the new hiring plan during the sync."
  );

  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [addingToDay, setAddingToDay] = useState<string | null>(null);
  const [newItemText, setNewItemText] = useState('');
  const [newItemCategory, setNewItemCategory] = useState<WeeklyItem['category']>('work');
  const [isPlanning, setIsPlanning] = useState(false);

  useEffect(() => {
    localStorage.setItem('lifeflow_weekly_items', JSON.stringify(weeklyItems));
  }, [weeklyItems]);

  useEffect(() => {
    localStorage.setItem('lifeflow_weekly_notes', notes);
  }, [notes]);

  const addItem = (day: string) => {
    if (!newItemText.trim()) return;
    const item: WeeklyItem = {
      id: generateId(),
      text: newItemText,
      category: newItemCategory
    };
    setWeeklyItems(prev => ({
      ...prev,
      [day]: [...(prev[day] || []), item]
    }));
    setNewItemText('');
    setAddingToDay(null);
  };

  const removeItem = (day: string, id: string) => {
    setWeeklyItems(prev => ({
      ...prev,
      [day]: prev[day].filter(item => item.id !== id)
    }));
  };

  const currentDayIndex = new Date().getDay(); // 0 is Sun, 1-6 is Mon-Sat
  // Adjust to Mon-Sun (0-6)
  const todayName = days[(currentDayIndex === 0 ? 6 : currentDayIndex - 1)];

  const simulatePlanWeek = () => {
    setIsPlanning(true);
    setTimeout(() => {
      setIsPlanning(false);
      // Mock AI suggestion
      const aiNote = "Focus for this week: Q1 Growth & Stakeholder Alignment. Prioritize the roadmap session on Wednesday.";
      setNotes(aiNote);
    }, 1500);
  };

  return (
    <div className="space-y-6 lg:space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl lg:text-4xl font-black tracking-tight text-slate-900">Weekly Pulse</h2>
          <p className="text-sm lg:text-base text-slate-500 font-medium">Coordinate your major moves for the week.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100 items-center gap-2">
            <button className="p-1.5 hover:bg-slate-50 rounded-full text-slate-400 hover:text-slate-600 transition-colors"><ChevronLeft size={18} /></button>
            <span className="font-bold text-xs lg:text-sm whitespace-nowrap">Jan 19 - 25</span>
            <button className="p-1.5 hover:bg-slate-50 rounded-full text-slate-400 hover:text-slate-600 transition-colors"><ChevronRight size={18} /></button>
          </div>
          <button 
            onClick={simulatePlanWeek}
            disabled={isPlanning}
            className="bg-primary text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
          >
            {isPlanning ? <span className="animate-spin text-lg">◌</span> : <Sparkles size={18} />}
            Plan Week
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {days.map((day, idx) => {
          const isToday = day === todayName;
          const items = weeklyItems[day] || [];
          
          return (
            <Card 
              key={day} 
              className={`min-h-[280px] flex flex-col group transition-all border-2 ${isToday ? 'border-primary/20 bg-primary/[0.02]' : 'border-transparent shadow-md hover:border-slate-200'}`}
            >
              <div className="flex items-center justify-between mb-4 border-b border-slate-50 pb-3">
                <div className="flex items-center gap-2">
                  <h3 className={`font-black uppercase text-xs tracking-widest ${isToday ? 'text-primary' : 'text-slate-900'}`}>{day}</h3>
                  {isToday && <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />}
                </div>
                <span className="text-[10px] text-slate-400 font-black">JAN {19 + idx}</span>
              </div>
              
              <div className="flex-1 space-y-2">
                <AnimatePresence>
                  {items.map(item => (
                    <motion.div 
                      initial={{ opacity: 0, x: -5 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      key={item.id} 
                      className={`relative group/item flex items-center justify-between p-2.5 rounded-xl border ${CATEGORY_STYLES[item.category]}`}
                    >
                      <span className="text-[10px] font-black uppercase tracking-widest truncate pr-4">{item.text}</span>
                      <button 
                        onClick={() => removeItem(day, item.id)}
                        className="opacity-0 group-hover/item:opacity-100 p-1 hover:bg-white/50 rounded-lg transition-all"
                      >
                        <Trash2 size={12} />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {addingToDay === day ? (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-2 pt-2"
                  >
                    <input 
                      autoFocus
                      type="text"
                      value={newItemText}
                      onChange={e => setNewItemText(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && addItem(day)}
                      placeholder="Goal..."
                      className="w-full p-2 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:border-primary transition-all"
                    />
                    <div className="flex gap-1">
                      {(['work', 'personal', 'urgent'] as const).map(cat => (
                        <button
                          key={cat}
                          onClick={() => setNewItemCategory(cat)}
                          className={`flex-1 py-1 rounded-lg text-[8px] font-black uppercase border transition-all ${newItemCategory === cat ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-400 border-slate-100'}`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-2 pt-1">
                      <button onClick={() => addItem(day)} className="flex-1 bg-primary text-white py-2 rounded-xl text-[10px] font-bold">Add</button>
                      <button onClick={() => setAddingToDay(null)} className="p-2 bg-slate-100 text-slate-500 rounded-xl"><X size={14} /></button>
                    </div>
                  </motion.div>
                ) : (
                  <button 
                    onClick={() => {
                      setAddingToDay(day);
                      setNewItemText('');
                    }}
                    className="w-full py-3 mt-2 border-2 border-dashed border-slate-200 rounded-2xl text-[10px] font-black text-slate-500 uppercase tracking-widest hover:border-primary/50 hover:text-primary hover:bg-primary/5 transition-all flex items-center justify-center gap-2"
                  >
                    <Plus size={14} /> Add Move
                  </button>
                )}
              </div>
            </Card>
          );
        })}

        {/* Notes Card */}
        <Card className="min-h-[280px] flex flex-col bg-slate-900 text-white border-none shadow-2xl relative overflow-hidden group">
           <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-primary/30 transition-all duration-700" />
           <div className="relative z-10 flex flex-col h-full">
             <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-3">
               <h3 className="font-black text-white uppercase text-xs tracking-widest flex items-center gap-2">
                 <Edit3 size={14} className="text-primary" />
                 Strategic Notes
               </h3>
             </div>
             
             {isEditingNotes ? (
               <div className="flex-1 flex flex-col gap-2">
                 <textarea 
                   autoFocus
                   value={notes}
                   onChange={e => setNotes(e.target.value)}
                   className="flex-1 w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white outline-none focus:border-primary transition-all resize-none font-medium leading-relaxed"
                 />
                 <button 
                   onClick={() => setIsEditingNotes(false)}
                   className="w-full py-2 bg-primary text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-primary/20"
                 >
                   Save Notes
                 </button>
               </div>
             ) : (
               <>
                 <p className="text-xs text-slate-300 font-medium italic leading-relaxed flex-1 py-2">
                   {notes}
                 </p>
                 <button 
                   onClick={() => setIsEditingNotes(true)}
                   className="w-full py-2.5 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2"
                 >
                   <Edit3 size={12} />
                   Edit Notes
                 </button>
               </>
             )}
           </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-indigo-500 to-indigo-600 text-white border-none shadow-xl flex items-center gap-6 p-8">
           <div className="w-16 h-16 bg-white/10 rounded-3xl flex items-center justify-center backdrop-blur-sm">
              <CalendarIcon size={32} />
           </div>
           <div>
              <h4 className="text-lg font-black leading-tight mb-1">Weekly Focus</h4>
              <p className="text-xs font-medium text-indigo-100 opacity-90">Momentum is built through small wins. Keep the flow steady.</p>
           </div>
        </Card>
        
        <div className="lg:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-4">
           {[
             { label: 'Moves', val: Object.values(weeklyItems).flat().length, icon: '🚀' },
             { label: 'Streak', val: '12d', icon: '🔥' },
             { label: 'Energy', val: 'High', icon: '⚡' },
             { label: 'Focus', val: 'Deep', icon: '🧠' }
           ].map((stat, i) => (
             <Card key={i} className="flex flex-col items-center justify-center text-center p-4 border-none shadow-sm hover:shadow-md transition-all">
                <span className="text-xl mb-1">{stat.icon}</span>
                <span className="text-lg font-black text-slate-900">{stat.val}</span>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</span>
             </Card>
           ))}
        </div>
      </div>
    </div>
  );
};

export default WeeklyView;
