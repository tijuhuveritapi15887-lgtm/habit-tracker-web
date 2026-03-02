import { HabitRepository } from "../../application/ports/HabitRepository";
import { Habit, HabitRecord } from "../../domain/entities/Habit";

const API_BASE = import.meta.env.VITE_API_URL || "http://216.57.105.224:5000/api";

const getAuthHeaders = () => {
  const token = localStorage.getItem('auth_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
};

export class ApiHabitRepository implements HabitRepository {
  async getHabits(): Promise<Habit[]> {
    try {
      const response = await fetch(`${API_BASE}/habits`, {
        headers: getAuthHeaders()
      });
      if (!response.ok) throw new Error('Failed to fetch habits');
      return await response.json();
    } catch (error) {
      console.error('Error fetching habits:', error);
      return [];
    }
  }

  async saveHabit(habit: Habit): Promise<void> {
    try {
      const response = await fetch(`${API_BASE}/habits`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(habit)
      });
      if (!response.ok) throw new Error('Failed to save habit');
    } catch (error) {
      console.error('Error saving habit:', error);
      throw error;
    }
  }

  async deleteHabit(id: string): Promise<void> {
    try {
      const response = await fetch(`${API_BASE}/habits/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (!response.ok) throw new Error('Failed to delete habit');
    } catch (error) {
      console.error('Error deleting habit:', error);
      throw error;
    }
  }

  async getRecords(habitId: string, startDate: string, endDate: string): Promise<HabitRecord[]> {
    try {
      const response = await fetch(`${API_BASE}/records`, {
        headers: getAuthHeaders()
      });
      if (!response.ok) throw new Error('Failed to fetch records');
      const allRecords: HabitRecord[] = await response.json();
      return allRecords.filter(r => 
        r.habitId === habitId && 
        r.date >= startDate && 
        r.date <= endDate
      );
    } catch (error) {
      console.error('Error fetching records:', error);
      return [];
    }
  }

  async getAllRecords(): Promise<HabitRecord[]> {
    try {
      const response = await fetch(`${API_BASE}/records`, {
        headers: getAuthHeaders()
      });
      if (!response.ok) throw new Error('Failed to fetch records');
      return await response.json();
    } catch (error) {
      console.error('Error fetching all records:', error);
      return [];
    }
  }

  async saveRecord(record: HabitRecord): Promise<void> {
    try {
      const response = await fetch(`${API_BASE}/records`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(record)
      });
      if (!response.ok) throw new Error('Failed to save record');
    } catch (error) {
      console.error('Error saving record:', error);
      throw error;
    }
  }
}
