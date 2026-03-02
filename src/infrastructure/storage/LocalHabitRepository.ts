import { HabitRepository } from "../../application/ports/HabitRepository";
import { Habit, HabitRecord } from "../../domain/entities/Habit";

const HABITS_KEY = "habits_v1";
const RECORDS_KEY = "habit_records_v1";

export class LocalHabitRepository implements HabitRepository {
  async getHabits(): Promise<Habit[]> {
    try {
      return JSON.parse(localStorage.getItem(HABITS_KEY) ?? "[]");
    } catch {
      return [];
    }
  }

  async saveHabit(habit: Habit): Promise<void> {
    const habits = await this.getHabits();
    const existingIndex = habits.findIndex(h => h.id === habit.id);
    if (existingIndex >= 0) {
      habits[existingIndex] = habit;
    } else {
      habits.push(habit);
    }
    localStorage.setItem(HABITS_KEY, JSON.stringify(habits));
  }

  async deleteHabit(id: string): Promise<void> {
    const habits = await this.getHabits();
    localStorage.setItem(HABITS_KEY, JSON.stringify(habits.filter(h => h.id !== id)));
    
    const records = await this.getAllRecords();
    localStorage.setItem(RECORDS_KEY, JSON.stringify(records.filter(r => r.habitId !== id)));
  }

  async getRecords(habitId: string, startDate: string, endDate: string): Promise<HabitRecord[]> {
    const records = await this.getAllRecords();
    return records.filter(r => r.habitId === habitId && r.date >= startDate && r.date <= endDate);
  }

  async getAllRecords(): Promise<HabitRecord[]> {
    try {
      return JSON.parse(localStorage.getItem(RECORDS_KEY) ?? "[]");
    } catch {
      return [];
    }
  }

  async saveRecord(record: HabitRecord): Promise<void> {
    const records = await this.getAllRecords();
    const existingIndex = records.findIndex(r => r.habitId === record.habitId && r.date === record.date);
    
    if (existingIndex >= 0) {
      records[existingIndex] = record;
    } else {
      records.push(record);
    }
    localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
  }
}
