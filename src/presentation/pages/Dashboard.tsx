import { useState, useEffect } from "react";
import { Plus, FolderPlus, BarChart3, LayoutGrid, Sparkles, LogOut, User, Trophy, Settings, Moon, Sun, Monitor, Download, Bell } from "lucide-react";
import { useHabits } from "../hooks/useHabits";
import { useCategories } from "../hooks/useCategories";
import { HabitGrid } from "../components/HabitGrid";
import { AddHabitModal } from "../components/AddHabitModal";
import { AddCategoryModal } from "../components/AddCategoryModal";
import { AnalyticsDashboard } from "../components/AnalyticsDashboard";
import { UserLevelBadge } from "../components/UserLevelBadge";
import { ConfettiEffect } from "../components/ConfettiEffect";
import { LevelUpModal } from "../components/LevelUpModal";
import { AchievementNotification } from "../components/AchievementNotification";
import { SettingsModal } from "../components/SettingsModal";
import { InstallPrompt } from "../components/InstallPrompt";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import { cn } from "../../shared/utils/cn";

interface DashboardProps {
  onLogout: () => void;
}

export function Dashboard({ onLogout }: DashboardProps) {
  const { user, refreshStats } = useAuth();
  const { theme, resolvedTheme, toggleTheme } = useTheme();
  const { habits, records, loading: habitsLoading, error: habitsError, addHabit, deleteHabit, toggleRecord } = useHabits();
  const { categories, loading: categoriesLoading, error: categoriesError, addCategory, deleteCategory } = useCategories();
  
  const [activeTab, setActiveTab] = useState<'tracker' | 'analytics'>('tracker');
  const [isHabitModalOpen, setIsHabitModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  // Gamification state
  const [showConfetti, setShowConfetti] = useState(false);
  const [levelUpData, setLevelUpData] = useState<{ level: number; title: string; icon: string; xpGained: number } | null>(null);
  const [achievementData, setAchievementData] = useState<{ name: string; description: string; icon: string } | null>(null);

  // Push notifications permission
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default');

  const loading = habitsLoading || categoriesLoading;
  const error = habitsError || categoriesError;

  // Request notification permission
  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
      
      if (permission === 'granted') {
        new Notification('✨ Уведомления включены!', {
          body: 'Вы будете получать напоминания о привычках',
          icon: '/manifest.json'
        });
      }
    }
  };

  // Handle habit toggle with gamification
  const handleToggleRecord = async (habitId: string, date: string, completed: boolean, value?: number) => {
    const result = await toggleRecord(habitId, date, completed, value);
    
    if (result?.levelUp) {
      setLevelUpData(result.levelUp);
      setShowConfetti(true);
      refreshStats();
      
      // Send notification
      if (notificationPermission === 'granted') {
        new Notification(`🎉 Уровень ${result.levelUp.level}!`, {
          body: `${result.levelUp.title} ${result.levelUp.icon}`,
          icon: '/manifest.json'
        });
      }
    }
    
    if (result?.newAchievements && result.newAchievements.length > 0) {
      const achievement = result.newAchievements[0];
      setAchievementData({
        name: achievement.name,
        description: achievement.description,
        icon: achievement.icon
      });
      setShowConfetti(true);
      refreshStats();
      
      // Send notification
      if (notificationPermission === 'granted') {
        new Notification(`🏆 Достижение разблокировано!`, {
          body: `${achievement.icon} ${achievement.name}`,
          icon: '/manifest.json'
        });
      }
    }
  };

  // Calculate stats
  const totalHabits = habits.length;
  const completedToday = records.filter(r => {
    const today = new Date().toISOString().split('T')[0];
    return r.date === today && r.completed;
  }).length;

  return (
    <div className={cn(
      "h-screen flex flex-col font-sans text-gray-900 relative overflow-hidden transition-colors duration-300",
      resolvedTheme === 'dark' 
        ? "bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white"
        : "bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100"
    )}>
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-full blur-3xl animate-float" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-br from-blue-400/20 to-cyan-400/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-br from-indigo-400/10 to-purple-400/10 rounded-full blur-3xl" />
      </div>

      {/* Gamification Modals */}
      <ConfettiEffect active={showConfetti} onComplete={() => setShowConfetti(false)} />
      {levelUpData && (
        <LevelUpModal 
          level={levelUpData.level}
          title={levelUpData.title}
          icon={levelUpData.icon}
          xpGained={levelUpData.xpGained}
          onClose={() => setLevelUpData(null)}
        />
      )}
      {achievementData && (
        <AchievementNotification
          achievement={achievementData}
          onClose={() => setAchievementData(null)}
        />
      )}

      {/* Settings Modal */}
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
      
      {/* PWA Install Prompt */}
      <InstallPrompt />

      {/* Scrollable Content */}
      <div className="relative flex-1 overflow-y-auto">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="mb-8 animate-fade-in-up">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                    <Sparkles className="h-6 w-6 text-white" />
                  </div>
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white dark:border-gray-800 animate-pulse" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold tracking-tight">
                    <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                      Трекер Привычек
                    </span>
                  </h1>
                </div>
              </div>
              <p className={cn(
                "text-base ml-15",
                resolvedTheme === 'dark' ? "text-gray-400" : "text-gray-600"
              )}>
                Отслеживайте прогресс, вырабатывайте постоянство
              </p>
            </div>
            
            <div className="flex flex-wrap gap-2 items-center">
              {/* User Level Badge (compact) */}
              {user?.stats && (
                <UserLevelBadge stats={user.stats} compact />
              )}
              
              {/* Notification Button */}
              {notificationPermission !== 'granted' && (
                <button
                  onClick={requestNotificationPermission}
                  className="group relative inline-flex items-center gap-2 rounded-xl border-2 border-amber-200 dark:border-amber-700 bg-amber-50/80 dark:bg-amber-900/30 backdrop-blur-sm px-4 py-2 text-sm font-semibold text-amber-700 dark:text-amber-300 transition-all hover:border-amber-400 hover:shadow-lg hover:shadow-amber-500/20 hover:-translate-y-0.5"
                  title="Включить уведомления"
                >
                  <Bell className="h-4 w-4" />
                </button>
              )}
              
              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="group relative inline-flex items-center justify-center rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm w-10 h-10 text-gray-600 dark:text-gray-300 transition-all hover:border-gray-400 dark:hover:border-gray-500 hover:shadow-lg hover:-translate-y-0.5 theme-toggle-animate"
                title={`Тема: ${theme === 'system' ? 'Системная' : theme === 'dark' ? 'Тёмная' : 'Светлая'}`}
              >
                {resolvedTheme === 'dark' ? (
                  <Moon className="h-4 w-4" />
                ) : (
                  <Sun className="h-4 w-4" />
                )}
              </button>
              
              {/* Settings Button */}
              <button
                onClick={() => setIsSettingsOpen(true)}
                className="group relative inline-flex items-center justify-center rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm w-10 h-10 text-gray-600 dark:text-gray-300 transition-all hover:border-gray-400 dark:hover:border-gray-500 hover:shadow-lg hover:-translate-y-0.5"
                title="Настройки"
              >
                <Settings className="h-4 w-4 transition-transform group-hover:rotate-90" />
              </button>
              
              {/* User Badge */}
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-white/50 dark:border-gray-700/50">
                <User className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{user?.username}</span>
              </div>
              
              <button
                onClick={() => setIsCategoryModalOpen(true)}
                className="group relative inline-flex items-center gap-2 rounded-xl border-2 border-indigo-200 dark:border-indigo-700 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm px-4 py-2 text-sm font-semibold text-indigo-700 dark:text-indigo-300 transition-all hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 hover:shadow-lg hover:shadow-indigo-500/20 hover:-translate-y-0.5"
              >
                <FolderPlus className="h-4 w-4 transition-transform group-hover:rotate-12" />
                Категория
              </button>
              <button
                onClick={() => {
                  if (categories.length === 0) {
                    alert("Сначала создайте категорию!");
                    setIsCategoryModalOpen(true);
                    return;
                  }
                  setIsHabitModalOpen(true);
                }}
                className="group relative inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition-all hover:shadow-xl hover:shadow-indigo-500/40 hover:-translate-y-0.5 hover:scale-105"
              >
                <Plus className="h-4 w-4 transition-transform group-hover:rotate-90" />
                Привычка
              </button>
              
              {/* Logout Button */}
              <button
                onClick={onLogout}
                className="group inline-flex items-center gap-2 rounded-xl border-2 border-red-200 dark:border-red-800 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm px-4 py-2 text-sm font-semibold text-red-600 dark:text-red-400 transition-all hover:border-red-400 dark:hover:border-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 hover:shadow-lg hover:shadow-red-500/20 hover:-translate-y-0.5"
              >
                <LogOut className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                Выход
              </button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="group relative overflow-hidden rounded-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-white/50 dark:border-gray-700/50 p-4 shadow-lg shadow-indigo-500/5 transition-all hover:shadow-xl hover:shadow-indigo-500/10 hover:-translate-y-1 stagger-1 animate-fade-in-up">
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-blue-500/10 to-cyan-500/10 rounded-full -translate-y-12 translate-x-12" />
              <div className="relative">
                <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-1">
                  <LayoutGrid className="h-3 w-3" />
                  <span className="text-xs font-medium">Привычек</span>
                </div>
                <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                  {totalHabits}
                </div>
              </div>
            </div>

            <div className="group relative overflow-hidden rounded-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-white/50 dark:border-gray-700/50 p-4 shadow-lg shadow-indigo-500/5 transition-all hover:shadow-xl hover:shadow-indigo-500/10 hover:-translate-y-1 stagger-2 animate-fade-in-up">
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-green-500/10 to-emerald-500/10 rounded-full -translate-y-12 translate-x-12" />
              <div className="relative">
                <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-1">
                  <Trophy className="h-3 w-3" />
                  <span className="text-xs font-medium">Сегодня</span>
                </div>
                <div className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                  {completedToday}
                </div>
              </div>
            </div>

            {/* Streak Card */}
            {user?.stats && (
              <div className="group relative overflow-hidden rounded-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-white/50 dark:border-gray-700/50 p-4 shadow-lg shadow-indigo-500/5 transition-all hover:shadow-xl hover:shadow-indigo-500/10 hover:-translate-y-1 stagger-3 animate-fade-in-up">
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-orange-500/10 to-red-500/10 rounded-full -translate-y-12 translate-x-12" />
                <div className="relative">
                  <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-1">
                    <span className="text-sm">🔥</span>
                    <span className="text-xs font-medium">Серия</span>
                  </div>
                  <div className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                    {user.stats.currentStreak} дней
                  </div>
                </div>
              </div>
            )}

            {/* Total Completed */}
            {user?.stats && (
              <div className="group relative overflow-hidden rounded-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-white/50 dark:border-gray-700/50 p-4 shadow-lg shadow-indigo-500/5 transition-all hover:shadow-xl hover:shadow-indigo-500/10 hover:-translate-y-1 stagger-4 animate-fade-in-up">
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-full -translate-y-12 translate-x-12" />
                <div className="relative">
                  <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-1">
                    <span className="text-sm">⭐</span>
                    <span className="text-xs font-medium">Всего</span>
                  </div>
                  <div className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                    {user.stats.totalHabitsCompleted}
                  </div>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Level Progress Card (only show if user has stats) */}
        {user?.stats && activeTab === 'tracker' && (
          <div className="mb-8 animate-fade-in-up stagger-5">
            <UserLevelBadge stats={user.stats} />
          </div>
        )}

        {/* Tabs */}
        <div className="mb-6 animate-fade-in-up">
          <div className="inline-flex p-1 rounded-xl bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-white/50 dark:border-gray-700/50 shadow-lg shadow-indigo-500/5">
            <button
              onClick={() => setActiveTab('tracker')}
              className={cn(
                "relative flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-semibold transition-all",
                activeTab === 'tracker' 
                  ? "text-white" 
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-gray-700/50"
              )}
            >
              {activeTab === 'tracker' && (
                <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 shadow-lg shadow-indigo-500/30" />
              )}
              <LayoutGrid className="h-4 w-4 relative z-10" />
              <span className="relative z-10">Трекер</span>
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={cn(
                "relative flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-semibold transition-all",
                activeTab === 'analytics' 
                  ? "text-white" 
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-gray-700/50"
              )}
            >
              {activeTab === 'analytics' && (
                <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 shadow-lg shadow-indigo-500/30" />
              )}
              <BarChart3 className="h-4 w-4 relative z-10" />
              <span className="relative z-10">Аналитика</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 p-4 text-sm text-red-700 dark:text-red-300 animate-fade-in-up">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-4 border-indigo-200 dark:border-indigo-800" />
              <div className="absolute inset-0 w-16 h-16 rounded-full border-4 border-indigo-600 dark:border-indigo-400 border-t-transparent animate-spin" />
            </div>
          </div>
        ) : (
          activeTab === 'tracker' ? (
            <div className="space-y-6 animate-fade-in-up">
              {categories.length === 0 && habits.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-indigo-200 dark:border-indigo-700 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm py-16 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/50 dark:to-purple-900/50 flex items-center justify-center mb-4 animate-float">
                    <FolderPlus className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <h3 className={cn(
                    "text-xl font-bold mb-2",
                    resolvedTheme === 'dark' ? "text-white" : "text-gray-900"
                  )}>
                    Начните сейчас!
                  </h3>
                  <p className={cn(
                    "mb-6 max-w-md text-sm",
                    resolvedTheme === 'dark' ? "text-gray-400" : "text-gray-600"
                  )}>
                    Создайте первую категорию и начните отслеживать свои привычки
                  </p>
                  <button
                    onClick={() => setIsCategoryModalOpen(true)}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition-all hover:shadow-xl hover:shadow-indigo-500/40 hover:-translate-y-1 hover:scale-105"
                  >
                    <Plus className="h-4 w-4" />
                    Создать категорию
                  </button>
                </div>
              ) : (
                categories.map(category => {
                  const categoryHabits = habits.filter(h => h.categoryId === category.id);
                  if (categoryHabits.length === 0) return null;

                  return (
                    <div key={category.id} className="space-y-3">
                      <div className="flex items-center justify-between px-2">
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-4 h-4 rounded-full shadow-md"
                            style={{ 
                              backgroundColor: category.color,
                              boxShadow: `0 2px 8px ${category.color}40`
                            }}
                          />
                          <h2 className={cn(
                            "text-lg font-bold",
                            resolvedTheme === 'dark' ? "text-white" : "text-gray-900"
                          )}>
                            {category.name}
                          </h2>
                          <span className="px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-xs font-medium text-gray-600 dark:text-gray-400">
                            {categoryHabits.length}
                          </span>
                        </div>
                        <button
                          onClick={() => {
                            if (confirm(`Удалить категорию "${category.name}" и все её привычки?`)) {
                              deleteCategory(category.id);
                            }
                          }}
                          className="text-xs font-medium text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 px-2 py-1 rounded transition-colors"
                        >
                          Удалить
                        </button>
                      </div>
                      <HabitGrid
                        habits={categoryHabits}
                        records={records}
                        onToggleRecord={handleToggleRecord}
                        onDeleteHabit={deleteHabit}
                      />
                    </div>
                  );
                })
              )}
            </div>
          ) : (
            <AnalyticsDashboard habits={habits} records={records} categories={categories} />
          )
        )}
        </div>
      </div>

      <AddHabitModal
        isOpen={isHabitModalOpen}
        categories={categories}
        onClose={() => setIsHabitModalOpen(false)}
        onAdd={addHabit}
      />

      <AddCategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        onAdd={addCategory}
      />
    </div>
  );
}
