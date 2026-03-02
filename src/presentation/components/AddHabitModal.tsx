import { useState, useEffect } from "react";
import { X, Sparkles, Bell } from "lucide-react";
import { cn } from "../../shared/utils/cn";
import { Category } from "../../domain/entities/Category";

interface AddHabitModalProps {
  isOpen: boolean;
  categories: Category[];
  onClose: () => void;
  onAdd: (habit: {
    categoryId: string;
    title: string;
    description: string;
    color: string;
    type: 'binary' | 'quantity' | 'time';
    goal: number;
    unit: string;
    step: number;
    icon: string;
    frequency: string;
    reminderTimes: string[];
  }) => Promise<boolean>;
}

const COLORS = [
  { hex: "#ef4444", name: "Красный" },
  { hex: "#f97316", name: "Оранжевый" },
  { hex: "#eab308", name: "Жёлтый" },
  { hex: "#22c55e", name: "Зелёный" },
  { hex: "#3b82f6", name: "Синий" },
  { hex: "#6366f1", name: "Индиго" },
  { hex: "#a855f7", name: "Фиолетовый" },
  { hex: "#ec4899", name: "Розовый" },
];

const HABIT_TYPES = [
  { value: 'binary', label: 'Да/Нет', example: 'Зарядка, Медитация' },
  { value: 'quantity', label: 'Количество', example: 'Вода: 5л, Шаги: 10000' },
  { value: 'time', label: 'Время', example: 'Чтение: 30мин' },
];

const FREQUENCY_OPTIONS = [
  { value: 'daily', label: 'Ежедневно', description: 'Каждый день' },
  { value: 'weekdays', label: 'По будням', description: 'Пн-Пт' },
  { value: 'weekends', label: 'По выходным', description: 'Сб-Вс' },
  { value: 'custom', label: 'Выбрать дни', description: 'Настроить' },
];

const SUGGESTED_ICONS = ['💪', '💧', '📖', '🧘', '🏃', '🥗', '💤', '📝', '🎯', '⏰', '🚭', '✓'];

