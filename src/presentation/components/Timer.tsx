import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Square, RotateCcw } from 'lucide-react';
import { cn } from '../../shared/utils/cn';

interface TimerProps {
  initialDuration?: number; // in seconds
  onDurationChange?: (duration: number) => void;
  autoStart?: boolean;
}

export function Timer({ initialDuration = 0, onDurationChange, autoStart = false }: TimerProps) {
  const [seconds, setSeconds] = useState(initialDuration);
  const [isRunning, setIsRunning] = useState(autoStart);
  const [isPaused, setIsPaused] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isRunning && !isPaused) {
      intervalRef.current = setInterval(() => {
        setSeconds(prev => {
          const newSeconds = prev + 1;
          onDurationChange?.(newSeconds);
          return newSeconds;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, isPaused, onDurationChange]);

  const handleStart = () => {
    setIsRunning(true);
    setIsPaused(false);
  };

  const handlePause = () => {
    setIsPaused(true);
  };

  const handleResume = () => {
    setIsPaused(false);
  };

  const handleStop = () => {
    setIsRunning(false);
    setIsPaused(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  };

  const handleReset = () => {
    handleStop();
    setSeconds(0);
    onDurationChange?.(0);
  };

  const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Timer Display */}
      <div className={cn(
        "text-5xl font-mono font-bold tracking-wider",
        isRunning && !isPaused ? "text-indigo-600 dark:text-indigo-400" : "text-gray-900 dark:text-white"
      )}>
        {formatTime(seconds)}
      </div>

      {/* Controls */}
      <div className="flex gap-2">
        {!isRunning ? (
          <button
            onClick={handleStart}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all"
          >
            <Play className="w-4 h-4" />
            Старт
          </button>
        ) : isPaused ? (
          <button
            onClick={handleResume}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all"
          >
            <Play className="w-4 h-4" />
            Продолжить
          </button>
        ) : (
          <button
            onClick={handlePause}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-yellow-500 to-orange-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all"
          >
            <Pause className="w-4 h-4" />
            Пауза
          </button>
        )}

        {isRunning && (
          <button
            onClick={handleStop}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-500 to-pink-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all"
          >
            <Square className="w-4 h-4" />
            Стоп
          </button>
        )}

        {seconds > 0 && !isRunning && (
          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            Сброс
          </button>
        )}
      </div>

      {isRunning && (
        <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
          <div className={cn(
            "w-1.5 h-1.5 rounded-full",
            isPaused ? "bg-yellow-500" : "bg-green-500 animate-pulse"
          )} />
          {isPaused ? 'Пауза' : 'Запущен'}
        </div>
      )}
    </div>
  );
}
