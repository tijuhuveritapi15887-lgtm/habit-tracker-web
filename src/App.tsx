import { Dashboard } from "./presentation/pages/Dashboard";
import { AuthProvider, useAuth } from "./presentation/contexts/AuthContext";
import { ThemeProvider } from "./presentation/contexts/ThemeContext";
import { AuthPage } from "./presentation/pages/AuthPage";

function AppContent() {
  const { user, loading, logout } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-indigo-950 flex items-center justify-center transition-colors">
        <div className="relative">
          <div className="w-16 h-16 rounded-full border-4 border-indigo-200 dark:border-indigo-800" />
          <div className="absolute inset-0 w-16 h-16 rounded-full border-4 border-indigo-600 dark:border-indigo-400 border-t-transparent animate-spin" />
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  return <Dashboard onLogout={logout} />;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}
