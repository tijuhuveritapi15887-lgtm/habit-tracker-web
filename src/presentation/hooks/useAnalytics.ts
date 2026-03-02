import { useMemo } from "react";
import { AnalyticsUseCases } from "../../application/use-cases/AnalyticsUseCases";
import { Habit, HabitRecord } from "../../domain/entities/Habit";
import { Category } from "../../domain/entities/Category";

const useCases = new AnalyticsUseCases();

export function useAnalytics(habits: Habit[], records: HabitRecord[], categories: Category[]) {
  const stats = useMemo(() => {
    return useCases.calculateStats(habits, records, categories);
  }, [habits, records, categories]);

  return stats;
}
