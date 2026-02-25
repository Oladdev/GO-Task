import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useTasks } from '../context/TaskContext';
import { getPriorityColor } from '../theme/colors';
import { PRIORITIES } from '../utils/constants';
import { borderRadius, spacing, shadows } from '../theme/spacing';

const ProgressChart = () => {
  const { colors } = useTheme();
  const { getTodayStats, tasks } = useTasks();
  const stats = getTodayStats();

  // Count pending tasks per priority
  const priorityCounts = { low: 0, medium: 0, high: 0, critical: 0 };
  tasks.forEach(task => {
    if (!task.isCompleted && priorityCounts[task.priority] !== undefined) {
      priorityCounts[task.priority]++;
    }
  });

  const hasData = stats.total > 0 || Object.values(priorityCounts).some(v => v > 0);

  if (!hasData) {
    return (
      <Text style={[styles.emptyMsg, { color: colors.textMuted }]}>
        Add tasks to see your progress
      </Text>
    );
  }

  return (
    <View style={styles.wrapper}>
      {/* ── Completion ring (manual) ── */}
      {stats.total > 0 && (
        <>
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
            Completion
          </Text>
          <View style={styles.ringRow}>
            {/* Fake ring using a bordered circle */}
            <View style={[styles.ring, { borderColor: colors.border }]}>
              <View
                style={[
                  styles.ringFill,
                  {
                    backgroundColor:
                      stats.percentage === 100 ? colors.success : colors.primary,
                  },
                ]}
              >
                <Text style={styles.ringPercent}>{stats.percentage}%</Text>
              </View>
            </View>

            {/* Numbers beside ring */}
            <View style={styles.ringStats}>
              <StatRow
                label="Completed"
                value={stats.completed}
                color={colors.success}
                textColor={colors.textSecondary}
              />
              <StatRow
                label="Pending"
                value={stats.pending}
                color={colors.warning}
                textColor={colors.textSecondary}
              />
              <StatRow
                label="Overdue"
                value={stats.overdue}
                color={colors.error}
                textColor={colors.textSecondary}
              />
            </View>
          </View>
        </>
      )}

      {/* ── Priority distribution bars ── */}
      {Object.values(priorityCounts).some(v => v > 0) && (
        <>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
            Pending by Priority
          </Text>
          <View style={styles.bars}>
            {Object.entries(PRIORITIES).map(([key, p]) => {
              const cnt = priorityCounts[key];
              const maxCnt = Math.max(...Object.values(priorityCounts), 1);
              const pct = (cnt / maxCnt) * 100;
              const pc = getPriorityColor(key, colors);
              return (
                <View key={key} style={styles.barRow}>
                  <Text style={[styles.barLabel, { color: colors.textSecondary }]}>
                    {p.label}
                  </Text>
                  <View style={[styles.barTrack, { backgroundColor: colors.background }]}>
                    <View
                      style={[
                        styles.barFill,
                        { backgroundColor: pc.color, width: `${pct}%` },
                      ]}
                    />
                  </View>
                  <Text style={[styles.barCount, { color: colors.textPrimary }]}>{cnt}</Text>
                </View>
              );
            })}
          </View>
        </>
      )}
    </View>
  );
};

const StatRow = ({ label, value, color, textColor }) => (
  <View style={styles.statRow}>
    <View style={[styles.statDot, { backgroundColor: color }]} />
    <Text style={[styles.statLabel, { color: textColor }]}>{label}</Text>
    <Text style={[styles.statValue, { color }]}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  wrapper: { gap: 14 },
  emptyMsg: {
    fontSize: 16,
    textAlign: 'center',
    paddingVertical: 24,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 10,
  },

  /* Ring */
  ringRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
  },
  ring: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringFill: {
    width: 86,
    height: 86,
    borderRadius: 43,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringPercent: {
    color: '#fff',
    fontSize: 26,
    fontWeight: '800',
  },
  ringStats: { flex: 1, gap: 10 },
  statRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statDot: { width: 10, height: 10, borderRadius: 5 },
  statLabel: { flex: 1, fontSize: 15, fontWeight: '500' },
  statValue: { fontSize: 18, fontWeight: '700' },

  /* Divider */
  divider: { height: 1, marginVertical: 4 },

  /* Priority bars */
  bars: { gap: 12 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  barLabel: { width: 56, fontSize: 14, fontWeight: '500' },
  barTrack: {
    flex: 1,
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
  },
  barFill: { height: '100%', borderRadius: 5 },
  barCount: { width: 26, fontSize: 15, fontWeight: '700', textAlign: 'right' },
});

export default ProgressChart;
