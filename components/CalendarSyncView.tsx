
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CalendarDays, RefreshCw, Check, AlertCircle, ExternalLink, ShieldCheck, ChevronRight, Mail, Globe } from 'lucide-react';
import Card from './common/Card';

const CalendarSyncView: React.FC = () => {
  const [syncing, setSyncing] = useState(false);
  const [connectedServices, setConnectedServices] = useState({
    google: false,
    outlook: false
  });

  const handleSync = () => {
    setSyncing(true);
    setTimeout(() => {
      setSyncing(false);
    }, 2000);
  };

  const toggleConnection = (service: 'google' | 'outlook') => {
    setConnectedServices(prev => ({ ...prev, [service]: !prev[service] }));
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-4xl font-black tracking-tight text-slate-900">Ecosystem Sync</h2>
          <p className="text-slate-500 font-medium">Bridge your LifeFlow with external platforms.</p>
        </div>
        <button 
          onClick={handleSync}
          disabled={syncing || (!connectedServices.google && !connectedServices.outlook)}
          className={`px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg transition-all ${syncing ? 'bg-slate-100 text-slate-400' : 'bg-primary text-white shadow-primary/20 hover:scale-105 active:scale-95'}`}
        >
          <RefreshCw size={20} className={syncing ? 'animate-spin' : ''} />
          {syncing ? 'Syncing...' : 'Sync Now'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-8">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-3">
              <ShieldCheck size={24} className="text-emerald-500" />
              Connected Accounts
            </h3>
            
            <div className="space-y-4">
              {[
                { 
                  id: 'google', 
                  name: 'Google Calendar', 
                  icon: <Globe size={24} className="text-blue-500" />,
                  desc: 'Sync events, tasks, and Google Meet schedules.',
                  color: 'bg-blue-50'
                },
                { 
                  id: 'outlook', 
                  name: 'Microsoft Outlook', 
                  icon: <Mail size={24} className="text-indigo-500" />,
                  desc: 'Integration for Outlook calendar and Microsoft Teams.',
                  color: 'bg-indigo-50'
                }
              ].map((service) => (
                <div 
                  key={service.id} 
                  className={`p-6 rounded-3xl border transition-all flex items-center gap-6 ${connectedServices[service.id as keyof typeof connectedServices] ? 'bg-white border-primary shadow-md' : 'bg-slate-50 border-slate-100 opacity-70'}`}
                >
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${service.color}`}>
                    {service.icon}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-slate-900">{service.name}</h4>
                    <p className="text-xs text-slate-500 font-medium mt-1">{service.desc}</p>
                  </div>
                  <button 
                    onClick={() => toggleConnection(service.id as any)}
                    className={`px-6 py-2.5 rounded-xl font-bold text-xs transition-all ${connectedServices[service.id as keyof typeof connectedServices] ? 'bg-red-50 text-red-500 hover:bg-red-100' : 'bg-primary text-white hover:bg-primary-600'}`}
                  >
                    {connectedServices[service.id as keyof typeof connectedServices] ? 'Disconnect' : 'Connect'}
                  </button>
                </div>
              ))}
            </div>
          </Card>

          <Card className="bg-slate-900 text-white border-none p-8 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-48 h-48 bg-primary/10 rounded-full blur-[80px] -mr-24 -mt-24" />
            <div className="relative z-10">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2 text-primary">
                <AlertCircle size={20} />
                Bidirectional Sync Status
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Incoming Data</p>
                  <ul className="space-y-3">
                    <li className="flex items-center gap-3 text-sm">
                      <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500">
                        <Check size={12} strokeWidth={3} />
                      </div>
                      External meetings added to Flow
                    </li>
                    <li className="flex items-center gap-3 text-sm">
                      <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500">
                        <Check size={12} strokeWidth={3} />
                      </div>
                      Updates to events mirrored
                    </li>
                  </ul>
                </div>
                <div className="space-y-4">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Outgoing Data</p>
                  <ul className="space-y-3">
                    <li className="flex items-center gap-3 text-sm">
                      <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500">
                        <Check size={12} strokeWidth={3} />
                      </div>
                      Priority tasks exported as Blocks
                    </li>
                    <li className="flex items-center gap-3 text-sm">
                      <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500">
                        <Check size={12} strokeWidth={3} />
                      </div>
                      Study sessions marked as busy
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <h3 className="font-black text-[10px] uppercase tracking-widest text-slate-400 mb-6">Recent Activity</h3>
            <div className="space-y-6">
              {[
                { label: 'Imported', val: 'Product Sync (Google)', time: '10m ago' },
                { label: 'Exported', val: 'Ironman Training (Flow)', time: '2h ago' },
                { label: 'Updated', val: 'Deep Work Block (Google)', time: '4h ago' }
              ].map((item, i) => (
                <div key={i} className="flex gap-4 group cursor-pointer">
                  <div className="w-1 h-8 bg-slate-100 group-hover:bg-primary transition-all rounded-full" />
                  <div>
                    <p className="text-[10px] font-black uppercase text-primary tracking-widest">{item.label}</p>
                    <p className="text-sm font-bold text-slate-700">{item.val}</p>
                    <p className="text-[10px] font-medium text-slate-400">{item.time}</p>
                  </div>
                  <ChevronRight size={14} className="ml-auto text-slate-300 self-center" />
                </div>
              ))}
            </div>
            <button className="w-full mt-8 py-3 bg-slate-50 hover:bg-slate-100 rounded-xl text-xs font-bold text-slate-600 flex items-center justify-center gap-2 transition-all">
              View Audit Log
              <ExternalLink size={14} />
            </button>
          </Card>

          <Card className="bg-primary/5 border-none">
             <h4 className="font-bold text-primary mb-3">Sync Intelligence</h4>
             <p className="text-xs font-medium text-slate-600 leading-relaxed italic">"LifeFlow AI automatically handles time zone conflicts and ensures no double-booking across your synced calendars."</p>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CalendarSyncView;
