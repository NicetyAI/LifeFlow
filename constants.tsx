
import React from 'react';
import { 
  Calendar, 
  Clock, 
  Flame, 
  BookOpen, 
  TrendingUp, 
  Target, 
  BarChart3,
  Briefcase,
  User,
  Heart,
  DollarSign,
  GraduationCap,
  Users,
  CalendarDays
} from 'lucide-react';

export const CATEGORIES = [
  { id: 'work', label: 'Work', color: 'bg-blue-400', textColor: 'text-blue-500', icon: <Briefcase size={14} /> },
  { id: 'personal', label: 'Personal', color: 'bg-purple-400', textColor: 'text-purple-500', icon: <User size={14} /> },
  { id: 'health', label: 'Health', color: 'bg-green-400', textColor: 'text-green-500', icon: <Heart size={14} /> },
  { id: 'finance', label: 'Finance', color: 'bg-orange-400', textColor: 'text-orange-500', icon: <DollarSign size={14} /> },
  { id: 'learning', label: 'Learning', color: 'bg-cyan-400', textColor: 'text-cyan-500', icon: <GraduationCap size={14} /> },
  { id: 'relationships', label: 'Relationships', color: 'bg-pink-400', textColor: 'text-pink-500', icon: <Users size={14} /> }
];

export const NAV_ITEMS = [
  { id: 'daily', label: 'Daily', icon: Calendar },
  { id: 'weekly', label: 'Weekly', icon: Clock },
  { id: 'habits', label: 'Habits', icon: Flame },
  { id: 'calendar', label: 'Sync', icon: CalendarDays },
  { id: 'study', label: 'Study', icon: BookOpen },
  { id: 'monthly_goals', label: 'Monthly', icon: TrendingUp },
  { id: 'yearly_goals', label: 'Goals', icon: Target },
  { id: 'review', label: 'Review', icon: BarChart3 }
];

export const getTodayString = () => new Date().toISOString().split('T')[0];
export const generateId = () => Math.random().toString(36).substr(2, 9);
