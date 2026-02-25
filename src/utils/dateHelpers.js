import { format, formatDistanceToNow, isToday, isTomorrow, isYesterday, isPast, addDays, addWeeks, addMonths } from 'date-fns';

// Generate unique ID
export const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
};

// Format date for display
export const formatDate = (date) => {
  if (!date) return '';
  const d = new Date(date);
  
  if (isToday(d)) return 'Today';
  if (isTomorrow(d)) return 'Tomorrow';
  if (isYesterday(d)) return 'Yesterday';
  
  return format(d, 'MMM d, yyyy');
};

// Format time for display
export const formatTime = (date) => {
  if (!date) return '';
  return format(new Date(date), 'h:mm a');
};

// Format date and time together
export const formatDateTime = (date) => {
  if (!date) return '';
  const d = new Date(date);
  
  if (isToday(d)) return `Today at ${formatTime(d)}`;
  if (isTomorrow(d)) return `Tomorrow at ${formatTime(d)}`;
  
  return `${format(d, 'MMM d')} at ${formatTime(d)}`;
};

// Get relative time (e.g., "2 hours ago", "in 3 days")
export const getRelativeTime = (date) => {
  if (!date) return '';
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};

// Check if deadline is overdue
export const isOverdue = (deadline) => {
  if (!deadline) return false;
  return isPast(new Date(deadline));
};

// Check if deadline is due soon (within 24 hours)
export const isDueSoon = (deadline) => {
  if (!deadline) return false;
  const d = new Date(deadline);
  const now = new Date();
  const hoursUntil = (d - now) / (1000 * 60 * 60);
  return hoursUntil > 0 && hoursUntil <= 24;
};

// Calculate next recurrence date
export const getNextRecurrence = (currentDate, pattern) => {
  if (!currentDate || !pattern) return null;
  
  const current = new Date(currentDate);
  
  switch (pattern.type) {
    case 'daily':
      return addDays(current, pattern.interval || 1);
    
    case 'weekly':
      return addWeeks(current, pattern.interval || 1);
    
    case 'monthly':
      return addMonths(current, pattern.interval || 1);
    
    case 'custom':
      return addDays(current, pattern.interval || 1);
    
    default:
      return null;
  }
};

// Get day of week name
export const getDayName = (date) => {
  return format(new Date(date), 'EEEE');
};

// Get short day name
export const getShortDayName = (date) => {
  return format(new Date(date), 'EEE');
};

// Get month name
export const getMonthName = (date) => {
  return format(new Date(date), 'MMMM');
};

// Group tasks by date
export const groupTasksByDate = (tasks) => {
  const groups = {
    overdue: [],
    today: [],
    tomorrow: [],
    upcoming: [],
    noDate: [],
  };
  
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  
  tasks.forEach(task => {
    if (!task.deadline) {
      groups.noDate.push(task);
      return;
    }
    
    const deadline = new Date(task.deadline);
    deadline.setHours(0, 0, 0, 0);
    
    if (deadline < now && !task.isCompleted) {
      groups.overdue.push(task);
    } else if (isToday(task.deadline)) {
      groups.today.push(task);
    } else if (isTomorrow(task.deadline)) {
      groups.tomorrow.push(task);
    } else {
      groups.upcoming.push(task);
    }
  });
  
  // Sort each group by deadline
  Object.keys(groups).forEach(key => {
    if (key !== 'noDate') {
      groups[key].sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
    }
  });
  
  return groups;
};

// Format recurring pattern for display
export const formatRecurringPattern = (pattern) => {
  if (!pattern) return '';
  
  const interval = pattern.interval || 1;
  
  switch (pattern.type) {
    case 'daily':
      return interval === 1 ? 'Daily' : `Every ${interval} days`;
    case 'weekly':
      return interval === 1 ? 'Weekly' : `Every ${interval} weeks`;
    case 'monthly':
      return interval === 1 ? 'Monthly' : `Every ${interval} months`;
    case 'custom':
      return `Every ${interval} days`;
    default:
      return '';
  }
};
