import { useState, useEffect } from "react";
import { format, subDays, isSameDay } from "date-fns";
import { ru } from "date-fns/locale";
import { Check, Trash2, Sparkles, BarChart2 } from "lucide-react";
import { Habit, HabitRecord } from "../../domain/entities/Habit";
import { cn } from "../../shared/utils/cn";
import { ProgressInputModal } from "./ProgressInputModal";
import { HabitStatsModal } from "./HabitStatsModal";

interface HabitGridProps {
  habits: Habit[];
  records: HabitRecord[];
  onToggleRecord: (habitId: string, date: string, completed: boolean, value?: number, duration?: number, mood?: number, note?: string) => void;
  onDeleteHabit: (id: string) => void;
}

const DAY_NAMES = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

export function HabitGrid({ habits, records, onToggleRecord, onDeleteHabit }: HabitGridProps) {
  const [isMobile, setIsMobile] = useState(false);
  
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 640);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const today = new Date();
  const daysCount = isMobile ? 5 : 14;
  const days = Array.from({ length: daysCount }).map((_, i) => subDays(today, daysCount - 1 - i));
  
  const [clickedHabit, setClickedHabit] = useState<string | null>(null);
  const [progressModalOpen, setProgressModalOpen] = useState(false);
  const [selectedHabit, setSelectedHabit] = useState<Habit | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [statsModalOpen, setStatsModalOpen] = useState(false);
  const [statsHabit, setStatsHabit] = useState<Habit | null>(null);

  if (habits.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-indigo-200 dark:border-indigo-700 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm py-16 text-center">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/50 dark:to-purple-900/50 flex items-center justify-center mb-4">
          <Sparkles className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
        </div>
        <p className="text-gray-600 dark:text-gray-400">Нет привычек. Создайте первую!</p>
      </div>
    );
  }

  const getRecordValue = (habitId: string, date: string): number => {
    const record = records.find(r => r.habitId === habitId && r.date === date);
    return (record as any)?.value || 0;
  };

  const getProgressPercentage = (habit: any, date: string): number => {
    const value = getRecordValue(habit.id, date);
    const goal = habit.goal || 1;
    return Math.min((value / goal) * 100, 100);
  };

  const handleCellClick = (habit: any, date: string) => {
    const habitType = habit.type || 'binary';
    if (habitType === 'binary') {
      const isCompleted = getProgressPercentage(habit, date) >= 100;
      setClickedHabit(`${habit.id}-${date}`);
      setTimeout(() => setClickedHabit(null), 300);
      onToggleRecord(habit.id, date, !isCompleted, isCompleted ? 0 : 1);
    } else {
      setSelectedHabit(habit);
      setSelectedDate(date);
      setProgressModalOpen(true);
    }
  };

  const handleModalSave = (value: number, completed: boolean, mood?: number, note?: string) => {
    if (selectedHabit && selectedDate) {
      onToggleRecord(selectedHabit.id, selectedDate, completed, value, 0, mood, note);
    }
  };

  const handleOpenStats = (habit: Habit) => {
    setStatsHabit(habit);
    setStatsModalOpen(true);
  };

  // Cell sizes based on screen
  const cellSize = isMobile ? "w-10 h-10" : "w-12 h-12";
  const habitInfoWidth = isMobile ? "w-24" : "w-36";
  const gap = isMobile ? "gap-1" : "gap-2";
  const padding = isMobile ? "p-3" : "p-4";

  return (
    <>
      <div className="space-y-3">
        {/* Days Header */}
        <div className={cn("flex items-center", gap)} style={{ paddingLeft: isMobile ? '7rem' : '11rem' }}>
          {days.map((day) => {
            const isToday = isSameDay(day, today);
            const dayOfWeek = day.getDay();
            const dayName = DAY_NAMES[(dayOfWeek + 6) % 7];
            
            return (
              <div
                key={day.toISOString()}
                className={cn(
                  "flex flex-col items-center justify-center rounded-lg font-medium transition-all",
                  cellSize,
                  isToday
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 scale-105"
                    : "bg-white/60 dark:bg-gray-800/60 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700",
                  isMobile ? "text-[10px]" : "text-xs"
                )}
              >
                <span className={cn("font-semibold", isMobile && "text-[9px]")}>{dayName}</span>
                <span className={cn("font-bold", isMobile ? "text-xs" : "text-sm", isToday ? "text-white" : "text-gray-900 dark:text-white")}>
                  {format(day, "d")}
                </span>
              </div>
            );
          })}
        </div>

        {/* Habits List */}
        <div className="space-y-2">
          {habits.map((habit: any) => {
            const habitType = habit.type || 'binary';
            const habitGoal = habit.goal || 1;
            const habitUnit = habit.unit || '';
            const habitIcon = habit.icon || '✓';

            return (
              <div
                key={habit.id}
                className={cn(
                  "group flex items-center rounded-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-lg shadow-indigo-500/5 transition-all hover:shadow-xl card-hover border border-white/50 dark:border-gray-700/50",
                  padding,
                  gap
                )}
              >
                {/* Habit Info */}
                <div className={cn("flex items-center shrink-0", gap)}>
                  <div
                    className={cn("rounded-lg flex items-center justify-center flex-shrink-0", isMobile ? "w-8 h-8 text-lg" : "w-10 h-10 text-xl")}
                    style={{ 
                      backgroundColor: habit.color,
                      boxShadow: `0 2px 8px ${habit.color}40`
                    }}
                  >
                    {habitIcon}
                  </div>
                  <div className={cn("min-w-0", habitInfoWidth)}>
                    <h3 className={cn("font-bold text-gray-900 dark:text-white truncate", isMobile ? "text-sm" : "text-base")}>
                      {habit.title}
                    </h3>
                    {habitType !== 'binary' && (
                      <p className={cn("text-gray-500 dark:text-gray-400", isMobile ? "text-xs" : "text-sm")}>
                        {habitGoal} {habitUnit}
                      </p>
                    )}
                  </div>
                </div>

                {/* Day Cells */}
                <div className={cn("flex flex-1 justify-end", gap)}>
                  {days.map((day) => {
                    const dateStr = format(day, "yyyy-MM-dd");
                    const progress = getProgressPercentage(habit, dateStr);
                    const isCompleted = progress >= 100;
                    const value = getRecordValue(habit.id, dateStr);
                    const isToday = isSameDay(day, today);
                    const isClicked = clickedHabit === `${habit.id}-${dateStr}`;

                    return (
                      <button
                        key={dateStr}
                        onClick={() => handleCellClick(habit, dateStr)}
                        className={cn(
                          "rounded-lg flex items-center justify-center transition-all active:scale-90 relative overflow-hidden",
                          cellSize,
                          isCompleted
                            ? "bg-green-500 text-white shadow-md shadow-green-500/30"
                            : "bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600",
                          isToday && !isCompleted && "ring-2 ring-indigo-400",
                          isClicked && "animate-pulse"
                        )}
                      >
                        {isCompleted ? (
                          <Check className={cn("text-white", isMobile ? "w-4 h-4" : "w-5 h-5")} />
                        ) : habitType !== 'binary' && value > 0 ? (
                          <span className={cn("font-semibold", isMobile ? "text-[8px]" : "text-xs")}>
                            {habitType === 'time' ? `${Math.floor(value)}` : value.toFixed(0)}
                          </span>
                        ) : null}
                        
                        {/* Progress indicator for non-binary */}
                        {habitType !== 'binary' && progress > 0 && !isCompleted && (
                          <div
                            className="absolute bottom-0 left-0 right-0 bg-green-400/60 transition-all"
                            style={{ height: `${Math.min(progress, 100)}%` }}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Stats & Delete Buttons */}
                <div className={cn("flex shrink-0", isMobile ? "gap-1" : "gap-2")}>
                  <button
                    onClick={() => handleOpenStats(habit)}
                    className={cn(
                      "rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/30 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all",
                      isMobile ? "p-1.5" : "p-2"
                    )}
                  >
                    <BarChart2 className={cn(isMobile ? "w-3.5 h-3.5" : "w-4 h-4")} />
                  </button>
                  <button
                    onClick={() => onDeleteHabit(habit.id)}
                    className={cn(
                      "rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-red-100 dark:hover:bg-red-900/30 hover:text-red-600 dark:hover:text-red-400 transition-all opacity-0 group-hover:opacity-100",
                      isMobile ? "p-1.5" : "p-2"
                    )}
                  >
                    <Trash2 className={cn(isMobile ? "w-3.5 h-3.5" : "w-4 h-4")} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Progress Modal */}
      {selectedHabit && (
        <ProgressInputModal
          isOpen={progressModalOpen}
          habit={selectedHabit as any}
          date={selectedDate}
          currentValue={getRecordValue(selectedHabit.id, selectedDate)}
          onClose={() => setProgressModalOpen(false)}
          onSave={handleModalSave}
        />
      )}

      {/* Stats Modal */}
      {statsHabit && (
        <HabitStatsModal
          isOpen={statsModalOpen}
          habit={statsHabit as any}
          records={records}
          onClose={() => setStatsModalOpen(false)}
        />
      )}
    </>
  );
}
