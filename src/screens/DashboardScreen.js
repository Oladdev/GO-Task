import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useTasks } from '../context/TaskContext';
import DailyQuote from '../components/DailyQuote';
import ProgressChart from '../components/ProgressChart';
import { borderRadius, spacing, shadows } from '../theme/spacing';
import { textStyles } from '../theme/typography';

const DashboardScreen = () => {
  const { colors } = useTheme();
  const { getTodayStats, tasks, getOverdueTasks } = useTasks();
  const [refreshing, setRefreshing] = React.useState(false);

  const stats = getTodayStats();
  const overdueTasks = getOverdueTasks();
  const totalTasks = tasks.length;
  const completedTotal = tasks.filter(t => t.isCompleted).length;
  const pendingTotal = tasks.filter(t => !t.isCompleted).length;

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 500);
  }, []);

  // Motivational tip based on progress
  const tip =
    stats.percentage >= 80
      ? "You're on fire today! Keep up the amazing work! 🔥"
      : stats.percentage >= 50
      ? "Great progress! You're halfway there. Keep pushing! 💪"
      : stats.percentage > 0
      ? "Every task completed is a step forward. You've got this! 🚀"
      : "Start with your most important task. Small wins lead to big victories! ⭐";

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.primary}
        />
      }
    >
      {/* Daily Quote */}
      <DailyQuote />

      {/* Quick Stats Grid */}
      <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
        OVERVIEW
      </Text>
      <View style={styles.statsGrid}>
        <StatCard
          emoji="📋"
          value={totalTasks}
          label="Total Tasks"
          bgColor={colors.primary + '1A'}
          valueColor={colors.textPrimary}
          cardBg={colors.card}
        />
        <StatCard
          emoji="✅"
          value={completedTotal}
          label="Completed"
          bgColor={colors.success + '1A'}
          valueColor={colors.success}
          cardBg={colors.card}
        />
        <StatCard
          emoji="⏳"
          value={pendingTotal}
          label="Pending"
          bgColor={colors.warning + '1A'}
          valueColor={colors.warning}
          cardBg={colors.card}
        />
        <StatCard
          emoji="⚠️"
          value={overdueTasks.length}
          label="Overdue"
          bgColor={colors.error + '1A'}
          valueColor={colors.error}
          cardBg={colors.card}
        />
      </View>

      {/* Progress Charts */}
      <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
        TODAY'S PROGRESS
      </Text>
      <View style={[styles.chartWrapper, { backgroundColor: colors.card }, shadows.md]}>
        <ProgressChart />
      </View>

      {/* Productivity Tip */}
      <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
        PRODUCTIVITY TIP
      </Text>
      <View style={[styles.tipsCard, { backgroundColor: colors.card }, shadows.md]}>
        <Text style={styles.tipEmoji}>💡</Text>
        <Text style={[styles.tipsText, { color: colors.textSecondary }]}>{tip}</Text>
      </View>
    </ScrollView>
  );
};

// Extracted stat card for cleaner code
const StatCard = ({ emoji, value, label, bgColor, valueColor, cardBg }) => (
  <View style={[styles.statCard, { backgroundColor: cardBg }, shadows.md]}>
    <View style={[styles.statIconCircle, { backgroundColor: bgColor }]}>
      <Text style={styles.statEmoji}>{emoji}</Text>
    </View>
    <Text style={[styles.statValue, { color: valueColor }]}>{value}</Text>
    <Text style={[styles.statLabel]}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 56,
    gap: 4,
  },

  // Section labels
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.1,
    marginTop: 20,
    marginBottom: 12,
    marginLeft: 2,
  },

  // Stats grid — 2 columns
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  statCard: {
    width: '47%',
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
  },
  statIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statEmoji: {
    fontSize: 26,
  },
  statValue: {
    fontSize: 34,
    fontWeight: '800',
    lineHeight: 40,
  },
  statLabel: {
    fontSize: 14,
    color: '#94A3B8',
    fontWeight: '500',
    marginTop: 4,
  },

  // Chart wrapper
  chartWrapper: {
    borderRadius: 18,
    padding: 18,
  },

  // Tips
  tipsCard: {
    borderRadius: 18,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },
  tipEmoji: {
    fontSize: 28,
    lineHeight: 34,
  },
  tipsText: {
    flex: 1,
    fontSize: 17,
    lineHeight: 25,
    fontWeight: '400',
  },
});

export default DashboardScreen;
