import React from 'react';
import { cn } from '../../shared/utils/cn';

interface UserStats {
  level: number;
  xp: number;
  title: string;
  icon: string;
  currentStreak: number;
  bestStreak: number;
  totalHabitsCompleted: number;
}

interface UserLevelBadgeProps {
  stats: UserStats;
  compact?: boolean;
}

const TITLES = [
  { minLevel: 1, maxLevel: 2, name: 'Новичок', icon: '🌱' },
  { minLevel: 3, maxLevel: 5, name: 'Ученик', icon: '📚' },
  { minLevel: 6, maxLevel: 10, name: 'Мастер', icon: '⚡' },
  { minLevel: 11, maxLevel: 15, name: 'Эксперт', icon: '🏆' },
  { minLevel: 16, maxLevel: 20, name: 'Чемпион', icon: '👑' },
  { minLevel: 21, maxLevel: Infinity, name: 'Легенда', icon: '🔥' },
];

function getXpForLevel(level: number): number {
  return Math.pow(level - 1, 2) * 100;
}

function getXpProgress(xp: number, level: number): number {
  const currentLevelXp = getXpForLevel(level);
  const nextLevelXp = getXpForLevel(level + 1);
  const xpInLevel = xp - currentLevelXp;
  const xpNeeded = nextLevelXp - currentLevelXp;
  return Math.min((xpInLevel / xpNeeded) * 100, 100);
}

export function UserLevelBadge({ stats, compact = false }: UserLevelBadgeProps) {
  const xpProgress = getXpProgress(stats.xp, stats.level);
  const nextLevelXp = getXpForLevel(stats.level + 1);

  if (compact) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg">
        <span className="text-lg">{stats.icon}</span>
        <span className="font-bold">Lv.{stats.level}</span>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-white/50 dark:border-gray-700/50 p-6 shadow-xl shadow-indigo-500/10">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-purple-500/5 to-pink-500/5" />
      
      <div className="relative flex items-start gap-6">
        {/* Level Badge */}
        <div className="relative">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/30 animate-pulse-glow">
            <span className="text-4xl">{stats.icon}</span>
          </div>
          <div className="absolute -bottom-2 -right-2 w-10 h-10 rounded-full bg-white dark:bg-gray-700 flex items-center justify-center shadow-lg border-2 border-indigo-500">
            <span className="font-bold text-indigo-600 dark:text-indigo-400">{stats.level}</span>
          </div>
        </div>

        {/* Stats */}
        <div className="flex-1">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
            {stats.title}
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Уровень {stats.level}
          </p>

          {/* XP Progress */}
          <div className="mb-4">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-600 dark:text-gray-400">XP</span>
              <span className="font-semibold text-gray-900 dark:text-white">
                {stats.xp} / {nextLevelXp}
              </span>
            </div>
            <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden shadow-inner">
              <div 
                className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full transition-all duration-1000 ease-out relative overflow-hidden"
                style={{ width: `${xpProgress}%` }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
              </div>
            </div>
          </div>

          {/* Streak Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-500">{stats.currentStreak}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">🔥 Серия</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-500">{stats.totalHabitsCompleted}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">✅ Всего</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-500">{stats.bestStreak}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">🏆 Рекорд</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
