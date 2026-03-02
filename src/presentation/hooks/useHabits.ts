import { useState, useEffect, useCallback } from "react";
import { repositories } from "../../app/providers/repositories";
import { HabitUseCases } from "../../application/use-cases/HabitUseCases";
import { Habit, HabitRecord } from "../../domain/entities/Habit";

const API_BASE = import.meta.env.VITE_API_URL || "http://216.57.105.224:5000/api";
const useCases = new HabitUseCases(repositories.habitRepository);

export function useHabits() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [records, setRecords] = useState<HabitRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [h, r] = await Promise.all([
        useCases.getHabits(),
        useCases.getAllRecords()
      ]);
      setHabits(h);
      setRecords(r);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось загрузить данные");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const addHabit = async (habitData: {
    categoryId: string;
    title: string;
    description: string;
    color: string;
    type: 'binary' | 'quantity' | 'time';
    goal: number;
    unit: string;
    step: number;
    icon: string;
    frequency?: string;
    reminderTimes?: string[];
  }) => {
    try {
      const response = await fetch(`${API_BASE}/habits`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
        },
        body: JSON.stringify(habitData)
      });
      
      if (!response.ok) {
        throw new Error('Failed to create habit');
      }
      
      await loadData();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось добавить привычку");
      return false;
    }
  };

  const deleteHabit = async (id: string) => {
    try {
      await useCases.deleteHabit(id);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось удалить привычку");
    }
  };

  const toggleRecord = async (habitId: string, date: string, completed: boolean, value?: number, duration?: number, mood?: number, note?: string) => {
    // Get habit to determine type
    const habit = habits.find(h => h.id === habitId);
    const habitType = (habit as any)?.type || 'binary';
    const habitGoal = (habit as any)?.goal || 1;
    
    // For binary, value is always 1 or 0
    const actualValue = habitType === 'binary' ? (completed ? 1 : 0) : (value || 0);
    
    // Optimistic update
    setRecords(prev => {
      const existing = prev.findIndex(r => r.habitId === habitId && r.date === date);
      if (existing >= 0) {
        const next = [...prev];
        next[existing] = { ...next[existing], completed, value: actualValue };
        return next;
      }
      return [...prev, { habitId, date, completed, value: actualValue }];
    });
    
    try {
      const response = await fetch(`${API_BASE}/records`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
        },
        body: JSON.stringify({ 
          habitId, 
          date, 
          completed,
          value: actualValue,
          duration: duration || 0,
          mood,
          note
        })
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Failed to save record');
      }
      
      return result; // Return result with levelUp and newAchievements
    } catch (err) {
      // Revert on error
      await loadData();
      setError(err instanceof Error ? err.message : "Не удалось сохранить запись");
      return null;
    }
  };

  return { habits, records, loading, error, addHabit, deleteHabit, toggleRecord };
}
