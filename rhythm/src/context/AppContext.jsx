import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { getItem, setItem } from '../utils/storage';
import { nanoid } from 'nanoid';
import { todayString } from '../utils/dateHelpers';

const AppContext = createContext(null);

const STORAGE_KEYS = {
  tasks: 'tasks',
  habits: 'habits',
  journal: 'journal',
  settings: 'settings',
  focus: 'focus',
  reminders: 'reminders',
  lifeBalance: 'life_balance',
  weeklyGoal: 'weekly_goal',
  todayFocus: 'today_focus',
  onboardingComplete: 'onboarding_complete',
};

const defaultSettings = {
  name: '',
  theme: 'system',
  focusDuration: 25,
  breakDuration: 5,
  showWeeklyReview: true,
};

function loadData(key, fallback) {
  const data = getItem(key);
  return data !== null ? data : fallback;
}

function saveData(key, data) {
  const result = setItem(key, data);
  return result;
}

export function AppProvider({ children }) {
  const [tasks, setTasksState] = useState(() => loadData(STORAGE_KEYS.tasks, []));
  const [habits, setHabitsState] = useState(() => loadData(STORAGE_KEYS.habits, []));
  const [journalEntries, setJournalState] = useState(() => loadData(STORAGE_KEYS.journal, []));
  const [settings, setSettingsState] = useState(() => loadData(STORAGE_KEYS.settings, defaultSettings));
  const [reminders, setRemindersState] = useState(() => loadData(STORAGE_KEYS.reminders, []));
  const [lifeBalance, setLifeBalanceState] = useState(() => loadData(STORAGE_KEYS.lifeBalance, null));
  const [weeklyGoal, setWeeklyGoalState] = useState(() => loadData(STORAGE_KEYS.weeklyGoal, ''));
  const [todayFocusMap, setTodayFocusMapState] = useState(() => loadData(STORAGE_KEYS.todayFocus, {}));
  const [onboardingComplete, setOnboardingCompleteState] = useState(() => loadData(STORAGE_KEYS.onboardingComplete, false));
  const [focusSessions, setFocusSessionsState] = useState(() => loadData(STORAGE_KEYS.focus, {}));
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info') => {
    const id = nanoid();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  }, []);

  const handleSave = useCallback((key, data) => {
    const result = saveData(key, data);
    if (result && result.error === 'quota_exceeded') {
      showToast('Storage is full. Try clearing old data in Settings.', 'error');
    }
  }, [showToast]);

  // Tasks
  const setTasks = useCallback((updater) => {
    setTasksState(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      handleSave(STORAGE_KEYS.tasks, next);
      return next;
    });
  }, [handleSave]);

  const addTask = useCallback((task) => {
    const newTask = {
      id: nanoid(),
      title: task.title || '',
      description: task.description || '',
      dueDate: task.dueDate || null,
      dueTime: task.dueTime || null,
      priority: task.priority || 'low',
      category: task.category || '',
      completed: false,
      createdAt: new Date().toISOString(),
      order: Date.now(),
    };
    setTasks(prev => [newTask, ...prev]);
    return newTask;
  }, [setTasks]);

  const updateTask = useCallback((id, updates) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  }, [setTasks]);

  const deleteTask = useCallback((id) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  }, [setTasks]);

  const toggleTask = useCallback((id) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  }, [setTasks]);

  // Habits
  const setHabits = useCallback((updater) => {
    setHabitsState(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      handleSave(STORAGE_KEYS.habits, next);
      return next;
    });
  }, [handleSave]);

  const addHabit = useCallback((habit) => {
    const newHabit = {
      id: nanoid(),
      name: habit.name || '',
      icon: habit.icon || '✨',
      color: habit.color || 'terracotta',
      frequency: habit.frequency || 'daily',
      completions: {},
      createdAt: new Date().toISOString(),
      order: Date.now(),
    };
    setHabits(prev => [...prev, newHabit]);
    return newHabit;
  }, [setHabits]);

  const updateHabit = useCallback((id, updates) => {
    setHabits(prev => prev.map(h => h.id === id ? { ...h, ...updates } : h));
  }, [setHabits]);

  const deleteHabit = useCallback((id) => {
    setHabits(prev => prev.filter(h => h.id !== id));
  }, [setHabits]);

  const toggleHabitDay = useCallback((id, dateStr) => {
    setHabits(prev => prev.map(h => {
      if (h.id !== id) return h;
      const completions = { ...h.completions };
      if (completions[dateStr]) {
        delete completions[dateStr];
      } else {
        completions[dateStr] = true;
      }
      return { ...h, completions };
    }));
  }, [setHabits]);

  // Journal
  const setJournalEntries = useCallback((updater) => {
    setJournalState(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      handleSave(STORAGE_KEYS.journal, next);
      return next;
    });
  }, [handleSave]);

  const saveJournalEntry = useCallback((entry) => {
    setJournalEntries(prev => {
      const existing = prev.findIndex(e => e.date === entry.date);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = { ...updated[existing], ...entry };
        return updated;
      }
      return [{ id: nanoid(), createdAt: new Date().toISOString(), ...entry }, ...prev];
    });
  }, [setJournalEntries]);

  // Settings
  const updateSettings = useCallback((updates) => {
    setSettingsState(prev => {
      const next = { ...prev, ...updates };
      handleSave(STORAGE_KEYS.settings, next);
      return next;
    });
  }, [handleSave]);

  // Reminders
  const setReminders = useCallback((updater) => {
    setRemindersState(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      handleSave(STORAGE_KEYS.reminders, next);
      return next;
    });
  }, [handleSave]);

  const addReminder = useCallback((reminder) => {
    const newReminder = {
      id: nanoid(),
      text: reminder.text,
      time: reminder.time || null,
      createdAt: new Date().toISOString(),
      dismissed: false,
    };
    setReminders(prev => [...prev, newReminder]);
    return newReminder;
  }, [setReminders]);

  // Life Balance
  const setLifeBalance = useCallback((data) => {
    setLifeBalanceState(data);
    handleSave(STORAGE_KEYS.lifeBalance, data);
  }, [handleSave]);

  // Weekly Goal
  const setWeeklyGoal = useCallback((goal) => {
    setWeeklyGoalState(goal);
    handleSave(STORAGE_KEYS.weeklyGoal, goal);
  }, [handleSave]);

  // Today Focus
  const getTodayFocus = useCallback(() => {
    return todayFocusMap[todayString()] || '';
  }, [todayFocusMap]);

  const setTodayFocus = useCallback((text) => {
    setTodayFocusMapState(prev => {
      const next = { ...prev, [todayString()]: text };
      handleSave(STORAGE_KEYS.todayFocus, next);
      return next;
    });
  }, [handleSave]);

  // Onboarding
  const completeOnboarding = useCallback(() => {
    setOnboardingCompleteState(true);
    handleSave(STORAGE_KEYS.onboardingComplete, true);
  }, [handleSave]);

  // Focus sessions
  const setFocusSessions = useCallback((updater) => {
    setFocusSessionsState(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      handleSave(STORAGE_KEYS.focus, next);
      return next;
    });
  }, [handleSave]);

  const getTodayFocusSessions = useCallback(() => {
    const today = todayString();
    return focusSessions[today] || 0;
  }, [focusSessions]);

  const incrementFocusSessions = useCallback(() => {
    const today = todayString();
    setFocusSessions(prev => ({
      ...prev,
      [today]: (prev[today] || 0) + 1,
    }));
  }, [setFocusSessions]);

  // Theme
  const theme = settings.theme;
  const resolvedTheme = theme === 'system'
    ? (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    : theme;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', resolvedTheme === 'dark');
  }, [resolvedTheme]);

  const toggleTheme = useCallback(() => {
    const newTheme = resolvedTheme === 'dark' ? 'light' : 'dark';
    updateSettings({ theme: newTheme });
  }, [resolvedTheme, updateSettings]);

  const value = {
    // Tasks
    tasks, setTasks, addTask, updateTask, deleteTask, toggleTask,
    // Habits
    habits, setHabits, addHabit, updateHabit, deleteHabit, toggleHabitDay,
    // Journal
    journalEntries, setJournalEntries, saveJournalEntry,
    // Settings
    settings, updateSettings,
    // Reminders
    reminders, setReminders, addReminder,
    // Life Balance
    lifeBalance, setLifeBalance,
    // Weekly Goal
    weeklyGoal, setWeeklyGoal,
    // Today Focus
    getTodayFocus, setTodayFocus,
    // Onboarding
    onboardingComplete, completeOnboarding,
    // Focus Sessions
    focusSessions, getTodayFocusSessions, incrementFocusSessions,
    // Theme
    theme: resolvedTheme, toggleTheme,
    // Toasts
    toasts, showToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}

export default AppContext;
