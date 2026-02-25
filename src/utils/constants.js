// Priority levels configuration
export const PRIORITIES = {
  low: {
    key: 'low',
    label: 'Low',
    icon: 'flag-outline',
    order: 1,
  },
  medium: {
    key: 'medium',
    label: 'Medium',
    icon: 'flag-outline',
    order: 2,
  },
  high: {
    key: 'high',
    label: 'High',
    icon: 'flag',
    order: 3,
  },
  critical: {
    key: 'critical',
    label: 'Critical',
    icon: 'alert-circle',
    order: 4,
  },
};

// Recurring pattern types
export const RECURRING_TYPES = {
  daily: { key: 'daily', label: 'Daily' },
  weekly: { key: 'weekly', label: 'Weekly' },
  monthly: { key: 'monthly', label: 'Monthly' },
  custom: { key: 'custom', label: 'Custom' },
};

// Default category colors for picker
export const CATEGORY_COLORS = [
  '#3B82F6', // Blue
  '#10B981', // Green
  '#8B5CF6', // Purple
  '#EC4899', // Pink
  '#F97316', // Orange
  '#14B8A6', // Teal
  '#EF4444', // Red
  '#F59E0B', // Amber
  '#6366F1', // Indigo
  '#84CC16', // Lime
];

// App configuration
export const APP_CONFIG = {
  appName: 'GO-Task',
  version: '1.0.0',
  quoteCacheDurationHours: 24,
};

// Storage keys
export const STORAGE_KEYS = {
  tasks: '@go_task_tasks',
  categories: '@go_task_categories',
  theme: '@go_task_theme',
  quote: '@go_task_quote',
  confettiShown: '@go_task_confetti_shown',
};

// Animation durations
export const ANIMATIONS = {
  fast: 150,
  normal: 300,
  slow: 500,
};

// Fallback motivational quotes
export const FALLBACK_QUOTES = [
  {
    content: "The secret of getting ahead is getting started.",
    author: "Mark Twain",
  },
  {
    content: "It always seems impossible until it's done.",
    author: "Nelson Mandela",
  },
  {
    content: "The only way to do great work is to love what you do.",
    author: "Steve Jobs",
  },
  {
    content: "Success is not final, failure is not fatal: it is the courage to continue that counts.",
    author: "Winston Churchill",
  },
  {
    content: "Believe you can and you're halfway there.",
    author: "Theodore Roosevelt",
  },
  {
    content: "The future belongs to those who believe in the beauty of their dreams.",
    author: "Eleanor Roosevelt",
  },
  {
    content: "Don't watch the clock; do what it does. Keep going.",
    author: "Sam Levenson",
  },
  {
    content: "You are never too old to set another goal or to dream a new dream.",
    author: "C.S. Lewis",
  },
  {
    content: "Start where you are. Use what you have. Do what you can.",
    author: "Arthur Ashe",
  },
  {
    content: "The only limit to our realization of tomorrow is our doubts of today.",
    author: "Franklin D. Roosevelt",
  },
];
