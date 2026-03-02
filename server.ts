import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Database
const db = new Database(path.join(__dirname, 'habits.db'));

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    passwordHash TEXT NOT NULL,
    createdAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS user_stats (
    userId TEXT PRIMARY KEY,
    totalXP INTEGER NOT NULL DEFAULT 0,
    level INTEGER NOT NULL DEFAULT 1,
    totalHabitsCompleted INTEGER NOT NULL DEFAULT 0,
    longestStreak INTEGER NOT NULL DEFAULT 0,
    currentStreak INTEGER NOT NULL DEFAULT 0,
    lastActivityDate TEXT,
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS achievements (
    id TEXT PRIMARY KEY,
    userId TEXT NOT NULL,
    type TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    icon TEXT NOT NULL,
    unlockedAt TEXT NOT NULL,
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    userId TEXT NOT NULL,
    name TEXT NOT NULL,
    color TEXT NOT NULL,
    createdAt TEXT NOT NULL,
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS habits (
    id TEXT PRIMARY KEY,
    userId TEXT NOT NULL,
    categoryId TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    color TEXT NOT NULL,
    createdAt TEXT NOT NULL,
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (categoryId) REFERENCES categories(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS records (
    habitId TEXT NOT NULL,
    userId TEXT NOT NULL,
    date TEXT NOT NULL,
    completed INTEGER NOT NULL DEFAULT 0,
    xpEarned INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (habitId, date),
    FOREIGN KEY (habitId) REFERENCES habits(id) ON DELETE CASCADE,
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_achievements_user ON achievements(userId);
  CREATE INDEX IF NOT EXISTS idx_categories_user ON categories(userId);
  CREATE INDEX IF NOT EXISTS idx_habits_user ON habits(userId);
  CREATE INDEX IF NOT EXISTS idx_habits_category ON habits(categoryId);
  CREATE INDEX IF NOT EXISTS idx_records_user ON records(userId);
  CREATE INDEX IF NOT EXISTS idx_records_habit ON records(habitId);
  CREATE INDEX IF NOT EXISTS idx_user_stats_user ON user_stats(userId);
`);

// Helper functions
const generateId = () => Math.random().toString(36).substr(2, 9);
const hashPassword = (password: string) => crypto.createHash('sha256').update(password).digest('hex');
const generateToken = () => crypto.randomBytes(32).toString('hex');

// XP and Level calculations
const calculateLevel = (xp: number): number => {
  return Math.floor(Math.sqrt(xp / 100)) + 1;
};

const calculateXPForLevel = (level: number): number => {
  return Math.pow(level - 1, 2) * 100;
};

const calculateXPForNextLevel = (level: number): number => {
  return Math.pow(level, 2) * 100;
};

const getTitleForLevel = (level: number): { title: string; icon: string } => {
  if (level <= 2) return { title: 'Новичок', icon: '🌱' };
  if (level <= 5) return { title: 'Ученик', icon: '📚' };
  if (level <= 10) return { title: 'Мастер', icon: '⚡' };
  if (level <= 15) return { title: 'Эксперт', icon: '🏆' };
  if (level <= 20) return { title: 'Чемпион', icon: '👑' };
  return { title: 'Легенда', icon: '🔥' };
};

// Check and award achievements
const checkAchievements = (userId: string, stats: any, habitsCount: number, todayCompleted: number): any[] => {
  const newAchievements: any[] = [];
  const now = new Date().toISOString();

  // Get existing achievements
  const existing = db.prepare('SELECT type FROM achievements WHERE userId = ?')
    .all(userId).map((a: any) => a.type);

  // First habit completed
  if (stats.totalHabitsCompleted >= 1 && !existing.includes('first_habit')) {
    newAchievements.push({
      id: generateId(),
      userId,
      type: 'first_habit',
      name: 'Первые шаги',
      description: 'Выполните первую привычку',
      icon: '🎯',
      unlockedAt: now
    });
  }

  // Week streak
  if (stats.currentStreak >= 7 && !existing.includes('week_streak')) {
    newAchievements.push({
      id: generateId(),
      userId,
      type: 'week_streak',
      name: 'На волне',
      description: '7 дней подряд',
      icon: '🔥',
      unlockedAt: now
    });
  }

  // Month streak
  if (stats.currentStreak >= 30 && !existing.includes('month_streak')) {
    newAchievements.push({
      id: generateId(),
      userId,
      type: 'month_streak',
      name: 'Месяц силы',
      description: '30 дней подряд',
      icon: '💪',
      unlockedAt: now
    });
  }

  // 100 habits
  if (stats.totalHabitsCompleted >= 100 && !existing.includes('hundred_habits')) {
    newAchievements.push({
      id: generateId(),
      userId,
      type: 'hundred_habits',
      name: 'Сотня',
      description: '100 привычек выполнено',
      icon: '🏆',
      unlockedAt: now
    });
  }

  // 5 habits in one day
  if (todayCompleted >= 5 && !existing.includes('five_day')) {
    newAchievements.push({
      id: generateId(),
      userId,
      type: 'five_day',
      name: 'Молния',
      description: '5 привычек за день',
      icon: '⚡',
      unlockedAt: now
    });
  }

  // Level achievements
  if (stats.level >= 5 && !existing.includes('level_5')) {
    newAchievements.push({
      id: generateId(),
      userId,
      type: 'level_5',
      name: 'Продвинутый',
      description: 'Достигните 5 уровня',
      icon: '⭐',
      unlockedAt: now
    });
  }

  if (stats.level >= 10 && !existing.includes('level_10')) {
    newAchievements.push({
      id: generateId(),
      userId,
      type: 'level_10',
      name: 'Элита',
      description: 'Достигните 10 уровня',
      icon: '🌟',
      unlockedAt: now
    });
  }

  // Insert new achievements
  newAchievements.forEach(a => {
    db.prepare('INSERT INTO achievements (id, userId, type, name, description, icon, unlockedAt) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(a.id, a.userId, a.type, a.name, a.description, a.icon, a.unlockedAt);
  });

  return newAchievements;
};

// Simple token store
const tokens = new Map<string, string>();

// Auth middleware
const authMiddleware = (req: any, res: any, next: any) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  const token = authHeader.substring(7);
  const userId = tokens.get(token);
  
  if (!userId) {
    return res.status(401).json({ error: 'Invalid token' });
  }
  
  req.userId = userId;
  next();
};

// ============ AUTH ============

app.post('/api/auth/register', (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }
    
    if (username.length < 3) {
      return res.status(400).json({ error: 'Username must be at least 3 characters' });
    }
    
    if (password.length < 4) {
      return res.status(400).json({ error: 'Password must be at least 4 characters' });
    }
    
    const id = generateId();
    const passwordHash = hashPassword(password);
    const createdAt = new Date().toISOString();
    
    try {
      db.prepare('INSERT INTO users (id, username, passwordHash, createdAt) VALUES (?, ?, ?, ?)')
        .run(id, username.toLowerCase(), passwordHash, createdAt);
      
      // Initialize user stats
      db.prepare('INSERT INTO user_stats (userId, totalXP, level, totalHabitsCompleted, longestStreak, currentStreak) VALUES (?, 0, 1, 0, 0, 0)')
        .run(id);
      
      const token = generateToken();
      tokens.set(token, id);
      
      const stats = db.prepare('SELECT * FROM user_stats WHERE userId = ?').get(id) as any;
      const title = getTitleForLevel(stats.level);
      
      res.json({ 
        token, 
        user: { 
          id, 
          username: username.toLowerCase(), 
          createdAt,
          stats: {
            ...stats,
            title: title.title,
            icon: title.icon,
            xpForNextLevel: calculateXPForNextLevel(stats.level),
            xpForCurrentLevel: calculateXPForLevel(stats.level)
          }
        } 
      });
    } catch (error: any) {
      if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        return res.status(400).json({ error: 'Username already exists' });
      }
      throw error;
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/login', (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }
    
    const passwordHash = hashPassword(password);
    const user = db.prepare('SELECT * FROM users WHERE username = ? AND passwordHash = ?')
      .get(username.toLowerCase(), passwordHash) as any;
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const token = generateToken();
    tokens.set(token, user.id);
    
    const stats = db.prepare('SELECT * FROM user_stats WHERE userId = ?').get(user.id) as any;
    const title = getTitleForLevel(stats.level);
    
    res.json({ 
      token, 
      user: { 
        id: user.id, 
        username: user.username, 
        createdAt: user.createdAt,
        stats: {
          ...stats,
          title: title.title,
          icon: title.icon,
          xpForNextLevel: calculateXPForNextLevel(stats.level),
          xpForCurrentLevel: calculateXPForLevel(stats.level)
        }
      } 
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/auth/me', authMiddleware, (req: any, res) => {
  try {
    const user = db.prepare('SELECT id, username, createdAt FROM users WHERE id = ?')
      .get(req.userId) as any;
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const stats = db.prepare('SELECT * FROM user_stats WHERE userId = ?').get(req.userId) as any;
    const title = getTitleForLevel(stats.level);
    
    res.json({
      ...user,
      stats: {
        ...stats,
        title: title.title,
        icon: title.icon,
        xpForNextLevel: calculateXPForNextLevel(stats.level),
        xpForCurrentLevel: calculateXPForLevel(stats.level)
      }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/logout', authMiddleware, (req: any, res) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.substring(7);
    if (token) {
      tokens.delete(token);
    }
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ============ STATS ============

app.get('/api/stats', authMiddleware, (req: any, res) => {
  try {
    const stats = db.prepare('SELECT * FROM user_stats WHERE userId = ?').get(req.userId) as any;
    const title = getTitleForLevel(stats.level);
    
    // Get today's completed count
    const today = new Date().toISOString().split('T')[0];
    const todayCompleted = db.prepare(`
      SELECT COUNT(*) as count FROM records 
      WHERE userId = ? AND date = ? AND completed = 1
    `).get(req.userId, today) as any;
    
    // Get achievements
    const achievements = db.prepare('SELECT * FROM achievements WHERE userId = ? ORDER BY unlockedAt DESC')
      .all(req.userId);
    
    res.json({
      ...stats,
      title: title.title,
      icon: title.icon,
      xpForNextLevel: calculateXPForNextLevel(stats.level),
      xpForCurrentLevel: calculateXPForLevel(stats.level),
      todayCompleted: todayCompleted.count,
      achievements
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ============ CATEGORIES ============

app.get('/api/categories', authMiddleware, (req: any, res) => {
  try {
    const categories = db.prepare('SELECT * FROM categories WHERE userId = ? ORDER BY createdAt DESC')
      .all(req.userId);
    res.json(categories);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/categories', authMiddleware, (req: any, res) => {
  try {
    const { name, color } = req.body;
    const id = generateId();
    const createdAt = new Date().toISOString();

    const stmt = db.prepare('INSERT INTO categories (id, userId, name, color, createdAt) VALUES (?, ?, ?, ?, ?)');
    stmt.run(id, req.userId, name, color, createdAt);

    res.json({ id, userId: req.userId, name, color, createdAt });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/categories/:id', authMiddleware, (req: any, res) => {
  try {
    const { id } = req.params;
    
    const category = db.prepare('SELECT * FROM categories WHERE id = ? AND userId = ?')
      .get(id, req.userId);
    
    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }
    
    const habitIds = db.prepare('SELECT id FROM habits WHERE categoryId = ?')
      .all(id).map((h: any) => h.id);
    habitIds.forEach((habitId: string) => {
      db.prepare('DELETE FROM records WHERE habitId = ?').run(habitId);
    });
    
    db.prepare('DELETE FROM habits WHERE categoryId = ?').run(id);
    db.prepare('DELETE FROM categories WHERE id = ?').run(id);

    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ============ HABITS ============

app.get('/api/habits', authMiddleware, (req: any, res) => {
  try {
    const habits = db.prepare('SELECT * FROM habits WHERE userId = ? ORDER BY createdAt DESC')
      .all(req.userId);
    res.json(habits);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/habits', authMiddleware, (req: any, res) => {
  try {
    const { categoryId, title, description, color } = req.body;
    
    const category = db.prepare('SELECT * FROM categories WHERE id = ? AND userId = ?')
      .get(categoryId, req.userId);
    
    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }
    
    const id = generateId();
    const createdAt = new Date().toISOString();

    const stmt = db.prepare('INSERT INTO habits (id, userId, categoryId, title, description, color, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)');
    stmt.run(id, req.userId, categoryId, title, description || null, color, createdAt);

    res.json({ id, userId: req.userId, categoryId, title, description, color, createdAt });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/habits/:id', authMiddleware, (req: any, res) => {
  try {
    const { id } = req.params;
    
    const habit = db.prepare('SELECT * FROM habits WHERE id = ? AND userId = ?')
      .get(id, req.userId);
    
    if (!habit) {
      return res.status(404).json({ error: 'Habit not found' });
    }
    
    db.prepare('DELETE FROM records WHERE habitId = ?').run(id);
    db.prepare('DELETE FROM habits WHERE id = ?').run(id);

    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ============ RECORDS ============

app.get('/api/records', authMiddleware, (req: any, res) => {
  try {
    const records = db.prepare('SELECT * FROM records WHERE userId = ?')
      .all(req.userId);
    res.json(records.map((r: any) => ({ ...r, completed: Boolean(r.completed) })));
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/records', authMiddleware, (req: any, res) => {
  try {
    const { habitId, date, completed } = req.body;
    
    const habit = db.prepare('SELECT * FROM habits WHERE id = ? AND userId = ?')
      .get(habitId, req.userId);
    
    if (!habit) {
      return res.status(404).json({ error: 'Habit not found' });
    }

    // Check if this is a new completion (not unchecking)
    const existingRecord = db.prepare('SELECT * FROM records WHERE habitId = ? AND date = ?')
      .get(habitId, date) as any;
    
    const isNewCompletion = completed && (!existingRecord || !existingRecord.completed);
    
    // Calculate XP
    let xpEarned = 0;
    if (isNewCompletion) {
      xpEarned = 10; // Base XP
      
      // Check streak bonus
      const yesterday = new Date(date);
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];
      
      const yesterdayRecord = db.prepare('SELECT completed FROM records WHERE habitId = ? AND date = ?')
        .get(habitId, yesterdayStr) as any;
      
      if (yesterdayRecord?.completed) {
        xpEarned += 5; // Streak bonus
      }
    }

    // Save record
    const stmt = db.prepare(`
      INSERT INTO records (habitId, userId, date, completed, xpEarned) 
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(habitId, date) 
      DO UPDATE SET completed = ?, xpEarned = ?
    `);
    stmt.run(habitId, req.userId, date, completed ? 1 : 0, xpEarned, completed ? 1 : 0, xpEarned);

    // Update stats if new completion
    let levelUp = null;
    let newAchievements: any[] = [];
    
    if (isNewCompletion) {
      const stats = db.prepare('SELECT * FROM user_stats WHERE userId = ?').get(req.userId) as any;
      const oldLevel = stats.level;
      
      const newXP = stats.totalXP + xpEarned;
      const newTotalCompleted = stats.totalHabitsCompleted + 1;
      const newLevel = calculateLevel(newXP);
      
      // Update streak
      const lastDate = stats.lastActivityDate;
      let newStreak = stats.currentStreak;
      const today = new Date().toISOString().split('T')[0];
      
      if (lastDate === yesterday.toISOString().split('T')[0]) {
        newStreak++;
      } else if (lastDate !== today) {
        newStreak = 1;
      }
      
      const newLongestStreak = Math.max(stats.longestStreak, newStreak);
      
      db.prepare(`
        UPDATE user_stats 
        SET totalXP = ?, level = ?, totalHabitsCompleted = ?, currentStreak = ?, longestStreak = ?, lastActivityDate = ?
        WHERE userId = ?
      `).run(newXP, newLevel, newTotalCompleted, newStreak, newLongestStreak, date, req.userId);
      
      // Check for level up
      if (newLevel > oldLevel) {
        const title = getTitleForLevel(newLevel);
        levelUp = {
          level: newLevel,
          title: title.title,
          icon: title.icon,
          xpGained: xpEarned
        };
      }
      
      // Check achievements
      const habitsCount = db.prepare('SELECT COUNT(*) as count FROM habits WHERE userId = ?')
        .get(req.userId) as any;
      
      const todayCompleted = db.prepare(`
        SELECT COUNT(*) as count FROM records 
        WHERE userId = ? AND date = ? AND completed = 1
      `).get(req.userId, date) as any;
      
      const updatedStats = { ...stats, level: newLevel, currentStreak: newStreak, totalHabitsCompleted: newTotalCompleted };
      newAchievements = checkAchievements(req.userId, updatedStats, habitsCount.count, todayCompleted.count);
    }

    res.json({ 
      habitId, 
      userId: req.userId, 
      date, 
      completed,
      xpEarned,
      levelUp,
      newAchievements
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ============ HEALTH ============

app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 API available at http://localhost:${PORT}/api`);
  console.log(`🎮 Gamification system active!`);
});
