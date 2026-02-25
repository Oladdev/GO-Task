import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { getPriorityColor } from '../theme/colors';
import { formatDateTime, isOverdue, isDueSoon, formatRecurringPattern } from '../utils/dateHelpers';
import { borderRadius, spacing, shadows } from '../theme/spacing';

const TaskItem = ({ task, onPress, onToggleComplete, onDelete }) => {
  const { colors } = useTheme();
  const priorityColors = getPriorityColor(task.priority, colors);
  const overdue = !task.isCompleted && isOverdue(task.deadline);
  const dueSoon = !task.isCompleted && isDueSoon(task.deadline);

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.72}
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          borderLeftColor: priorityColors.color,
        },
        shadows.md,
      ]}
    >
      {/* ── Checkbox ── */}
      <TouchableOpacity
        onPress={() => onToggleComplete(task.id)}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        style={[
          styles.checkbox,
          {
            borderColor: task.isCompleted ? colors.success : colors.border,
            backgroundColor: task.isCompleted ? colors.success : 'transparent',
          },
        ]}
      >
        {task.isCompleted && (
          <Ionicons name="checkmark" size={16} color={colors.textInverse} />
        )}
      </TouchableOpacity>

      {/* ── Content ── */}
      <View style={styles.content}>
        {/* Title row */}
        <View style={styles.titleRow}>
          <Text
            style={[
              styles.title,
              { color: colors.textPrimary },
              task.isCompleted && { textDecorationLine: 'line-through', opacity: 0.55 },
            ]}
            numberOfLines={2}
          >
            {task.title}
          </Text>
          {task.isRecurring && (
            <Ionicons
              name="repeat"
              size={16}
              color={colors.textMuted}
              style={{ marginLeft: 6 }}
            />
          )}
        </View>

        {/* Description */}
        {!!task.description && (
          <Text
            style={[styles.description, { color: colors.textSecondary }]}
            numberOfLines={1}
          >
            {task.description}
          </Text>
        )}

        {/* Meta row */}
        <View style={styles.metaRow}>
          {/* Category badge */}
          {task.category && (
            <View
              style={[
                styles.categoryBadge,
                { backgroundColor: task.category.color + '22' },
              ]}
            >
              <View style={[styles.categoryDot, { backgroundColor: task.category.color }]} />
              <Text style={[styles.categoryText, { color: task.category.color }]}>
                {task.category.name}
              </Text>
            </View>
          )}

          {/* Deadline */}
          {task.deadline && (
            <View style={styles.deadlineRow}>
              <Ionicons
                name={overdue ? 'alert-circle' : 'time-outline'}
                size={14}
                color={overdue ? colors.error : dueSoon ? colors.warning : colors.textMuted}
              />
              <Text
                style={[
                  styles.deadlineText,
                  {
                    color: overdue
                      ? colors.error
                      : dueSoon
                      ? colors.warning
                      : colors.textMuted,
                  },
                ]}
              >
                {formatDateTime(task.deadline)}
              </Text>
            </View>
          )}

          {/* Recurring */}
          {task.isRecurring && task.recurringPattern && (
            <Text style={[styles.recurringText, { color: colors.textMuted }]}>
              {formatRecurringPattern(task.recurringPattern)}
            </Text>
          )}
        </View>
      </View>

      {/* ── Priority badge ── */}
      <View style={[styles.priorityBadge, { backgroundColor: priorityColors.bg }]}>
        <Ionicons
          name={task.priority === 'critical' ? 'alert-circle' : 'flag'}
          size={18}
          color={priorityColors.color}
        />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 16,
    borderRadius: borderRadius.xl,
    marginBottom: 14,
    borderLeftWidth: 5,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    flexShrink: 0,
  },
  content: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    lineHeight: 23,
    flex: 1,
  },
  description: {
    fontSize: 15,
    marginTop: 5,
    lineHeight: 21,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
  },
  categoryDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 5,
  },
  categoryText: {
    fontSize: 13,
    fontWeight: '600',
  },
  deadlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  deadlineText: {
    fontSize: 13,
    fontWeight: '500',
  },
  recurringText: {
    fontSize: 13,
    fontWeight: '500',
  },
  priorityBadge: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
    flexShrink: 0,
  },
});

export default TaskItem;
