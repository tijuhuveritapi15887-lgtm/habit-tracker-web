import { Habit, HabitRecord } from "../../domain/entities/Habit";
import { Category } from "../../domain/entities/Category";
import { differenceInDays, parseISO, subDays, format } from "date-fns";

export interface HabitStats {
  habitId: string;
  currentStreak: number;
  bestStreak: number;
  completionRate: number; // 30 days
  totalCompletions: number;
}

export interface CategoryStats {
  categoryId: string;
  completionRate: number; // 30 days
}

export interface OverallStats {
  totalHabits: number;
  totalCompletions: number;
  overallCompletionRate: number; // 30 days
  habitStats: HabitStats[];
  categoryStats: CategoryStats[];
}

export class AnalyticsUseCases {
  calculateStats(habits: Habit[], records: HabitRecord[], categories: Category[]): OverallStats {
    const today = new Date();
    const last30Days = Array.from({ length: 30 }).map((_, i) => format(subDays(today, i), 'yyyy-MM-dd'));
    
    let totalCompletionsLast30 = 0;
    const totalPossibleLast30 = habits.length * 30;

    const habitStats: HabitStats[] = habits.map(habit => {
      const habitRecords = records.filter(r => r.habitId === habit.id && r.completed);
      const completionsSet = new Set(habitRecords.map(r => r.date));
      
      let currentStreak = 0;
      let bestStreak = 0;

      const sortedDates = Array.from(completionsSet).sort((a, b) => b.localeCompare(a));
      
      if (sortedDates.length > 0) {
        let currentBest = 1;
        let tempBest = 1;
        for (let i = 0; i < sortedDates.length - 1; i++) {
          const d1 = parseISO(sortedDates[i]);
          const d2 = parseISO(sortedDates[i+1]);
          if (differenceInDays(d1, d2) === 1) {
            tempBest++;
            currentBest = Math.max(currentBest, tempBest);
          } else {
            tempBest = 1;
          }
        }
        bestStreak = currentBest;
      }

      for (let i = 0; i < 365; i++) {
        const d = format(subDays(today, i), 'yyyy-MM-dd');
        if (completionsSet.has(d)) {
          currentStreak++;
        } else if (i === 0) {
          continue; // Today might not be completed yet, streak continues from yesterday
        } else {
          break;
        }
      }

      const last30Completions = last30Days.filter(d => completionsSet.has(d)).length;
      totalCompletionsLast30 += last30Completions;

      return {
        habitId: habit.id,
        currentStreak,
        bestStreak,
        completionRate: Math.round((last30Completions / 30) * 100),
        totalCompletions: habitRecords.length
      };
    });

    const categoryStats: CategoryStats[] = categories.map(cat => {
      const catHabits = habits.filter(h => h.categoryId === cat.id);
      if (catHabits.length === 0) return { categoryId: cat.id, completionRate: 0 };
      
      const catHabitIds = new Set(catHabits.map(h => h.id));
      const catRecords = records.filter(r => catHabitIds.has(r.habitId) && r.completed);
      
      const catLast30Completions = catRecords.filter(r => last30Days.includes(r.date)).length;
      const catPossible = catHabits.length * 30;
      
      return {
        categoryId: cat.id,
        completionRate: Math.round((catLast30Completions / catPossible) * 100)
      };
    });

    return {
      totalHabits: habits.length,
      totalCompletions: records.filter(r => r.completed).length,
      overallCompletionRate: totalPossibleLast30 > 0 ? Math.round((totalCompletionsLast30 / totalPossibleLast30) * 100) : 0,
      habitStats,
      categoryStats
    };
  }
}
