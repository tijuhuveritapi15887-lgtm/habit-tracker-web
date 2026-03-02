import React from 'react';
import { cn } from '../../shared/utils/cn';

interface AchievementNotificationProps {
  achievement: {
    name: string;
    description: string;
    icon: string;
  };
  onClose: () => void;
}

export function AchievementNotification({ achievement, onClose }: AchievementNotificationProps) {
  React.useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed top-4 right-4 z-50 animate-fade-in-up">
      <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-gray-800 shadow-2xl border border-yellow-400 dark:border-yellow-600 p-4 min-w-[300px]">
        {/* Gold Gradient Border */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-yellow-400 via-amber-400 to-orange-400" />
        
        <div className="flex items-center gap-4">
          {/* Icon */}
          <div className="flex-shrink-0 w-14 h-14 rounded-xl bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center shadow-lg animate-pulse">
            <span className="text-3xl">{achievement.icon}</span>
          </div>

          {/* Content */}
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold text-yellow-600 dark:text-yellow-400 uppercase tracking-wider">
                Достижение
              </span>
            </div>
            <h3 className="font-bold text-gray-900 dark:text-white">
              {achievement.name}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {achievement.description}
            </p>
          </div>

          {/* Close */}
          <button
            onClick={onClose}
            className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
}
