import React, { useState } from 'react';
import { X, MessageSquare, Save } from 'lucide-react';
import { cn } from '../../shared/utils/cn';

interface HabitNoteProps {
  habitId: string;
  habitTitle: string;
  date: string;
  initialNote?: string;
  onSave: (habitId: string, date: string, note: string) => void;
  onClose: () => void;
}

export function HabitNoteModal({ habitId, habitTitle, date, initialNote = '', onSave, onClose }: HabitNoteProps) {
  const [note, setNote] = useState(initialNote);

  const handleSave = () => {
    onSave(habitId, date, note);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative w-full max-w-md modal-animate">
        <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-gray-800 shadow-2xl">
          {/* Gradient Top Border */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500" />
          
          <div className="p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg">
                  <MessageSquare className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">Заметка</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{habitTitle}</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="rounded-lg p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Date */}
            <div className="mb-4 text-sm text-gray-500 dark:text-gray-400">
              {new Date(date).toLocaleDateString('ru-RU', { 
                day: 'numeric', 
                month: 'long', 
                year: 'numeric' 
              })}
            </div>

            {/* Note Input */}
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Как прошёл день? Что помогло или мешало?"
              className="w-full h-40 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-4 py-3 text-gray-900 dark:text-white placeholder-gray-400 resize-none transition-all focus:border-green-500 focus:ring-4 focus:ring-green-500/10"
            />

            {/* Buttons */}
            <div className="flex gap-3 mt-6">
              <button
                onClick={onClose}
                className="flex-1 py-3 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              >
                Отмена
              </button>
              <button
                onClick={handleSave}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold shadow-lg shadow-green-500/30 hover:shadow-xl hover:shadow-green-500/40 transition-all"
              >
                <Save className="w-4 h-4" />
                Сохранить
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Note Button Component
export function NoteButton({ 
  hasNote, 
  onClick 
}: { 
  hasNote: boolean; 
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-8 h-8 rounded-lg flex items-center justify-center transition-all",
        hasNote
          ? "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
          : "bg-gray-100 dark:bg-gray-800 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
      )}
    >
      <MessageSquare className="w-4 h-4" />
    </button>
  );
}
