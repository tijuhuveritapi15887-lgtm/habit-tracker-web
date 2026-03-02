import React from 'react';
import { format, subMonths, startOfWeek, eachDayOfInterval, isSameDay, isToday, isFuture, isBefore, getDay } from 'date-fns';
import { ru } from 'date-fns/locale';

interface HabitRecord {
  habitId: string;
  date: string;
  completed: boolean;
}

interface HeatMapProps {
  records: HabitRecord[];
  months?: number;
}

const DAY_LABELS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

export function HeatMap({ records, months = 6 }: HeatMapProps) {
  const today = new Date();
  const startDate = startOfWeek(subMonths(today, months), { weekStartsOn: 1 });
  
  // Generate all days
  const allDays: Date[] = [];
  let currentDay = startDate;
  
  while (currentDay <= today) {
    allDays.push(currentDay);
    currentDay = new Date(currentDay.getTime() + 24 * 60 * 60 * 1000);
  }
  
  // Group days by week
  const weeks: Date[][] = [];
  let currentWeek: Date[] = [];
  
  allDays.forEach((day) => {
    const dayOfWeek = getDay(day);
    const mondayBasedDay = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // Convert to Monday-based
    
    if (mondayBasedDay === 0 && currentWeek.length > 0) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
    
    currentWeek.push(day);
  });
  
  if (currentWeek.length > 0) {
    weeks.push(currentWeek);
  }

  // Get activity count for a day
  const getActivityCount = (date: Date): number => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return records.filter(r => r.date === dateStr && r.completed).length;
  };

  // Get color based on activity count
  const getColor = (count: number): string => {
    if (count === 0) return 'bg-gray-100 dark:bg-gray-800';
    if (count === 1) return 'bg-green-200 dark:bg-green-900';
    if (count === 2) return 'bg-green-300 dark:bg-green-700';
    if (count === 3) return 'bg-green-400 dark:bg-green-600';
    return 'bg-green-500 dark:bg-green-500';
  };

  // Get month labels
  const getMonthLabels = () => {
    const labels: { weekIndex: number; label: string }[] = [];
    
    weeks.forEach((week, weekIndex) => {
      if (week.length === 0) return;
      
      const firstDay = week[0];
      const month = format(firstDay, 'LLL', { locale: ru });
      
      if (weekIndex === 0 || format(weeks[weekIndex - 1][0], 'LLL', { locale: ru }) !== month) {
        labels.push({ weekIndex, label: month });
      }
    });
    
    return labels;
  };

  const monthLabels = getMonthLabels();

  return (
    <div className="overflow-x-auto">
      <div className="inline-block min-w-fit">
        {/* Month labels */}
        <div className="flex mb-2 ml-10 h-4">
          {monthLabels.map((m, i) => {
            const nextLabel = monthLabels[i + 1];
            const weekSpan = nextLabel 
              ? nextLabel.weekIndex - m.weekIndex
              : weeks.length - m.weekIndex;
            
            return (
              <div
                key={i}
                className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap"
                style={{
                  position: 'absolute',
                  left: `${10 + m.weekIndex * 16}px`,
                  width: `${weekSpan * 16}px`
                }}
              >
                {m.label}
              </div>
            );
          })}
        </div>

        <div className="flex gap-1 relative mt-6">
          {/* Day labels */}
          <div className="flex flex-col gap-0.5 mr-1">
            {DAY_LABELS.map((day, i) => (
              <div 
                key={i} 
                className="h-3 text-xs text-gray-500 dark:text-gray-400 flex items-center justify-end w-8"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Heat map grid */}
          <div className="flex gap-0.5">
            {weeks.map((week, weekIndex) => (
              <div key={weekIndex} className="flex flex-col gap-0.5">
                {[0, 1, 2, 3, 4, 5, 6].map((dayOfWeek) => {
                  // Find the day in this week that matches this day of week
                  const day = week.find(d => {
                    const dow = getDay(d);
                    return (dow === 0 ? 6 : dow - 1) === dayOfWeek;
                  });
                  
                  if (!day) {
                    return <div key={dayOfWeek} className="w-3 h-3" />;
                  }
                  
                  const count = getActivityCount(day);
                  const isTodayDate = isToday(day);
                  const isFutureDate = isFuture(day);
                  
                  if (isFutureDate) {
                    return <div key={dayOfWeek} className="w-3 h-3" />;
                  }
                  
                  return (
                    <div
                      key={dayOfWeek}
                      className={`
                        w-3 h-3 rounded-sm cursor-pointer transition-all hover:scale-125
                        ${getColor(count)}
                        ${isTodayDate ? 'ring-1 ring-indigo-500 ring-offset-1 ring-offset-white dark:ring-offset-gray-900' : ''}
                      `}
                      title={`${format(day, 'd MMMM yyyy', { locale: ru })}: ${count} ${count === 1 ? 'привычка' : count < 5 ? 'привычки' : 'привычек'}`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-2 mt-4 ml-10">
          <span className="text-xs text-gray-500 dark:text-gray-400">Меньше</span>
          <div className="flex gap-0.5">
            <div className="w-3 h-3 rounded-sm bg-gray-100 dark:bg-gray-800" />
            <div className="w-3 h-3 rounded-sm bg-green-200 dark:bg-green-900" />
            <div className="w-3 h-3 rounded-sm bg-green-300 dark:bg-green-700" />
            <div className="w-3 h-3 rounded-sm bg-green-400 dark:bg-green-600" />
            <div className="w-3 h-3 rounded-sm bg-green-500 dark:bg-green-500" />
          </div>
          <span className="text-xs text-gray-500 dark:text-gray-400">Больше</span>
        </div>
      </div>
    </div>
  );
}
