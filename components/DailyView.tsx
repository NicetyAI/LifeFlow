
import React, { useState, useMemo, useRef } from 'react';
import { 
  CheckCircle2, 
  Plus, 
  ChevronLeft, 
  ChevronRight, 
  Sun, 
  Coffee, 
  Moon, 
  Star, 
  Zap,
  MoreVertical,
  Trash2,
  Target,
  RefreshCw,
  Filter,
  ArrowUpDown,
  Circle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Task } from '../types';
import { generateId, getTodayString } from '../constants';
import Card from './common/Card';

interface DailyViewProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  onStartFocus?: (task: Task) => void;
}

const DailyView: React.FC<DailyViewProps> = ({ tasks, setTasks, onStartFocus }) => {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [filterPriority, setFilterPriority] = useState<'all' | 'low' | 'medium' | 'high'>('all');
  const [isSortedByPriority, setIsSortedByPriority] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const addTask = () => {
    const trimmedTitle = newTaskTitle.trim();
    if (!trimmedTitle) return;
    
    const newTask: Task = {
      id: generateId(),
      title: trimmedTitle,
      completed: false,
      priority: newTaskPriority,
      category: 'personal',
      date: getTodayString()
    };
    
    // Use functional update to ensure we always have the latest state
    setTasks(prev => [newTask, ...prev]);
    setNewTaskTitle('');
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const changePriority = (id: string, current: 'low' | 'medium' | 'high') => {
    const next: Record<string, 'low' | 'medium' | 'high'> = { low: 'medium', medium: 'high', high: 'low' };
    setTasks(prev => prev.map(t => t.id === id ? { ...t, priority: next[current] } : t));
  };

  const priorityColors = {
    high: 'text-rose-500 bg-rose-500',
    medium: 'text-amber-500 bg-amber-500',
    low: 'text-blue-500 bg-blue-500'
  };

  const filteredAndSortedTasks = useMemo(() => {
    let result = tasks.filter(t => filterPriority === 'all' || t.priority === filterPriority);
    
    if (isSortedByPriority) {
      const priorityWeight = { high: 3, medium: 2, low: 1 };
      result = [...result].sort((a, b) => priorityWeight[b.priority] - priorityWeight[a.priority]);
    }
    
    return result;
  }, [tasks, filterPriority, isSortedByPriority]);

  const focusInput = () => {
    inputRef.current?.focus();
    inputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="space-y-6 lg:space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl lg:text-4xl font-black tracking-tight text-slate-900">Today's Flow</h2>
          <p className="text-sm lg:text-base text-slate-500 font-medium">Monday, Jan 20, 2025</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={focusInput}
            className="hidden sm:flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-2xl font-bold shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all text-sm"
          >
            <Plus size={18} /> New Task
          </button>
          <div className="flex items-center justify-between md:justify-end gap-3 bg-white px-4 py-2 rounded-full shadow-sm border border-slate-100">
            <div className="flex items-center gap-1">
              <button className="w-9 h-9 flex items-center justify-center hover:bg-slate-100 rounded-full transition-colors active:scale-90"><ChevronLeft size={18} /></button>
              <span className="font-bold text-sm px-2">Jan 20</span>
              <button className="w-9 h-9 flex items-center justify-center hover:bg-slate-100 rounded-full transition-colors active:scale-90"><ChevronRight size={18} /></button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        {/* Time Blocks */}
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: 'Morning', icon: <Sun size={18} className="text-orange-500" />, color: 'bg-orange-400', theme: 'bg-orange-50 text-orange-700', content: 'Strategy Session' },
              { label: 'Afternoon', icon: <Coffee size={18} className="text-blue-500" />, color: 'bg-blue-400', theme: 'bg-blue-50 text-blue-700', content: 'Design Sync' },
              { label: 'Evening', icon: <Moon size={18} className="text-purple-500" />, color: 'bg-purple-400', theme: 'bg-purple-50 text-purple-700', content: 'Gym & Reflect' }
            ].map((period, i) => (
              <Card key={period.label} className="relative overflow-hidden group border-none shadow-md hover:shadow-lg transition-all cursor-pointer h-touch sm:h-auto">
                <div className={`absolute top-0 left-0 w-1.5 h-full ${period.color}`} />
                <div className="flex items-center justify-between mb-2 sm:mb-3">
                  <h3 className="font-bold flex items-center gap-2 text-slate-800 text-sm lg:text-base">
                    {period.icon}
                    {period.label}
                  </h3>
                </div>
                <div className="space-y-2">
                  <div className={`p-2 rounded-xl text-[11px] lg:text-xs font-semibold ${period.theme}`}>
                    {period.content}
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <Card className="px-4 py-6 sm:p-6 lg:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
              <h3 className="font-bold text-lg lg:text-xl flex items-center gap-3">
                <CheckCircle2 size={24} className="text-primary" />
                Essential Tasks
              </h3>
              <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 no-scrollbar">
                <div className="flex bg-slate-100 p-1 rounded-xl">
                  {(['all', 'high', 'medium', 'low'] as const).map(p => (
                    <button
                      key={p}
                      onClick={() => setFilterPriority(p)}
                      className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${filterPriority === p ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
                <button 
                  onClick={() => setIsSortedByPriority(!isSortedByPriority)}
                  className={`p-2 rounded-xl border transition-all ${isSortedByPriority ? 'bg-primary/10 border-primary text-primary' : 'border-slate-100 text-slate-400'}`}
                  title="Sort by Priority"
                >
                  <ArrowUpDown size={16} />
                </button>
              </div>
            </div>
            
            <div className="space-y-3">
              <AnimatePresence>
                {filteredAndSortedTasks.map(task => (
                  <motion.div 
                    layout 
                    key={task.id} 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className={`flex items-center gap-3 sm:gap-4 p-4 rounded-2xl border group transition-all h-touch sm:h-auto ${task.completed ? 'bg-slate-50 border-slate-100' : 'bg-white border-slate-100 active:border-primary/30 shadow-sm'}`}
                  >
                    <button 
                      onClick={() => toggleTask(task.id)} 
                      className={`w-touch h-touch sm:w-8 sm:h-8 rounded-xl border-2 flex items-center justify-center transition-all ${task.completed ? 'bg-primary border-primary text-white' : 'border-slate-200 active:border-primary'}`}
                      aria-label="Toggle task"
                    >
                      {task.completed && <CheckCircle2 size={16} />}
                    </button>
                    
                    <div className="flex flex-col flex-1">
                      <span className={`text-sm lg:text-base font-medium ${task.completed ? 'line-through text-slate-400' : 'text-slate-700'}`}>{task.title}</span>
                      <div className="flex items-center gap-2 mt-1">
                        <button 
                          onClick={() => changePriority(task.id, task.priority)}
                          className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider transition-all ${priorityColors[task.priority].split(' ')[0]} bg-opacity-10`}
                        >
                          <div className={`w-1.5 h-1.5 rounded-full ${priorityColors[task.priority].split(' ')[1]}`} />
                          {task.priority}
                        </button>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-1 sm:opacity-0 group-hover:opacity-100 transition-all">
                      {!task.completed && onStartFocus && (
                        <button 
                          onClick={() => onStartFocus(task)}
                          className="w-touch h-touch flex items-center justify-center text-primary hover:bg-primary/5 rounded-xl transition-all"
                          aria-label="Focus on task"
                        >
                          <Target size={20} />
                        </button>
                      )}
                      <button 
                        onClick={() => deleteTask(task.id)} 
                        className="w-touch h-touch flex items-center justify-center text-slate-300 hover:text-red-500 active:text-red-600 transition-all"
                        aria-label="Delete task"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              
              <div className="flex flex-col gap-3 pt-6 border-t border-slate-50 mt-4">
                <div className="flex gap-2">
                  {(['low', 'medium', 'high'] as const).map(p => (
                    <button
                      key={p}
                      onClick={() => setNewTaskPriority(p)}
                      className={`flex-1 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border-2 transition-all ${newTaskPriority === p ? 'border-primary bg-primary/5 text-primary' : 'border-slate-100 text-slate-400'}`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <input 
                    ref={inputRef}
                    type="text" 
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addTask()}
                    placeholder="Capture your next priority..." 
                    className="w-full pl-6 pr-16 py-4 rounded-2xl border-2 border-slate-100 bg-slate-50 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all outline-none text-sm lg:text-base font-medium h-touch lg:h-auto"
                  />
                  <button 
                    onClick={addTask}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-touch h-touch bg-primary text-white rounded-xl flex items-center justify-center active:scale-90 transition-all shadow-lg shadow-primary/20 z-10"
                    aria-label="Create Task"
                  >
                    <Plus size={24} />
                  </button>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Sidebar Info - Stacked on Mobile */}
        <div className="space-y-6 lg:space-y-8">
          <Card className="bg-gradient-to-br from-indigo-500 to-primary text-white border-none shadow-xl shadow-primary/20 p-6 lg:p-8">
            <h3 className="font-bold text-lg mb-3 flex items-center gap-2"><Star size={20} fill="currentColor" /> Main Objective</h3>
            <p className="text-sm font-medium leading-relaxed opacity-95">Complete the 2025 strategic roadmap and secure stakeholder buy-in for Q1.</p>
          </Card>

          <Card className="bg-slate-900 text-white border-none shadow-2xl overflow-hidden relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-16 -mt-16" />
            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3">Daily Wisdom</h3>
            <p className="italic text-lg lg:text-xl font-serif leading-relaxed text-white">"Productivity is never an accident. It is always the result of commitment."</p>
            <p className="text-xs mt-4 text-slate-500 font-bold uppercase tracking-widest">— PAUL J. MEYER</p>
          </Card>

          <Card className="hidden sm:block">
            <h3 className="font-bold mb-4 flex items-center gap-2 text-slate-800"><Zap size={20} className="text-yellow-500" /> Coming Up</h3>
            <ul className="space-y-4">
              {[
                { label: 'Weekly Review', time: 'Tomorrow 9:00' },
                { label: 'Client Kickoff', time: 'Wednesday 14:00' }
              ].map((item, i) => (
                <li key={i} className="flex flex-col gap-1 border-l-2 border-slate-100 pl-4">
                  <span className="text-sm font-bold text-slate-700">{item.label}</span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{item.time}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DailyView;
