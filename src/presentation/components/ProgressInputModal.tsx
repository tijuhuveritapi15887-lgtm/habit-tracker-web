import React, { useState, useEffect } from 'react';
import { X, Plus, Minus, Check, MessageSquare } from 'lucide-react';
import { cn } from '../../shared/utils/cn';
import { Timer } from './Timer';

interface ProgressInputModalProps {
  isOpen: boolean;
  habit: {
    id: string;
    title: string;
    type: 'binary' | 'quantity' | 'time';
    goal: number;
    unit: string;
    step: number;
    color: string;
    icon: string;
  };
  date: string;
  currentValue: number;
  currentNote?: string;
  currentMood?: number;
  onClose: () => void;
  onSave: (value: number, completed: boolean, mood?: number, note?: string) => void;
}

const MOOD_EMOJIS = [
  { value: 1, emoji: '😢', label: 'Плохо' },
  { value: 2, emoji: '😐', label: 'Так себе' },
  { value: 3, emoji: '🙂', label: 'Нормально' },
  { value: 4, emoji: '😄', label: 'Хорошо' },
  { value: 5, emoji: '🤩', label: 'Отлично' },
];

export function ProgressInputModal({
  isOpen,
  habit,
  date,
  currentValue,
  currentNote = '',
  currentMood,
  onClose,
  onSave
}: ProgressInputModalProps) {
  const [value, setValue] = useState(currentValue);
  const [inputValue, setInputValue] = useState(currentValue.toString());
  const [timerSeconds, setTimerSeconds] = useState(currentValue * 60);
  const [mood, setMood] = useState<number | undefined>(currentMood);
  const [note, setNote] = useState(currentNote);
  const [showNoteInput, setShowNoteInput] = useState(!!currentNote);

  useEffect(() => {
    if (isOpen) {
      setValue(currentValue);
      setInputValue(currentValue.toString());
      setTimerSeconds(currentValue * 60);
      setMood(currentMood);
      setNote(currentNote);
      setShowNoteInput(!!currentNote);
    }
  }, [isOpen, currentValue, currentNote, currentMood]);

  if (!isOpen) return null;

  const goal = habit.goal || 1;
  const step = habit.step || 1;
  const progress = Math.min((value / goal) * 100, 100);
  const isCompleted = value >= goal;

  const handleStepAdd = () => {
    const newValue = value + step;
    setValue(newValue);
    setInputValue(newValue.toString());
  };

  const handleStepSubtract = () => {
    const newValue = Math.max(0, value - step);
    setValue(newValue);
    setInputValue(newValue.toString());
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputValue(val);
    const num = parseFloat(val);
    if (!isNaN(num) && num >= 0) {
      setValue(num);
    }
  };

  const handleInputBlur = () => {
    const num = parseFloat(inputValue);
    if (isNaN(num) || num < 0) {
      setValue(0);
      setInputValue('0');
    }
  };

  const handleTimerDurationChange = (seconds: number) => {
    setTimerSeconds(seconds);
    const minutes = seconds / 60;
    setValue(minutes);
    setInputValue(minutes.toFixed(1));
  };

  const handleSave = () => {
    onSave(value, isCompleted, mood, note);
    onClose();
  };

  const formatDate = () => {
    const d = new Date(date);
    return d.toLocaleDateString('ru-RU', { 
      day: 'numeric', 
      month: 'long',
      weekday: 'short'
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative w-full h-[90vh] sm:h-auto sm:max-w-md bg-white dark:bg-gray-800 shadow-2xl rounded-t-3xl sm:rounded-2xl overflow-hidden">
        <div className="h-1" style={{ background: `linear-gradient(135deg, ${habit.color}, ${habit.color}aa)` }} />
        
        <div className="h-full sm:h-auto overflow-y-auto p-5 pb-24 sm:pb-5">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center text-xl"
                  style={{ backgroundColor: habit.color }}
                >
                  {habit.icon}
                </div>
                <div>
                  <h2 className="text-base font-bold text-gray-900 dark:text-white">{habit.title}</h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{formatDate()}</p>
                </div>
              </div>
              <button onClick={onClose} className="rounded-lg p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Progress Bar */}
            <div className="mb-4">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600 dark:text-gray-400">Прогресс</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {habit.type === 'time' 
                    ? `${Math.floor(value)} мин / ${goal} ${habit.unit}`
                    : `${value.toFixed(1)} / ${goal} ${habit.unit}`
                  }
                </span>
              </div>
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className="h-full rounded-full transition-all duration-300"
                  style={{ 
                    width: `${progress}%`,
                    backgroundColor: isCompleted ? '#22c55e' : habit.color
                  }}
                />
              </div>
              <div className="flex justify-between text-xs mt-1">
                <span className="text-gray-400">{Math.round(progress)}%</span>
                {isCompleted && (
                  <span className="text-green-500 font-medium">✓ Цель достигнута!</span>
                )}
              </div>
            </div>

            {/* Input Controls */}
            {habit.type === 'time' ? (
              <>
                <div className="mb-3">
                  <Timer
                    initialDuration={timerSeconds}
                    onDurationChange={handleTimerDurationChange}
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">
                    Или введите вручную:
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleStepSubtract}
                      className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center"
                    >
                      <Minus className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                    </button>
                    <div className="flex-1 flex items-center gap-2">
                      <input
                        type="number"
                        value={inputValue}
                        onChange={handleInputChange}
                        onBlur={handleInputBlur}
                        className="flex-1 text-center text-xl font-bold bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-gray-900 dark:text-white"
                        min={0}
                        step={step}
                      />
                      <span className="text-sm text-gray-600 dark:text-gray-400">{habit.unit}</span>
                    </div>
                    <button
                      onClick={handleStepAdd}
                      className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center"
                    >
                      <Plus className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center justify-center gap-3 mb-3">
                  <button
                    onClick={handleStepSubtract}
                    className="w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center"
                  >
                    <Minus className="w-6 h-6 text-gray-600 dark:text-gray-300" />
                  </button>
                  <input
                    type="text"
                    value={inputValue}
                    onChange={handleInputChange}
                    onBlur={handleInputBlur}
                    className="flex-1 text-center text-2xl font-bold bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-gray-900 dark:text-white"
                  />
                  <button
                    onClick={handleStepAdd}
                    className="w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center"
                  >
                    <Plus className="w-6 h-6 text-gray-600 dark:text-gray-300" />
                  </button>
                </div>
                <div className="flex gap-2 mb-4">
                  <button onClick={() => { setValue(goal * 0.25); setInputValue((goal * 0.25).toString()); }} className="flex-1 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-xs font-medium text-gray-700 dark:text-gray-300">25%</button>
                  <button onClick={() => { setValue(goal * 0.5); setInputValue((goal * 0.5).toString()); }} className="flex-1 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-xs font-medium text-gray-700 dark:text-gray-300">50%</button>
                  <button onClick={() => { setValue(goal * 0.75); setInputValue((goal * 0.75).toString()); }} className="flex-1 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-xs font-medium text-gray-700 dark:text-gray-300">75%</button>
                  <button onClick={() => { setValue(goal); setInputValue(goal.toString()); }} className="flex-1 py-1.5 rounded-lg bg-green-100 dark:bg-green-900/30 text-xs font-medium text-green-700 dark:text-green-400">100%</button>
                </div>
              </>
            )}

            {/* Mood Selector */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Настроение
              </label>
              <div className="flex gap-2">
                {MOOD_EMOJIS.map((m) => (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => setMood(mood === m.value ? undefined : m.value)}
                    className={cn(
                      "flex-1 py-2 rounded-lg text-2xl transition-all",
                      mood === m.value
                        ? "bg-indigo-100 dark:bg-indigo-900/30 ring-2 ring-indigo-500 scale-110"
                        : "bg-gray-100 dark:bg-gray-700 hover:scale-105"
                    )}
                    title={m.label}
                  >
                    {m.emoji}
                  </button>
                ))}
              </div>
            </div>

            {/* Note */}
            <div className="mb-4">
              {!showNoteInput ? (
                <button
                  onClick={() => setShowNoteInput(true)}
                  className="w-full flex items-center justify-center gap-2 py-2 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-indigo-400 hover:text-indigo-500 transition-all text-sm"
                >
                  <MessageSquare className="w-4 h-4" />
                  Добавить заметку
                </button>
              ) : (
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Заметка
                  </label>
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Как прошёл день?"
                    className="w-full h-14 rounded-lg border-2 border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 resize-none"
                  />
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button onClick={onClose} className="flex-1 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold">
                Отмена
              </button>
              <button
                onClick={handleSave}
                className={cn(
                  "flex-1 py-2.5 rounded-xl font-semibold flex items-center justify-center gap-2",
                  isCompleted ? "bg-green-500 text-white" : "bg-gradient-to-r from-indigo-600 to-purple-600 text-white"
                )}
              >
                {isCompleted ? (
                  <>
                    <Check className="w-5 h-5" />
                    Готово
                  </>
                ) : 'Сохранить'}
              </button>
            </div>
          </div>
        </div>
      </div>
  );
}
