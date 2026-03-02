import { HabitRepository } from "../ports/HabitRepository";
import { Habit, HabitRecord } from "../../domain/entities/Habit";
import { DomainError } from "../../domain/errors/DomainError";

// Generate ID without crypto.randomUUID (for HTTP support)
const generateId = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

export class HabitUseCases {
  constructor(private repo: HabitRepository) {}

  async getHabits(): Promise<Habit[]> {
    return this.repo.getHabits();
  }

  async addHabit(categoryId: string, title: string, description: string, color: string): Promise<Habit> {
    if (!title.trim()) {
      throw new DomainError("Название привычки не может быть пустым");
    }
    
    const habit: Habit = {
      id: generateId(),
      categoryId,
      title: title.trim(),
      description: description?.trim() || undefined,
      color,
      createdAt: new Date().toISOString()
    };
    await this.repo.saveHabit(habit);
    return habit;
  }

  async deleteHabit(id: string): Promise<void> {
    await this.repo.deleteHabit(id);
  }

  async toggleHabitRecord(habitId: string, date: string, completed: boolean): Promise<HabitRecord> {
    const record: HabitRecord = { habitId, date, completed };
    await this.repo.saveRecord(record);
    return record;
  }

  async getAllRecords(): Promise<HabitRecord[]> {
    return this.repo.getAllRecords();
  }
}
