
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Plus, 
  Settings, 
  ChevronLeft, 
  ChevronRight, 
  Zap, 
  Award,
  MessageSquare,
  Mic,
  X,
  Send,
  Target,
  Menu
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Task, 
  Habit, 
  Goal, 
  ModuleType, 
  StudySession, 
  Review,
  Message
} from './types';
import { NAV_ITEMS, getTodayString, generateId } from './constants';
import DailyView from './components/DailyView';
import HabitsView from './components/HabitsView';
import GoalsView from './components/GoalsView';
import StudyView from './components/StudyView';
import ReviewView from './components/ReviewView';
import WeeklyView from './components/WeeklyView';
import CalendarSyncView from './components/CalendarSyncView';
import FocusMode from './components/FocusMode';
import { GeminiService, decode, decodeAudioData, createPcmBlob } from './services/gemini';

const App: React.FC = () => {
  const [activeModule, setActiveModule] = useState<ModuleType>('daily');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [subjects, setSubjects] = useState<string[]>(['System Design', 'Guitar', 'Spanish']);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Immersive Focus State
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [focusTask, setFocusTask] = useState<Task | null>(null);

  // AI State
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [chatHistory, setChatHistory] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isAiThinking, setIsAiThinking] = useState(false);

  const gemini = useMemo(() => new GeminiService(), []);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Persistence
  useEffect(() => {
    const savedTasks = localStorage.getItem('lifeflow_tasks');
    const savedHabits = localStorage.getItem('lifeflow_habits');
    const savedGoals = localStorage.getItem('lifeflow_goals');
    const savedSubjects = localStorage.getItem('lifeflow_subjects');
    
    if (savedTasks) setTasks(JSON.parse(savedTasks));
    if (savedHabits) setHabits(JSON.parse(savedHabits));
    if (savedGoals) setGoals(JSON.parse(savedGoals));
    if (savedSubjects) setSubjects(JSON.parse(savedSubjects));
    
    // Initial data if empty
    if (!savedHabits || JSON.parse(savedHabits).length === 0) {
      setHabits([
        { id: 'h1', name: 'Morning Meditation', icon: '🧘', color: '#8b5cf6', streak: 12, history: { [getTodayString()]: false } },
        { id: 'h2', name: 'Drink 2L Water', icon: '💧', color: '#0ea5e9', streak: 5, history: { [getTodayString()]: true } },
        { id: 'h3', name: 'Read 20 Pages', icon: '📚', color: '#10b981', streak: 8, history: { [getTodayString()]: false } }
      ]);
    }

    if (!savedGoals || JSON.parse(savedGoals).length === 0) {
      setGoals([
        { id: 'g1', title: 'Complete Cloud Cert', category: 'work', progress: 45, completed: false, type: 'monthly' },
        { id: 'g2', title: 'Run 100km', category: 'health', progress: 20, completed: false, type: 'monthly' },
        { id: 'g3', title: 'Save $10k', category: 'finance', progress: 60, completed: false, type: 'yearly' }
      ]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('lifeflow_tasks', JSON.stringify(tasks));
    localStorage.setItem('lifeflow_habits', JSON.stringify(habits));
    localStorage.setItem('lifeflow_goals', JSON.stringify(goals));
    localStorage.setItem('lifeflow_subjects', JSON.stringify(subjects));
  }, [tasks, habits, goals, subjects]);

  // Voice logic
  const liveSessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const startVoice = async () => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const inputContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      
      const sessionPromise = gemini.connectLive({
        onopen: () => {
          const source = inputContext.createMediaStreamSource(stream);
          const scriptProcessor = inputContext.createScriptProcessor(4096, 1, 1);
          scriptProcessor.onaudioprocess = (e) => {
            const inputData = e.inputBuffer.getChannelData(0);
            const pcmBlob = createPcmBlob(inputData);
            sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }));
          };
          source.connect(scriptProcessor);
          scriptProcessor.connect(inputContext.destination);
          setIsVoiceActive(true);
        },
        onmessage: async (message) => {
          const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
          if (base64Audio && audioContextRef.current) {
            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, audioContextRef.current.currentTime);
            const audioBuffer = await decodeAudioData(decode(base64Audio), audioContextRef.current, 24000, 1);
            const source = audioContextRef.current.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(audioContextRef.current.destination);
            source.addEventListener('ended', () => audioSourcesRef.current.delete(source));
            source.start(nextStartTimeRef.current);
            nextStartTimeRef.current += audioBuffer.duration;
            audioSourcesRef.current.add(source);
          }
          if (message.serverContent?.interrupted) {
            audioSourcesRef.current.forEach(s => s.stop());
            audioSourcesRef.current.clear();
            nextStartTimeRef.current = 0;
          }
        },
        onerror: (e) => console.error("Live API Error", e),
        onclose: () => setIsVoiceActive(false)
      });
      
      liveSessionRef.current = await sessionPromise;
    } catch (err) {
      console.error("Failed to start voice:", err);
    }
  };

  const stopVoice = () => {
    if (liveSessionRef.current) {
      liveSessionRef.current.close();
      liveSessionRef.current = null;
    }
    setIsVoiceActive(false);
  };

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;
    const userMsg: Message = { role: 'user', text: inputText, timestamp: Date.now() };
    setChatHistory(prev => [...prev, userMsg]);
    setInputText('');
    setIsAiThinking(true);

    const response = await gemini.getChatResponse(inputText);
    const aiMsg: Message = { role: 'model', text: response || "I'm not sure about that.", timestamp: Date.now() };
    setChatHistory(prev => [...prev, aiMsg]);
    setIsAiThinking(false);
  };

  const startFocus = (task: Task | null) => {
    setFocusTask(task);
    setIsFocusMode(true);
  };

  const completeTaskFromFocus = () => {
    if (focusTask) {
      setTasks(prev => prev.map(t => t.id === focusTask.id ? { ...t, completed: true } : t));
    }
  };

  return (
    <div className={`min-h-screen bg-slate-50 flex flex-col lg:flex-row font-sans text-slate-900 overflow-x-hidden ${isMobileMenuOpen ? 'mobile-drawer-open' : ''}`}>
      
      <AnimatePresence>
        {isFocusMode && (
          <FocusMode 
            task={focusTask} 
            onExit={() => setIsFocusMode(false)} 
            onComplete={completeTaskFromFocus}
          />
        )}
      </AnimatePresence>

      {/* Mobile Top Bar */}
      <div className={`lg:hidden flex items-center justify-between p-4 bg-white border-b border-slate-200 z-50 sticky top-0 ${isFocusMode ? 'hidden' : ''}`}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/30">
            <Zap size={18} fill="currentColor" />
          </div>
          <span className="font-black tracking-tighter text-lg">LifeFlow</span>
        </div>
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="w-11 h-11 flex items-center justify-center bg-slate-100 rounded-xl text-slate-700 active:bg-slate-200 transition-colors"
          aria-label="Toggle Menu"
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar Navigation - Drawer on Mobile */}
      <nav className={`
        fixed inset-0 z-40 bg-white p-6 flex flex-col gap-8 transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 lg:w-72 lg:border-r lg:border-slate-200 lg:h-screen lg:overflow-y-auto
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
        ${isFocusMode ? 'hidden lg:flex lg:opacity-0 lg:pointer-events-none' : ''}
      `}>
        <div className="hidden lg:flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary/30">
            <Zap size={24} fill="currentColor" />
          </div>
          <span className="text-xl font-black tracking-tighter text-slate-900">LifeFlow</span>
        </div>

        <div className="flex flex-col gap-1 mt-12 lg:mt-0">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 px-3">Main Menu</p>
          {NAV_ITEMS.map(item => (
            <button 
              key={item.id} 
              onClick={() => {
                setActiveModule(item.id as ModuleType);
                setIsMobileMenuOpen(false);
              }} 
              className={`flex items-center gap-3 px-3 py-4 lg:py-3 rounded-xl font-medium transition-all h-touch lg:h-auto ${activeModule === item.id ? 'bg-primary/10 text-primary shadow-sm' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}
            >
              <item.icon size={20} strokeWidth={activeModule === item.id ? 2.5 : 2} />
              <span className="text-base lg:text-sm">{item.label}</span>
              {activeModule === item.id && <motion.div layoutId="active-pill" className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />}
            </button>
          ))}
        </div>

        <div className="mt-auto space-y-4">
          <button 
            onClick={() => {
              startFocus(null);
              setIsMobileMenuOpen(false);
            }}
            className="w-full flex items-center justify-center gap-3 h-touch lg:h-auto px-4 py-4 rounded-2xl bg-slate-900 text-white font-bold hover:scale-105 active:scale-95 transition-all shadow-xl shadow-slate-900/20"
          >
            <Target size={20} />
            Focus Mode
          </button>

          <div className="bg-gradient-to-tr from-slate-900 to-slate-800 text-white p-4 rounded-2xl border-none shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-400 uppercase">Pro Status</span>
              <div className="bg-yellow-500/20 text-yellow-400 p-1 rounded">
                <Award size={14} />
              </div>
            </div>
            <h4 className="font-bold text-sm mb-2">32 Day Streak! 🔥</h4>
            <div className="w-full bg-white/10 rounded-full h-1.5 mb-1">
              <div className="bg-primary w-3/4 h-full rounded-full" />
            </div>
            <p className="text-[10px] text-slate-400">3 days to next level</p>
          </div>
          
          <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-400 hover:text-slate-900 transition-colors h-touch lg:h-auto">
            <Settings size={18} />
            <span>Settings</span>
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className={`flex-1 p-4 sm:p-6 lg:p-10 overflow-y-auto transition-all ${isFocusMode ? 'opacity-0 pointer-events-none' : 'opacity-100'} ${isMobileMenuOpen ? 'blur-sm lg:blur-none pointer-events-none lg:pointer-events-auto' : ''}`}>
        <div className="max-w-6xl mx-auto pb-24 lg:pb-20">
          <AnimatePresence mode="wait">
            <motion.div 
              key={activeModule} 
              initial={{ opacity: 0, y: 10 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -10 }} 
              transition={{ duration: 0.2 }}
            >
              {activeModule === 'daily' && <DailyView tasks={tasks} setTasks={setTasks} onStartFocus={startFocus} />}
              {activeModule === 'weekly' && <WeeklyView />}
              {activeModule === 'habits' && <HabitsView habits={habits} setHabits={setHabits} />}
              {activeModule === 'study' && <StudyView subjects={subjects} setSubjects={setSubjects} />}
              {activeModule === 'monthly_goals' && <GoalsView goals={goals} setGoals={setGoals} type="monthly" />}
              {activeModule === 'yearly_goals' && <GoalsView goals={goals} setGoals={setGoals} type="yearly" />}
              {activeModule === 'review' && <ReviewView />}
              {activeModule === 'calendar' && <CalendarSyncView />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* AI Floating Assistant - Adjusted for mobile */}
      <div className={`fixed bottom-4 right-4 lg:bottom-6 lg:right-6 flex flex-col items-end gap-3 z-50 transition-opacity ${isFocusMode ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
        <AnimatePresence>
          {isAiOpen && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-[calc(100vw-2rem)] sm:w-[400px] h-[500px] bg-white rounded-3xl shadow-2xl flex flex-col border border-slate-200 overflow-hidden"
            >
              {/* AI Header */}
              <div className="p-4 bg-primary text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                    <Zap size={18} fill="currentColor" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm">LifeFlow AI</h3>
                    <p className="text-[10px] opacity-80">Productivity Coach</p>
                  </div>
                </div>
                <button onClick={() => setIsAiOpen(false)} className="w-9 h-9 flex items-center justify-center hover:bg-white/20 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50" ref={scrollRef}>
                {chatHistory.length === 0 && (
                  <div className="text-center py-10 px-6">
                    <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <MessageSquare size={24} />
                    </div>
                    <p className="text-slate-500 text-sm">Ask me to help you plan your day, suggest habits, or start a study session!</p>
                  </div>
                )}
                {chatHistory.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-primary text-white' : 'bg-white text-slate-700 shadow-sm border border-slate-100'}`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
                {isAiThinking && (
                  <div className="flex justify-start">
                    <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100 flex gap-1">
                      <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 bg-slate-300 rounded-full" />
                      <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 bg-slate-300 rounded-full" />
                      <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 bg-slate-300 rounded-full" />
                    </div>
                  </div>
                )}
              </div>

              {/* Chat Input */}
              <div className="p-4 bg-white border-t border-slate-100 space-y-3">
                <div className="flex gap-2">
                  <button 
                    onClick={isVoiceActive ? stopVoice : startVoice} 
                    className={`w-touch h-touch rounded-full flex items-center justify-center transition-all ${isVoiceActive ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-100 text-slate-500 active:bg-slate-200'}`}
                  >
                    <Mic size={20} />
                  </button>
                  <div className="flex-1 relative">
                    <input 
                      type="text" 
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                      placeholder="Type a message..."
                      className="w-full bg-slate-100 border-none rounded-full px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none h-touch lg:h-auto"
                    />
                    <button 
                      onClick={handleSendMessage}
                      className="absolute right-1 top-1 w-touch h-touch bg-primary text-white rounded-full flex items-center justify-center active:scale-95 transition-all"
                    >
                      <Send size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button 
          onClick={() => setIsAiOpen(!isAiOpen)}
          className={`w-14 h-14 rounded-full shadow-2xl flex items-center justify-center active:scale-90 transition-all ${isAiOpen ? 'bg-white text-primary' : 'bg-primary text-white'}`}
          aria-label="Open AI Assistant"
        >
          {isAiOpen ? <X size={28} /> : <Zap size={28} fill="currentColor" />}
        </button>
      </div>
    </div>
  );
};

export default App;
