import React, { useState } from 'react';
import { Sun, Moon, Monitor, Bell, BellOff, Download, Trash2, User as UserIcon, Shield } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { cn } from '../../shared/utils/cn';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const { user } = useAuth();
  const [notifications, setNotifications] = useState({
    daily: true,
    achievements: true,
    streaks: true
  });

  if (!isOpen) return null;

  const handleExport = () => {
    const data = {
      user: user,
      exportedAt: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `habits-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const themes = [
    { value: 'light', label: 'Светлая', icon: Sun },
    { value: 'dark', label: 'Тёмная', icon: Moon },
    { value: 'system', label: 'Системная', icon: Monitor },
  ] as const;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative w-full max-w-lg modal-animate">
        <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-gray-800 shadow-2xl">
          {/* Gradient Top Border */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600" />
          
          <div className="p-6">
            {/* Header */}
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              Настройки
            </h2>

            {/* Theme Section */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                Тема оформления
              </h3>
              <div className="grid grid-cols-3 gap-2">
                {themes.map((t) => {
                  const Icon = t.icon;
                  return (
                    <button
                      key={t.value}
                      onClick={() => setTheme(t.value)}
                      className={cn(
                        "flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all",
                        theme === t.value
                          ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30"
                          : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                      )}
                    >
                      <Icon className={cn(
                        "w-6 h-6",
                        theme === t.value
                          ? "text-indigo-600 dark:text-indigo-400"
                          : "text-gray-400"
                      )} />
                      <span className={cn(
                        "text-sm font-medium",
                        theme === t.value
                          ? "text-indigo-600 dark:text-indigo-400"
                          : "text-gray-600 dark:text-gray-300"
                      )}>
                        {t.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Notifications Section */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                Уведомления
              </h3>
              <div className="space-y-3">
                <label className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50">
                  <div className="flex items-center gap-3">
                    <Bell className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-700 dark:text-gray-300">Ежедневные напоминания</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications.daily}
                    onChange={(e) => setNotifications(prev => ({ ...prev, daily: e.target.checked }))}
                    className="w-5 h-5 rounded text-indigo-600"
                  />
                </label>
                
                <label className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50">
                  <div className="flex items-center gap-3">
                    <Bell className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-700 dark:text-gray-300">Достижения</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications.achievements}
                    onChange={(e) => setNotifications(prev => ({ ...prev, achievements: e.target.checked }))}
                    className="w-5 h-5 rounded text-indigo-600"
                  />
                </label>
                
                <label className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50">
                  <div className="flex items-center gap-3">
                    <Bell className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-700 dark:text-gray-300">Серии</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications.streaks}
                    onChange={(e) => setNotifications(prev => ({ ...prev, streaks: e.target.checked }))}
                    className="w-5 h-5 rounded text-indigo-600"
                  />
                </label>
              </div>
            </div>

            {/* Account Section */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                Аккаунт
              </h3>
              <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-700/50 space-y-3">
                <div className="flex items-center gap-3">
                  <UserIcon className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{user?.username}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Создан: {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('ru-RU') : '-'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Data Section */}
            <div>
              <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                Данные
              </h3>
              <div className="space-y-2">
                <button
                  onClick={handleExport}
                  className="w-full flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <Download className="w-5 h-5 text-gray-400" />
                  <span className="text-gray-700 dark:text-gray-300">Экспорт данных</span>
                </button>
              </div>
            </div>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="mt-6 w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition-colors"
            >
              Закрыть
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
