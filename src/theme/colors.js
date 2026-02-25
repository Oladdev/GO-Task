// Light and Dark mode color palettes
export const lightColors = {
  // Backgrounds
  background: '#F8FAFC',
  card: '#FFFFFF',
  cardHover: '#F1F5F9',
  
  // Primary & Accent
  primary: '#6366F1',
  primaryLight: '#A5B4FC',
  primaryDark: '#4F46E5',
  secondary: '#0EA5E9',
  accent: '#8B5CF6',
  
  // Text
  textPrimary: '#1E293B',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',
  textInverse: '#FFFFFF',
  
  // Priority Colors
  priorityLow: '#22C55E',
  priorityLowBg: '#DCFCE7',
  priorityMedium: '#EAB308',
  priorityMediumBg: '#FEF9C3',
  priorityHigh: '#F97316',
  priorityHighBg: '#FFEDD5',
  priorityCritical: '#EF4444',
  priorityCriticalBg: '#FEE2E2',
  
  // Category defaults
  categoryBlue: '#3B82F6',
  categoryGreen: '#10B981',
  categoryPurple: '#8B5CF6',
  categoryPink: '#EC4899',
  categoryOrange: '#F97316',
  categoryTeal: '#14B8A6',
  
  // UI Elements
  border: '#E2E8F0',
  divider: '#F1F5F9',
  shadow: 'rgba(0, 0, 0, 0.1)',
  overlay: 'rgba(0, 0, 0, 0.5)',
  
  // Status
  success: '#22C55E',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',
  
  // Gradients
  gradientStart: '#6366F1',
  gradientEnd: '#8B5CF6',
};

export const darkColors = {
  // Backgrounds
  background: '#0F172A',
  card: '#1E293B',
  cardHover: '#334155',
  
  // Primary & Accent
  primary: '#818CF8',
  primaryLight: '#C7D2FE',
  primaryDark: '#6366F1',
  secondary: '#38BDF8',
  accent: '#A78BFA',
  
  // Text
  textPrimary: '#F1F5F9',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  textInverse: '#0F172A',
  
  // Priority Colors
  priorityLow: '#4ADE80',
  priorityLowBg: '#14532D',
  priorityMedium: '#FACC15',
  priorityMediumBg: '#422006',
  priorityHigh: '#FB923C',
  priorityHighBg: '#431407',
  priorityCritical: '#F87171',
  priorityCriticalBg: '#450A0A',
  
  // Category defaults
  categoryBlue: '#60A5FA',
  categoryGreen: '#34D399',
  categoryPurple: '#A78BFA',
  categoryPink: '#F472B6',
  categoryOrange: '#FB923C',
  categoryTeal: '#2DD4BF',
  
  // UI Elements
  border: '#334155',
  divider: '#1E293B',
  shadow: 'rgba(0, 0, 0, 0.3)',
  overlay: 'rgba(0, 0, 0, 0.7)',
  
  // Status
  success: '#4ADE80',
  warning: '#FBBF24',
  error: '#F87171',
  info: '#60A5FA',
  
  // Gradients
  gradientStart: '#818CF8',
  gradientEnd: '#A78BFA',
};

export const getPriorityColor = (priority, colors) => {
  switch (priority) {
    case 'low':
      return { color: colors.priorityLow, bg: colors.priorityLowBg };
    case 'medium':
      return { color: colors.priorityMedium, bg: colors.priorityMediumBg };
    case 'high':
      return { color: colors.priorityHigh, bg: colors.priorityHighBg };
    case 'critical':
      return { color: colors.priorityCritical, bg: colors.priorityCriticalBg };
    default:
      return { color: colors.priorityLow, bg: colors.priorityLowBg };
  }
};

export const getCategoryColors = (colors) => [
  colors.categoryBlue,
  colors.categoryGreen,
  colors.categoryPurple,
  colors.categoryPink,
  colors.categoryOrange,
  colors.categoryTeal,
];
