export interface Habit {
  id: string;
  categoryId: string;
  title: string;
  description?: string;
  color: string;
  type?: 'binary' | 'quantity' | 'time';
  goal?: number;
  unit?: string;
  step?: number;
  frequency?: string;
  reminderTimes?: string[];
  icon?: string;
  createdAt: string; // ISO string
}

export interface HabitRecord {
  habitId: string;
  date: string; // YYYY-MM-DD
  completed: boolean;
  value?: number;
  duration?: number;
  mood?: number;
  note?: string;
}
