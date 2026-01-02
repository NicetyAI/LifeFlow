
import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { Zap, Heart, Target, TrendingUp, Users, DollarSign, Briefcase } from 'lucide-react';
import Card from './common/Card';

const ReviewView: React.FC = () => {
  const radarData = [
    { subject: 'Health', A: 120, fullMark: 150 },
    { subject: 'Career', A: 98, fullMark: 150 },
    { subject: 'Finance', A: 86, fullMark: 150 },
    { subject: 'Social', A: 99, fullMark: 150 },
    { subject: 'Personal', A: 85, fullMark: 150 },
    { subject: 'Learning', A: 135, fullMark: 150 },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-4xl font-black tracking-tight text-slate-900">Retrospective</h2>
          <p className="text-slate-500 font-medium">Reflect on the past to master the future.</p>
        </div>
        <div className="flex bg-white p-1 rounded-2xl shadow-sm border border-slate-100">
          {['DEC', 'JAN', 'FEB'].map(m => (
            <button key={m} className={`px-4 py-2 rounded-xl text-xs font-black tracking-widest ${m === 'JAN' ? 'bg-primary text-white shadow-md' : 'text-slate-400 hover:text-slate-600'}`}>{m}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="flex flex-col">
          <h3 className="font-bold mb-4 flex items-center gap-2"><TrendingUp size={20} className="text-emerald-500" /> Key Wins</h3>
          <textarea 
            className="flex-1 w-full min-h-[150px] p-6 bg-slate-50 rounded-3xl border-none focus:ring-2 focus:ring-primary/20 transition-all text-sm leading-relaxed font-medium placeholder:text-slate-300" 
            placeholder="What were your biggest victories this month?" 
            defaultValue={"- Successfully transitioned the legacy system to React 18\n- Read 4 books on advanced system design\n- Maintained a 5-day exercise streak for 3 weeks straight"}
          />
        </Card>
        <Card className="flex flex-col">
          <h3 className="font-bold mb-4 flex items-center gap-2"><Zap size={20} className="text-orange-500" /> Critical Lessons</h3>
          <textarea 
            className="flex-1 w-full min-h-[150px] p-6 bg-slate-50 rounded-3xl border-none focus:ring-2 focus:ring-primary/20 transition-all text-sm leading-relaxed font-medium placeholder:text-slate-300" 
            placeholder="What could have gone better?" 
            defaultValue={"- Morning routine felt rushed; need to wake up 15 mins earlier\n- Distractions during deep work blocks were high; need physical barrier\n- Social energy was low; should prioritize 1 meaningful catch-up weekly"}
          />
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 overflow-hidden">
          <h3 className="font-bold mb-8 flex items-center justify-between">
            Life Balance Radar
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Self-Rating: 7.8/10</span>
          </h3>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12, fontWeight: 700 }} />
                <PolarRadiusAxis angle={30} domain={[0, 150]} tick={false} axisLine={false} />
                <Radar
                  name="Current Month"
                  dataKey="A"
                  stroke="#6366f1"
                  strokeWidth={3}
                  fill="#6366f1"
                  fillOpacity={0.15}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <div className="space-y-6">
          {[
            { label: 'Stop Doing', val: 'Checking email first thing in the morning.', color: 'from-red-500 to-rose-600', icon: <Zap size={18} /> },
            { label: 'Start Doing', val: 'Batching all administrative tasks on Friday afternoons.', color: 'from-blue-500 to-indigo-600', icon: <Target size={18} /> },
            { label: 'Keep Doing', val: 'The 10-minute nightly wind-down ritual.', color: 'from-emerald-500 to-green-600', icon: <Heart size={18} /> }
          ].map((item, i) => (
            <Card key={i} className={`bg-gradient-to-br ${item.color} text-white border-none shadow-lg transform hover:-translate-y-1 transition-all cursor-pointer`}>
              <div className="flex items-center gap-2 mb-2 font-black text-[10px] uppercase tracking-widest opacity-80">
                {item.icon}
                {item.label}
              </div>
              <p className="text-sm font-bold leading-relaxed">{item.val}</p>
            </Card>
          ))}
          
          <Card className="bg-slate-900 text-white border-none text-center">
             <h4 className="font-black text-[10px] uppercase tracking-widest text-slate-500 mb-4">Mantra for next month</h4>
             <p className="text-2xl font-serif italic">"Precision over speed. Quality over quantity."</p>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ReviewView;
