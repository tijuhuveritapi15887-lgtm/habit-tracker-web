import React, { useMemo } from 'react';
import { format, subDays, startOfMonth, endOfMonth, eachDayOfInterval, getDay } from 'date-fns';
import { ru } from 'date-fns/locale';
import { TrendingUp, TrendingDown, Minus, Calendar, Target, Flame, Trophy, BarChart3 } from 'lucide-react';
import { Habit, HabitRecord } from '../../domain/entities/Habit';
import { Category } from '../../domain/entities/Category';
import { HeatMap } from './HeatMap';

interface AnalyticsDashboardProps {
  habits: Habit[];
  records: HabitRecord[];
  categories: Category[];
}

export function AnalyticsDashboard({ habits, records, categories }: AnalyticsDashboardProps) {
  const stats = useMemo(() => {
    const today = new Date();
    const todayStr = format(today, 'yyyy-MM-dd');
    const yesterdayStr = format(subDays(today, 1), 'yyyy-MM-dd');
    const lastWeekStart = format(subDays(today, 7), 'yyyy-MM-dd');
    const prevWeekStart = format(subDays(today, 14), 'yyyy-MM-dd');
    const prevWeekEnd = format(subDays(today, 8), 'yyyy-MM-dd');
    const lastMonthStart = format(subDays(today, 30), 'yyyy-MM-dd');

    // Today
    const todayCompleted = records.filter(r => r.date === todayStr && r.completed).length;
    const yesterdayCompleted = records.filter(r => r.date === yesterdayStr && r.completed).length;

    // Week comparison
    const thisWeekCompleted = records.filter(r => r.date >= lastWeekStart && r.completed).length;
    const lastWeekCompleted = records.filter(r => r.date >= prevWeekStart && r.date <= prevWeekEnd && r.completed).length;
    const weekChange = lastWeekCompleted > 0 ? ((thisWeekCompleted - lastWeekCompleted) / lastWeekCompleted * 100).toFixed(0) : 0;

    // Month stats
    const monthCompleted = records.filter(r => r.date >= lastMonthStart && r.completed).length;
    const avgPerDay = (monthCompleted / 30).toFixed(1);

    // Best day
    const dayStats = records.reduce((acc, r) => {
      if (r.completed) {
        acc[r.date] = (acc[r.date] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);
    
    const bestDay = Object.entries(dayStats).sort((a, b) => b[1] - a[1])[0];

    // Best habit
    const habitStats = records.reduce((acc, r) => {
      if (r.completed) {
        acc[r.habitId] = (acc[r.habitId] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);
    
    const bestHabitId = Object.entries(habitStats).sort((a, b) => b[1] - a[1])[0]?.[0];
    const bestHabit = habits.find(h => h.id === bestHabitId);

    // Day of week stats
    const dayOfWeekStats = [0, 0, 0, 0, 0, 0, 0];
    records.forEach(r => {
      if (r.completed) {
        const day = getDay(new Date(r.date));
        dayOfWeekStats[(day + 6) % 7]++; // Convert to Monday-based
      }
    });
    const bestDayOfWeek = dayOfWeekStats.indexOf(Math.max(...dayOfWeekStats));
    const dayNames = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];

    // Completion rate
    const totalPossible = habits.length * 30; // Last 30 days
    const completionRate = totalPossible > 0 ? ((monthCompleted / totalPossible) * 100).toFixed(0) : 0;

    return {
      todayCompleted,
      yesterdayCompleted,
      thisWeekCompleted,
      lastWeekCompleted,
      weekChange: Number(weekChange),
      monthCompleted,
      avgPerDay,
      bestDay: bestDay ? { date: bestDay[0], count: bestDay[1] } : null,
      bestHabit,
      bestDayOfWeek: dayNames[bestDayOfWeek],
      completionRate,
      dayOfWeekStats
    };
  }, [habits, records]);

  if (habits.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-indigo-200 bg-white/50 dark:bg-gray-800/50 dark:border-gray-700 py-16 text-center">
        <BarChart3 className="w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" />
        <p className="text-gray-600 dark:text-gray-400">Нет данных для анализа. Начните отслеживать привычки!</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-2">
            <Target className="w-4 h-4" />
            <span className="text-xs font-medium">Сегодня</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.todayCompleted}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Вчера: {stats.yesterdayCompleted}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-2">
            <Calendar className="w-4 h-4" />
            <span className="text-xs font-medium">За неделю</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.thisWeekCompleted}</div>
          <div className={`text-xs mt-1 flex items-center gap-1 ${stats.weekChange >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            {stats.weekChange >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {Math.abs(stats.weekChange)}%
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-2">
            <Flame className="w-4 h-4" />
            <span className="text-xs font-medium">В среднем/день</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.avgPerDay}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            За последние 30 дней
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-2">
            <Trophy className="w-4 h-4" />
            <span className="text-xs font-medium">Выполнение</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.completionRate}%</div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Общий показатель
          </div>
        </div>
      </div>

      {/* Heat Map */}
      <div className="p-6 rounded-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Активность за 6 месяцев</h3>
        <HeatMap records={records} months={6} />
      </div>

      {/* Day of Week Chart */}
      <div className="p-6 rounded-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">По дням недели</h3>
        <div className="space-y-3">
          {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((day, i) => {
            const maxCount = Math.max(...stats.dayOfWeekStats, 1);
            const percentage = (stats.dayOfWeekStats[i] / maxCount) * 100;
            
            return (
              <div key={day} className="flex items-center gap-3">
                <div className="w-8 text-sm text-gray-500 dark:text-gray-400">{day}</div>
                <div className="flex-1 h-6 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <div className="w-12 text-sm text-gray-600 dark:text-gray-300 text-right">
                  {stats.dayOfWeekStats[i]}
                </div>
              </div>
            );
          })}
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
          🏆 Лучший день: {stats.bestDayOfWeek}
        </p>
      </div>

      {/* Records */}
      <div className="grid md:grid-cols-2 gap-4">
        {stats.bestDay && (
          <div className="p-6 rounded-xl bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border border-yellow-200 dark:border-yellow-800">
            <h3 className="text-sm font-semibold text-yellow-700 dark:text-yellow-400 mb-2">🏆 Лучший день</h3>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.bestDay.count} привычек</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {format(new Date(stats.bestDay.date), 'd MMMM yyyy', { locale: ru })}
            </p>
          </div>
        )}

        {stats.bestHabit && (
          <div className="p-6 rounded-xl bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200 dark:border-green-800">
            <h3 className="text-sm font-semibold text-green-700 dark:text-green-400 mb-2">⭐ Лучшая привычка</h3>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.bestHabit.title}</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {habitStats[stats.bestHabit.id] || 0} выполнений
            </p>
          </div>
        )}
      </div>

      {/* Category Breakdown */}
      {categories.length > 0 && (
        <div className="p-6 rounded-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">По категориям</h3>
          <div className="space-y-3">
            {categories.map(category => {
              const categoryHabits = habits.filter(h => h.categoryId === category.id);
              const categoryRecords = records.filter(r => 
                categoryHabits.some(h => h.id === r.habitId) && r.completed
              );
              
              return (
                <div key={category.id} className="flex items-center gap-3">
                  <div 
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: category.color }}
                  />
                  <div className="flex-1 text-sm text-gray-700 dark:text-gray-300">
                    {category.name}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {categoryHabits.length} привычек • {categoryRecords.length} выполнений
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

const habitStats: Record<string, number> = {};
