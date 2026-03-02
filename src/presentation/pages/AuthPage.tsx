import { useState } from "react";
import { Sparkles, LogIn, UserPlus, Loader2, Moon, Sun } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import { cn } from "../../shared/utils/cn";

export function AuthPage() {
  const { login, register, error, clearError, loading } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    if (!username.trim() || !password.trim()) {
      return;
    }

    if (!isLogin && password !== confirmPassword) {
      return;
    }

    if (isLogin) {
      await login(username.trim(), password);
    } else {
      await register(username.trim(), password);
    }
  };

  return (
    <div className={cn(
      "min-h-screen flex items-center justify-center p-4 relative overflow-hidden transition-colors duration-300",
      resolvedTheme === 'dark' 
        ? "bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950"
        : "bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100"
    )}>
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-full blur-3xl animate-float" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-br from-blue-400/20 to-cyan-400/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-br from-indigo-400/10 to-purple-400/10 rounded-full blur-3xl" />
      </div>

      {/* Theme Toggle */}
      <button
        onClick={toggleTheme}
        className="absolute top-4 right-4 p-3 rounded-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-white/50 dark:border-gray-700/50 text-gray-600 dark:text-gray-300 hover:shadow-lg transition-all"
      >
        {resolvedTheme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
      </button>

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8 animate-fade-in-up">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-xl shadow-indigo-500/30 mb-4">
            <Sparkles className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
            Трекер Привычек
          </h1>
          <p className={cn(
            "mt-2",
            resolvedTheme === 'dark' ? "text-gray-400" : "text-gray-600"
          )}>
            {isLogin ? 'Войдите в аккаунт' : 'Создайте аккаунт'}
          </p>
        </div>

        {/* Card */}
        <div className={cn(
          "relative overflow-hidden rounded-3xl backdrop-blur-xl border shadow-2xl shadow-indigo-500/10 animate-fade-in-up stagger-1",
          resolvedTheme === 'dark'
            ? "bg-gray-800/80 border-gray-700/50"
            : "bg-white/80 border-white/50"
        )}>
          {/* Gradient Top Border */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600" />
          
          {/* Glow Effect */}
          <div className="absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br from-indigo-400/30 to-purple-400/30 rounded-full blur-3xl" />

          <div className="relative p-8">
            {/* Tab Switcher */}
            <div className={cn(
              "flex gap-2 mb-8 p-1.5 rounded-2xl",
              resolvedTheme === 'dark' ? "bg-gray-700/80" : "bg-gray-100/80"
            )}>
              <button
                onClick={() => { setIsLogin(true); clearError(); }}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition-all",
                  isLogin 
                    ? resolvedTheme === 'dark'
                      ? "bg-gray-600 text-white shadow-md"
                      : "bg-white text-gray-900 shadow-md"
                    : resolvedTheme === 'dark'
                      ? "text-gray-400 hover:text-white"
                      : "text-gray-600 hover:text-gray-900"
                )}
              >
                <LogIn className="h-4 w-4" />
                Вход
              </button>
              <button
                onClick={() => { setIsLogin(false); clearError(); }}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition-all",
                  !isLogin 
                    ? resolvedTheme === 'dark'
                      ? "bg-gray-600 text-white shadow-md"
                      : "bg-white text-gray-900 shadow-md"
                    : resolvedTheme === 'dark'
                      ? "text-gray-400 hover:text-white"
                      : "text-gray-600 hover:text-gray-900"
                )}
              >
                <UserPlus className="h-4 w-4" />
                Регистрация
              </button>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm animate-fade-in-up">
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Username */}
              <div className="space-y-2">
                <label htmlFor="username" className={cn(
                  "block text-sm font-semibold",
                  resolvedTheme === 'dark' ? "text-gray-300" : "text-gray-700"
                )}>
                  Имя пользователя
                </label>
                <input
                  id="username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className={cn(
                    "w-full rounded-xl border-2 px-4 py-3 placeholder-gray-400 transition-all focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10",
                    resolvedTheme === 'dark'
                      ? "border-gray-700 bg-gray-900/50 text-white focus:bg-gray-900"
                      : "border-gray-200 bg-gray-50/50 text-gray-900 focus:bg-white"
                  )}
                  placeholder="Введите имя"
                  minLength={3}
                />
              </div>

              {/* Password */}
              <div className="space-y-2">
                <label htmlFor="password" className={cn(
                  "block text-sm font-semibold",
                  resolvedTheme === 'dark' ? "text-gray-300" : "text-gray-700"
                )}>
                  Пароль
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={cn(
                    "w-full rounded-xl border-2 px-4 py-3 placeholder-gray-400 transition-all focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10",
                    resolvedTheme === 'dark'
                      ? "border-gray-700 bg-gray-900/50 text-white focus:bg-gray-900"
                      : "border-gray-200 bg-gray-50/50 text-gray-900 focus:bg-white"
                  )}
                  placeholder="Введите пароль"
                  minLength={4}
                />
              </div>

              {/* Confirm Password (Register only) */}
              {!isLogin && (
                <div className="space-y-2 animate-fade-in-up">
                  <label htmlFor="confirmPassword" className={cn(
                    "block text-sm font-semibold",
                    resolvedTheme === 'dark' ? "text-gray-300" : "text-gray-700"
                  )}>
                    Подтвердите пароль
                  </label>
                  <input
                    id="confirmPassword"
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={cn(
                      "w-full rounded-xl border-2 px-4 py-3 placeholder-gray-400 transition-all focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10",
                      resolvedTheme === 'dark'
                        ? "border-gray-700 bg-gray-900/50 text-white focus:bg-gray-900"
                        : "border-gray-200 bg-gray-50/50 text-gray-900 focus:bg-white"
                    )}
                    placeholder="Повторите пароль"
                    minLength={4}
                  />
                  {confirmPassword && password !== confirmPassword && (
                    <p className="text-red-500 text-sm">Пароли не совпадают</p>
                  )}
                </div>
              )}

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading || !username.trim() || !password.trim() || (!isLogin && password !== confirmPassword)}
                  className="group relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4 text-base font-semibold text-white shadow-lg shadow-indigo-500/30 transition-all hover:shadow-xl hover:shadow-indigo-500/40 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    {loading ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Загрузка...
                      </>
                    ) : isLogin ? (
                      <>
                        <LogIn className="h-5 w-5" />
                        Войти
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-5 w-5" />
                        Создать аккаунт
                      </>
                    )}
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                </button>
              </div>
            </form>

            {/* Switch Mode Link */}
            <div className={cn(
              "mt-6 text-center text-sm",
              resolvedTheme === 'dark' ? "text-gray-400" : "text-gray-600"
            )}>
              {isLogin ? (
                <>
                  Нет аккаунта?{' '}
                  <button
                    onClick={() => { setIsLogin(false); clearError(); }}
                    className="font-semibold text-indigo-500 hover:text-indigo-400"
                  >
                    Зарегистрироваться
                  </button>
                </>
              ) : (
                <>
                  Уже есть аккаунт?{' '}
                  <button
                    onClick={() => { setIsLogin(true); clearError(); }}
                    className="font-semibold text-indigo-500 hover:text-indigo-400"
                  >
                    Войти
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className={cn(
          "text-center text-sm mt-6 animate-fade-in-up stagger-2",
          resolvedTheme === 'dark' ? "text-gray-500" : "text-gray-500"
        )}>
          Ваши данные защищены и доступны только вам 🔒
        </p>
      </div>
    </div>
  );
}
