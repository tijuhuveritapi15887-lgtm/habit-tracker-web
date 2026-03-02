import { Habit, HabitRecord } from "../../domain/entities/Habit";

export interface HabitRepository {
  getHabits(): Promise<Habit[]>;
  saveHabit(habit: Habit): Promise<void>;
  deleteHabit(id: string): Promise<void>;
  
  getRecords(habitId: string, startDate: string, endDate: string): Promise<HabitRecord[]>;
  getAllRecords(): Promise<HabitRecord[]>;
  saveRecord(record: HabitRecord): Promise<void>;
}
