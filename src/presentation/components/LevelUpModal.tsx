import React from 'react';
import { cn } from '../../shared/utils/cn';

interface LevelUpModalProps {
  level: number;
  title: string;
  icon: string;
  xpGained: number;
  onClose: () => void;
}

export function LevelUpModal({ level, title, icon, xpGained, onClose }: LevelUpModalProps) {
  React.useEffect(() => {
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative w-full max-w-sm modal-animate">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 p-8 shadow-2xl">
          {/* Particle Effects */}
          <div className="absolute inset-0 overflow-hidden">
            {Array.from({ length: 20 }).map((_, i) => (
              <div
                key={i}
                className="absolute w-2 h-2 bg-white/30 rounded-full"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animation: `float ${2 + Math.random() * 2}s ease-in-out infinite`,
                  animationDelay: `${Math.random() * 2}s`
                }}
              />
            ))}
          </div>

          <div className="relative text-center">
            {/* Icon */}
            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-white/20 backdrop-blur-sm mb-6 animate-bounce">
              <span className="text-6xl">{icon}</span>
            </div>

            {/* Title */}
            <h2 className="text-3xl font-bold text-white mb-2">
              Уровень повышен!
            </h2>
            <p className="text-xl text-white/80 mb-4">
              {title}
            </p>

            {/* Level Badge */}
            <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-white/20 backdrop-blur-sm">
              <span className="text-4xl font-bold text-white">Lv.{level}</span>
            </div>

            {/* XP Gained */}
            <div className="mt-6 text-white/60">
              +{xpGained} XP
            </div>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="mt-6 px-6 py-2 rounded-full bg-white/20 backdrop-blur-sm text-white font-semibold hover:bg-white/30 transition-colors"
            >
              Продолжить
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