export function AddHabitModal({ isOpen, categories, onClose, onAdd }: AddHabitModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [color, setColor] = useState(COLORS[3].hex);
  const [type, setType] = useState<'binary' | 'quantity' | 'time'>('binary');
  const [goal, setGoal] = useState(1);
  const [unit, setUnit] = useState("");
  const [step, setStep] = useState(1);
  const [icon, setIcon] = useState("💪");
  const [frequency, setFrequency] = useState("daily");
  const [selectedDays, setSelectedDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderTimes, setReminderTimes] = useState<string[]>(["09:00"]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Auto-select first category when categories load or modal opens
  useEffect(() => {
    if (isOpen && categories.length > 0 && !categoryId) {
      setCategoryId(categories[0].id);
    }
  }, [isOpen, categories, categoryId]);

  // Reset when modal closes
  useEffect(() => {
    if (!isOpen) {
      setTitle("");
      setDescription("");
      setCategoryId("");
      setColor(COLORS[3].hex);
      setType('binary');
      setGoal(1);
      setUnit("");
      setStep(1);
      setIcon("💪");
      setFrequency("daily");
      setSelectedDays([0, 1, 2, 3, 4, 5, 6]);
      setReminderEnabled(false);
      setReminderTimes(["09:00"]);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // If no categoryId, try to use first category
    const targetCategoryId = categoryId || (categories.length > 0 ? categories[0].id : null);
    
    if (!targetCategoryId) {
      alert("Сначала создайте категорию!");
      return;
    }
    
    setIsSubmitting(true);
    try {
      const freqString = frequency === 'custom' 
        ? selectedDays.join(',')
        : frequency;
      
      const success = await onAdd({
        categoryId: targetCategoryId,
        title,
        description,
        color,
        type,
        goal: type === 'binary' ? 1 : goal,
        unit: type === 'binary' ? '' : unit,
        step: type === 'binary' ? 1 : step,
        icon,
        frequency: freqString,
        reminderTimes: reminderEnabled ? reminderTimes : []
      });
      
      if (success) {
        onClose();
      }
    } catch (error) {
      console.error('Failed to add habit:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleDay = (day: number) => {
    setSelectedDays(prev => 
      prev.includes(day) 
        ? prev.filter(d => d !== day)
        : [...prev, day].sort()
    );
  };

  const addReminderTime = () => {
    setReminderTimes(prev => [...prev, "09:00"]);
  };

  const removeReminderTime = (index: number) => {
    setReminderTimes(prev => prev.filter((_, i) => i !== index));
  };

  const updateReminderTime = (index: number, time: string) => {
    setReminderTimes(prev => prev.map((t, i) => i === index ? time : t));
  };

  const DAY_LABELS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative w-full max-w-lg modal-animate max-h-[90vh] overflow-y-auto">
        <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-gray-800 shadow-2xl">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600" />
          
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                  <Sparkles className="h-5 w-5 text-white" />
                </div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Новая привычка</h2>
              </div>
              <button onClick={onClose} className="rounded-lg p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Категория
                </label>
                {categories.length === 0 ? (
                  <p className="text-sm text-red-500">Сначала создайте категорию!</p>
                ) : (
                  <select
                    value={categoryId || categories[0]?.id}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-4 py-3 text-gray-900 dark:text-white"
                  >
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                )}
              </div>

              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Название
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-4 py-3 text-gray-900 dark:text-white"
                  placeholder="Например: Пить воду"
                  required
                  minLength={2}
                />
              </div>

              {/* Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Тип привычки
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {HABIT_TYPES.map((t) => (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => setType(t.value as any)}
                      className={cn(
                        "p-3 rounded-xl border-2 transition-all text-center",
                        type === t.value
                          ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30"
                          : "border-gray-200 dark:border-gray-700"
                      )}
                    >
                      <span className={cn(
                        "text-sm font-medium",
                        type === t.value
                          ? "text-indigo-600 dark:text-indigo-400"
                          : "text-gray-600 dark:text-gray-300"
                      )}>
                        {t.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Goal & Unit (for quantity/time) */}
              {type !== 'binary' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Цель
                    </label>
                    <input
                      type="number"
                      value={goal}
                      onChange={(e) => setGoal(Number(e.target.value))}
                      className="w-full rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-4 py-3"
                      min={0.1}
                      step={0.1}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Единица
                    </label>
                    <input
                      type="text"
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                      className="w-full rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-4 py-3"
                      placeholder="литров, минут"
                      required
                    />
                  </div>
                </div>
              )}

              {/* Step */}
              {type !== 'binary' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Шаг для кнопок +/-
                  </label>
                  <input
                    type="number"
                    value={step}
                    onChange={(e) => setStep(Number(e.target.value))}
                    className="w-full rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-4 py-3"
                    min={0.1}
                    step={0.1}
                    required
                  />
                </div>
              )}

              {/* Frequency */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Частота
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {FREQUENCY_OPTIONS.map((f) => (
                    <button
                      key={f.value}
                      type="button"
                      onClick={() => setFrequency(f.value)}
                      className={cn(
                        "p-3 rounded-xl border-2 transition-all text-left",
                        frequency === f.value
                          ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30"
                          : "border-gray-200 dark:border-gray-700"
                      )}
                    >
                      <div className={cn(
                        "text-sm font-medium",
                        frequency === f.value
                          ? "text-indigo-600 dark:text-indigo-400"
                          : "text-gray-600 dark:text-gray-300"
                      )}>
                        {f.label}
                      </div>
                      <div className="text-xs text-gray-500">{f.description}</div>
                    </button>
                  ))}
                </div>
                
                {/* Custom days selector */}
                {frequency === 'custom' && (
                  <div className="flex gap-2 mt-3">
                    {DAY_LABELS.map((day, i) => (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleDay(i)}
                        className={cn(
                          "flex-1 py-2 rounded-lg text-sm font-medium transition-all",
                          selectedDays.includes(i)
                            ? "bg-indigo-500 text-white"
                            : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
                        )}
                      >
                        {day}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Reminders */}
              <div>
                <label className="flex items-center gap-2 mb-3">
                  <input
                    type="checkbox"
                    checked={reminderEnabled}
                    onChange={(e) => setReminderEnabled(e.target.checked)}
                    className="w-4 h-4 rounded text-indigo-600"
                  />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <Bell className="w-4 h-4" />
                    Напоминания
                  </span>
                </label>
                
                {reminderEnabled && (
                  <div className="space-y-2">
                    {reminderTimes.map((time, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <input
                          type="time"
                          value={time}
                          onChange={(e) => updateReminderTime(index, e.target.value)}
                          className="flex-1 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-4 py-2 text-gray-900 dark:text-white"
                        />
                        {reminderTimes.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeReminderTime(index)}
                            className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={addReminderTime}
                      className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      + Добавить время
                    </button>
                  </div>
                )}
              </div>

              {/* Icon */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Иконка
                </label>
                <div className="flex gap-2 flex-wrap">
                  {SUGGESTED_ICONS.map((i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setIcon(i)}
                      className={cn(
                        "w-10 h-10 rounded-xl text-xl flex items-center justify-center",
                        icon === i
                          ? "bg-indigo-100 dark:bg-indigo-900/30 ring-2 ring-indigo-500"
                          : "bg-gray-100 dark:bg-gray-700"
                      )}
                    >
                      {i}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Цвет
                </label>
                <div className="flex gap-2 flex-wrap">
                  {COLORS.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setColor(c.hex)}
                      className={cn(
                        "w-10 h-10 rounded-xl",
                        color === c.hex && "ring-2 ring-offset-2 ring-indigo-500"
                      )}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  disabled={!title.trim() || isSubmitting || categories.length === 0 || (type !== 'binary' && !unit.trim())}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold disabled:opacity-50"
                >
                  {isSubmitting ? 'Создание...' : 'Создать'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
