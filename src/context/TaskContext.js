import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { taskApi, categoryApi } from '../services/api.js';
import { enqueue, flushQueue, clearQueue } from '../services/syncQueue.js';
import { generateId, getNextRecurrence } from '../utils/dateHelpers';

// ── Storage keys ──────────────────────────────────────────────────────────────
const TASKS_KEY      = '@go_task_tasks';
const CATEGORIES_KEY = '@go_task_categories';

const TaskContext = createContext();

const DEFAULT_CATEGORIES = [
  { id: 'cat_work',     name: 'Work',     color: '#3B82F6' },
  { id: 'cat_personal', name: 'Personal', color: '#10B981' },
  { id: 'cat_health',   name: 'Health',   color: '#EC4899' },
  { id: 'cat_shopping', name: 'Shopping', color: '#F97316' },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

const hydrateTask = (task) => ({
  ...task,
  deadline:    task.deadline    ? new Date(task.deadline)    : null,
  createdAt:   task.createdAt   ? new Date(task.createdAt)   : new Date(),
  completedAt: task.completedAt ? new Date(task.completedAt) : null,
});

// ── Provider ──────────────────────────────────────────────────────────────────

export const TaskProvider = ({ children }) => {
  const [tasks,      setTasks]      = useState([]);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [isLoading,  setIsLoading]  = useState(true);
  const [isOnline,   setIsOnline]   = useState(true);
  const [syncPending, setSyncPending] = useState(0);   // # of queued ops
  const [searchQuery,  setSearchQuery]  = useState('');
  const [filters, setFilters] = useState({
    categories: [], priorities: [], status: 'all',
  });

  // Ref to always have latest `tasks` inside callbacks without stale closures
  const tasksRef = useRef(tasks);
  useEffect(() => { tasksRef.current = tasks; }, [tasks]);

  // ── NetInfo listener ───────────────────────────────────────────────────────
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(async (state) => {
      const connected = !!(state.isConnected && state.isInternetReachable !== false);
      setIsOnline(connected);

      if (connected) {
        // Back online → flush queued ops then refresh from server
        const { flushed } = await flushQueue();
        if (flushed > 0) {
          setSyncPending(0);
          await loadData();   // pull fresh server state after replay
        }
      }
    });

    return () => unsubscribe();
  }, []);

  // ── Sync pending count ─────────────────────────────────────────────────────
  const refreshSyncCount = useCallback(async () => {
    const { pendingCount } = await import('../services/syncQueue.js');
    setSyncPending(await pendingCount());
  }, []);

  // ── Data loading ───────────────────────────────────────────────────────────
  const loadData = useCallback(async () => {
    setIsLoading(true);
    let apiOk = false;

    try {
      const [serverTasks, serverCats] = await Promise.all([
        taskApi.getAll(),
        categoryApi.getAll(),
      ]);
      const hydrated = serverTasks.map(hydrateTask);
      const cats = serverCats.length > 0 ? serverCats : DEFAULT_CATEGORIES;
      setTasks(hydrated);
      setCategories(cats);
      // Keep cache in sync
      await AsyncStorage.setItem(TASKS_KEY,      JSON.stringify(serverTasks));
      await AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(cats));
      setIsOnline(true);
      apiOk = true;
    } catch {
      setIsOnline(false);
    }

    if (!apiOk) {
      try {
        const [rt, rc] = await Promise.all([
          AsyncStorage.getItem(TASKS_KEY),
          AsyncStorage.getItem(CATEGORIES_KEY),
        ]);
        if (rt) setTasks(JSON.parse(rt).map(hydrateTask));
        if (rc) setCategories(JSON.parse(rc));
      } catch (e) { console.error('Cache load failed:', e); }
    }

    await refreshSyncCount();
    setIsLoading(false);
  }, [refreshSyncCount]);

  useEffect(() => { loadData(); }, []);

  // ── Task CRUD ──────────────────────────────────────────────────────────────

  const addTask = useCallback(async (taskData) => {
    const newTask = {
      id:               generateId(),
      title:            taskData.title,
      description:      taskData.description || '',
      category:         taskData.category    || null,
      priority:         taskData.priority    || 'low',
      deadline:         taskData.deadline    || null,
      isCompleted:      false,
      isRecurring:      taskData.isRecurring || false,
      recurringPattern: taskData.recurringPattern || null,
      createdAt:        new Date(),
      completedAt:      null,
    };

    setTasks(prev => [newTask, ...prev]);

    try {
      const saved = await taskApi.create(newTask);
      setTasks(prev => prev.map(t => t.id === newTask.id ? hydrateTask(saved) : t));
    } catch {
      await enqueue('CREATE_TASK', newTask);
      await refreshSyncCount();
    }

    return newTask;
  }, [refreshSyncCount]);

  const updateTask = useCallback(async (taskId, updates) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, ...updates } : t));
    try {
      await taskApi.update(taskId, updates);
    } catch {
      await enqueue('UPDATE_TASK', { id: taskId, updates });
      await refreshSyncCount();
    }
  }, [refreshSyncCount]);

  const deleteTask = useCallback(async (taskId) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
    try {
      await taskApi.remove(taskId);
    } catch {
      await enqueue('DELETE_TASK', { id: taskId });
      await refreshSyncCount();
    }
  }, [refreshSyncCount]);

  const toggleComplete = useCallback(async (taskId) => {
    setTasks(prev =>
      prev.map(task => {
        if (task.id !== taskId) return task;
        const wasCompleted = task.isCompleted;
        const toggled = {
          ...task,
          isCompleted:  !wasCompleted,
          completedAt:  wasCompleted ? null : new Date(),
        };
        if (!wasCompleted && task.isRecurring && task.recurringPattern) {
          const nextDeadline = getNextRecurrence(task.deadline, task.recurringPattern);
          if (nextDeadline) {
            setTimeout(() => addTask({ ...task, id: generateId(), isCompleted: false, completedAt: null, deadline: nextDeadline, createdAt: new Date() }), 0);
          }
        }
        return toggled;
      })
    );
    try {
      await taskApi.toggle(taskId);
    } catch {
      await enqueue('TOGGLE_TASK', { id: taskId });
      await refreshSyncCount();
    }
  }, [addTask, refreshSyncCount]);

  // ── Category CRUD ──────────────────────────────────────────────────────────

  const addCategory = useCallback(async (catData) => {
    const newCat = { id: generateId(), name: catData.name, color: catData.color };
    setCategories(prev => [...prev, newCat]);
    try {
      await categoryApi.create(newCat);
    } catch {
      await enqueue('CREATE_CAT', newCat);
      await refreshSyncCount();
    }
    return newCat;
  }, [refreshSyncCount]);

  const updateCategory = useCallback(async (catId, updates) => {
    setCategories(prev => prev.map(c => c.id === catId ? { ...c, ...updates } : c));
    try {
      await categoryApi.update(catId, updates);
    } catch {
      await enqueue('UPDATE_CAT', { id: catId, updates });
      await refreshSyncCount();
    }
  }, [refreshSyncCount]);

  const deleteCategory = useCallback(async (catId) => {
    setCategories(prev => prev.filter(c => c.id !== catId));
    setTasks(prev => prev.map(t => t.category?.id === catId ? { ...t, category: null } : t));
    try {
      await categoryApi.remove(catId);
    } catch {
      await enqueue('DELETE_CAT', { id: catId });
      await refreshSyncCount();
    }
  }, [refreshSyncCount]);

  // ── Query helpers ──────────────────────────────────────────────────────────

  const getFilteredTasks = useCallback(() => {
    let result = [...tasks];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(t =>
        t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q)
      );
    }
    if (filters.categories.length > 0)
      result = result.filter(t => t.category && filters.categories.includes(t.category.id));
    if (filters.priorities.length > 0)
      result = result.filter(t => filters.priorities.includes(t.priority));
    if (filters.status === 'pending')   result = result.filter(t => !t.isCompleted);
    if (filters.status === 'completed') result = result.filter(t =>  t.isCompleted);
    return result;
  }, [tasks, searchQuery, filters]);

  const getTodayTasks = useCallback(() => {
    const start = new Date(); start.setHours(0,0,0,0);
    const end   = new Date(start); end.setDate(end.getDate() + 1);
    return tasks.filter(t => {
      if (!t.deadline) return false;
      const d = new Date(t.deadline);
      return d >= start && d < end;
    });
  }, [tasks]);

  const getOverdueTasks = useCallback(() => {
    const now = new Date();
    return tasks.filter(t => t.deadline && !t.isCompleted && new Date(t.deadline) < now);
  }, [tasks]);

  const getUpcomingTasks = useCallback(() => {
    const start = new Date(); start.setHours(0,0,0,0);
    const end   = new Date(start); end.setDate(end.getDate() + 7);
    return tasks.filter(t => {
      if (!t.deadline || t.isCompleted) return false;
      const d = new Date(t.deadline);
      return d >= start && d < end;
    });
  }, [tasks]);

  const getTodayStats = useCallback(() => {
    const today     = getTodayTasks();
    const completed = today.filter(t => t.isCompleted).length;
    const total     = today.length;
    return {
      completed, total,
      pending:     total - completed,
      overdue:     getOverdueTasks().length,
      percentage:  total > 0 ? Math.round((completed / total) * 100) : 0,
      allComplete: total > 0 && completed === total,
    };
  }, [getTodayTasks, getOverdueTasks]);

  // ── Context value ──────────────────────────────────────────────────────────

  const value = {
    tasks, categories, isLoading, isOnline, syncPending,
    searchQuery, setSearchQuery, filters, setFilters,
    addTask, updateTask, deleteTask, toggleComplete,
    addCategory, updateCategory, deleteCategory,
    getFilteredTasks, getTodayTasks, getOverdueTasks, getUpcomingTasks, getTodayStats,
    refreshData: loadData,
    clearAllData: async () => {
      await AsyncStorage.multiRemove([TASKS_KEY, CATEGORIES_KEY, '@go_task_theme', '@go_task_quote']);
      await clearQueue();
      setTasks([]);
      setCategories(DEFAULT_CATEGORIES);
      setSyncPending(0);
    },
  };

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
};

export const useTasks = () => {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('useTasks must be used within a TaskProvider');
  return ctx;
};

export default TaskContext;
