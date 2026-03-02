import React, { useState } from 'react';
import { X, TrendingUp, TrendingDown, Minus, Calendar, Target, Flame, BarChart2 } from 'lucide-react';
import { format, subDays, startOfWeek, endOfWeek, eachDayOfInterval, getDay } from 'date-fns';
import { ru } from 'date-fns/locale';
import { HabitRecord } from '../../domain/entities/Habit';
import { cn } from '../../shared/utils/cn';

interface HabitStatsModalProps {
  isOpen: boolean;
  habit: {
    id: string;
    title: string;
    type: 'binary' | 'quantity' | 'time';
    goal: number;
    unit: string;
    color: string;
    icon: string;
    createdAt: string;
  };
  records: HabitRecord[];
  onClose: () => void;
}

export function HabitStatsModal({ isOpen, habit, records, onClose }: HabitStatsModalProps) {
  if (!isOpen) return null;

  const habitRecords = records.filter(r => r.habitId === habit.id);
  const today = new Date();
  const todayStr = format(today, 'yyyy-MM-dd');
  
  // Calculate stats
  const last30Days = Array.from({ length: 30 }, (_, i) => subDays(today, 29 - i));
  const last7Days = last30Days.slice(-7);
  
  const getRecordValue = (date: string): number => {
    const record = habitRecords.find(r => r.date === date);
    return (record as any)?.value || 0;
  };

  // Total completed
  const totalCompleted = habitRecords.filter(r => r.completed).length;
  
  // This week stats
  const thisWeekValues = last7Days.map(d => getRecordValue(format(d, 'yyyy-MM-dd')));
  const thisWeekTotal = thisWeekValues.reduce((a, b) => a + b, 0);
  const thisWeekDays = thisWeekValues.filter(v => v > 0).length;
  const thisWeekAvg = thisWeekDays > 0 ? thisWeekTotal / thisWeekDays : 0;
  
  // Last week stats
  const prev7Days = last30Days.slice(-14, -7);
  const prevWeekValues = prev7Days.map(d => getRecordValue(format(d, 'yyyy-MM-dd')));
  const prevWeekTotal = prevWeekValues.reduce((a, b) => a + b, 0);
  const prevWeekDays = prevWeekValues.filter(v => v > 0).length;
  const prevWeekAvg = prevWeekDays > 0 ? prevWeekTotal / prevWeekDays : 0;
  
  // Trend
  const trend = thisWeekAvg > 0 && prevWeekAvg > 0 
    ? ((thisWeekAvg - prevWeekAvg) / prevWeekAvg * 100)
    : 0;
  
  // Current streak
  let currentStreak = 0;
  for (let i = last30Days.length - 1; i >= 0; i--) {
    const value = getRecordValue(format(last30Days[i], 'yyyy-MM-dd'));
    if (value >= habit.goal) {
      currentStreak++;
    } else if (i < last30Days.length - 1) {
      break;
    }
  }
  
  // Best streak
  let bestStreak = 0;
  let tempStreak = 0;
  for (let i = 0; i < last30Days.length; i++) {
    const value = getRecordValue(format(last30Days[i], 'yyyy-MM-dd'));
    if (value >= habit.goal) {
      tempStreak++;
      bestStreak = Math.max(bestStreak, tempStreak);
    } else {
      tempStreak = 0;
    }
  }
  
  // Best day
  const dayStats = [0, 0, 0, 0, 0, 0, 0];
  habitRecords.forEach(r => {
    if (r.completed && (r as any).value) {
      const day = getDay(new Date(r.date));
      dayStats[(day + 6) % 7] += (r as any).value;
    }
  });
  const bestDayIndex = dayStats.indexOf(Math.max(...dayStats));
  const dayNames = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
  
  // Completion rate
  const completionRate = habit.type === 'binary'
    ? (totalCompleted / Math.max(habitRecords.length, 1) * 100)
    : (thisWeekTotal / (habit.goal * 7) * 100);
  
  // Weekly chart data
  const weekStart = startOfWeek(subDays(today, 7), { weekStartsOn: 1 });
  const weekEnd = endOfWeek(today, { weekStartsOn: 1 });
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative w-full max-w-md modal-animate max-h-[90vh] overflow-y-auto">
        <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-gray-800 shadow-2xl">
          <div className="absolute top-0 left-0 right-0 h-1" style={{ background: `linear-gradient(135deg, ${habit.color}, ${habit.color}aa)` }} />
          
          <div className="p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                  style={{ backgroundColor: habit.color }}
                >
                  {habit.icon}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">{habit.title}</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {habit.type === 'binary' ? 'Да/Нет' : `${habit.goal} ${habit.unit}`}
                  </p>
                </div>
              </div>
              <button onClick={onClose} className="rounded-lg p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-900">
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{currentStreak}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">🔥 Серия</div>
              </div>
              <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-900">
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{bestStreak}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">🏆 Рекорд</div>
              </div>
              <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-900">
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{Math.round(completionRate)}%</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">📊 Выполнение</div>
              </div>
            </div>

            {/* Weekly Trend */}
            <div className="mb-6 p-4 rounded-xl bg-gray-50 dark:bg-gray-900">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Тренд за неделю</span>
                <div className={cn(
                  "flex items-center gap-1 text-sm font-medium",
                  trend > 0 ? "text-green-500" : trend < 0 ? "text-red-500" : "text-gray-500"
                )}>
                  {trend > 0 ? <TrendingUp className="w-4 h-4" /> : 
                   trend < 0 ? <TrendingDown className="w-4 h-4" /> : 
                   <Minus className="w-4 h-4" />}
                  {Math.abs(Math.round(trend))}%
                </div>
              </div>
              
              {/* Bar Chart */}
              <div className="flex items-end gap-1 h-24">
                {weekDays.map((day, i) => {
                  const dateStr = format(day, 'yyyy-MM-dd');
                  const value = getRecordValue(dateStr);
                  const percentage = Math.min((value / habit.goal) * 100, 100);
                  const isToday = dateStr === todayStr;
                  
                  return (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1">
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-t" style={{ height: '80px' }}>
                        <div 
                          className="w-full rounded-t transition-all"
                          style={{ 
                            height: `${percentage}%`,
                            backgroundColor: isToday ? habit.color : `${habit.color}80`,
                            marginTop: `${100 - percentage}%`
                          }}
                        />
                      </div>
                      <span className={cn(
                        "text-[10px]",
                        isToday ? "font-bold text-gray-900 dark:text-white" : "text-gray-400"
                      )}>
                        {format(day, 'EEE', { locale: ru })}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Stats Details */}
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-900">
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <BarChart2 className="w-4 h-4" />
                  <span className="text-sm">Среднее за неделю</span>
                </div>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {thisWeekAvg.toFixed(1)} {habit.unit}
                </span>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-900">
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <Target className="w-4 h-4" />
                  <span className="text-sm">Всего выполнено</span>
                </div>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {totalCompleted} раз
                </span>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-900">
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <Calendar className="w-4 h-4" />
                  <span className="text-sm">Лучший день</span>
                </div>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {dayNames[bestDayIndex]}
                </span>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-900">
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <span className="text-sm">📅</span>
                  <span className="text-sm">Создана</span>
                </div>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {format(new Date(habit.createdAt), 'd MMM yyyy', { locale: ru })}
                </span>
              </div>
            </div>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="w-full mt-6 py-3 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold"
            >
              Закрыть
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
