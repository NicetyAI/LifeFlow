
export type ModuleType = 'daily' | 'weekly' | 'habits' | 'study' | 'monthly_goals' | 'yearly_goals' | 'review' | 'analytics' | 'calendar';

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  category: string;
  time?: string;
  date: string; // YYYY-MM-DD
  externalId?: string; // For calendar sync
}

export interface Habit {
  id: string;
  name: string;
  icon: string;
  color: string;
  streak: number;
  history: Record<string, boolean>; // date string key
}

export interface Goal {
  id: string;
  title: string;
  category: string;
  progress: number;
  completed: boolean;
  type: 'monthly' | 'yearly';
}

export interface StudySession {
  id: string;
  subject: string;
  tasks: string[];
  minutesFocused: number;
  date: string;
}

export interface Review {
  month: string;
  wins: string;
  challenges: string;
  ratings: Record<string, number>;
}

export interface Message {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  source: 'google' | 'outlook' | 'lifeflow';
}
