# 🎯 Habit Tracker - Web App

Полнофункциональное веб-приложение для отслеживания привычек с геймификацией.

## 🌟 Возможности

### Типы привычек
- ✅ **Бинарные** (Да/Нет) — мгновенная фиксация
- 📊 **Количественные** (литры воды, шаги, калории)
- ⏱️ **Временные** (минуты чтения, медитации)

### Геймификация
- ⭐ XP система (10 база + 5 бонус за серию)
- 🏆 Уровни: floor(sqrt(xp/100)) + 1
- 🎖️ 7 достижений
- 🔥 Отслеживание серий
- 🎊 Конфетти при повышении уровня

### Функции
- 📊 Статистика по каждой привычке
- 📅 Настройка частоты (ежедневно, будни, выходные)
- ⏰ Напоминания (несколько времён)
- 😊 Настроение и заметки к каждой записи
- ⏱️ Таймер для временных привычек
- 🌙 Тёмная тема
- 📱 PWA поддержка
- 📱 Адаптивный дизайн (мобильные + ПК)

## 🛠️ Технологии

- **Frontend:** React 19, TypeScript, Vite
- **Стили:** Tailwind CSS 4, Framer Motion
- **Дата:** date-fns
- **Бэкенд:** Node.js, Express, SQLite
- **Деплой:** PM2

## 🚀 Развертывание

### Требования
- Node.js 18+
- npm или pnpm

### Установка

```bash
# Клонируйте репозиторий
git clone https://github.com/tijuhuveritapi15887-lgtm/habit-tracker-web.git
cd habit-tracker-web

# Установите зависимости
npm install

# Запустите в режиме разработки
npm run dev

# Соберите для продакшена
npm run build
```

### Переменные окружения

Создайте файл `.env`:
```env
VITE_API_URL=http://your-api-server:5000/api
```

## 📡 API

Приложение требует бэкенд API. Эндпоинты:

- `POST /api/auth/register` — регистрация
- `POST /api/auth/login` — вход
- `GET /api/auth/me` — данные пользователя
- `GET /api/habits` — список привычек
- `POST /api/habits` — создать привычку
- `DELETE /api/habits/:id` — удалить привычку
- `GET /api/categories` — список категорий
- `POST /api/categories` — создать категорию
- `GET /api/records` — список записей
- `POST /api/records` — создать запись

## 🎨 Структура проекта

```
src/
├── domain/           # Domain entities
│   └── entities/
├── infrastructure/   # API clients
│   └── storage/
├── presentation/     # UI components
│   ├── components/
│   ├── contexts/
│   ├── hooks/
│   └── pages/
└── shared/          # Utilities
    └── utils/
```

## 📱 Связанные проекты

- **Mobile App:** [habit-tracker-mobile](https://github.com/tijuhuveritapi15887-lgtm/habit-tracker-mobile)
- **API Server:** Node.js + Express + SQLite

## 🔗 Демо

- **Frontend:** http://216.57.105.224:3002/
- **API:** http://216.57.105.224:5000/api

## 📄 Лицензия

MIT

## 👨‍💻 Автор

Создано с помощью Ноябрь (AI-ассистент)
