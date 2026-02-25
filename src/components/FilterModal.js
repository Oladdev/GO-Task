import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useTasks } from '../context/TaskContext';
import { getPriorityColor } from '../theme/colors';
import { PRIORITIES } from '../utils/constants';
import { borderRadius, spacing, shadows } from '../theme/spacing';
import { textStyles } from '../theme/typography';

const FilterModal = ({ visible, onClose }) => {
  const { colors } = useTheme();
  const { categories, filters, setFilters } = useTasks();

  const toggleCategory = (categoryId) => {
    setFilters(prev => ({
      ...prev,
      categories: prev.categories.includes(categoryId)
        ? prev.categories.filter(id => id !== categoryId)
        : [...prev.categories, categoryId],
    }));
  };

  const togglePriority = (priority) => {
    setFilters(prev => ({
      ...prev,
      priorities: prev.priorities.includes(priority)
        ? prev.priorities.filter(p => p !== priority)
        : [...prev.priorities, priority],
    }));
  };

  const setStatus = (status) => {
    setFilters(prev => ({
      ...prev,
      status,
    }));
  };

  const clearFilters = () => {
    setFilters({
      categories: [],
      priorities: [],
      status: 'all',
    });
  };

  const hasActiveFilters = 
    filters.categories.length > 0 || 
    filters.priorities.length > 0 || 
    filters.status !== 'all';

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
        <View style={[styles.container, { backgroundColor: colors.card }]}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.textPrimary }]}>
              Filter Tasks
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Status Filter */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                Status
              </Text>
              <View style={styles.chipRow}>
                {['all', 'pending', 'completed'].map((status) => (
                  <TouchableOpacity
                    key={status}
                    onPress={() => setStatus(status)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: filters.status === status
                          ? colors.primary
                          : colors.background,
                        borderColor: filters.status === status
                          ? colors.primary
                          : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        {
                          color: filters.status === status
                            ? colors.textInverse
                            : colors.textPrimary,
                        },
                      ]}
                    >
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Priority Filter */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                Priority
              </Text>
              <View style={styles.chipRow}>
                {Object.values(PRIORITIES).map((priority) => {
                  const priorityColors = getPriorityColor(priority.key, colors);
                  const isSelected = filters.priorities.includes(priority.key);
                  
                  return (
                    <TouchableOpacity
                      key={priority.key}
                      onPress={() => togglePriority(priority.key)}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: isSelected
                            ? priorityColors.color
                            : priorityColors.bg,
                          borderColor: priorityColors.color,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          {
                            color: isSelected
                              ? colors.textInverse
                              : priorityColors.color,
                          },
                        ]}
                      >
                        {priority.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Category Filter */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                Categories
              </Text>
              <View style={styles.chipRow}>
                {categories.map((category) => {
                  const isSelected = filters.categories.includes(category.id);
                  
                  return (
                    <TouchableOpacity
                      key={category.id}
                      onPress={() => toggleCategory(category.id)}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: isSelected
                            ? category.color
                            : category.color + '20',
                          borderColor: category.color,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          {
                            color: isSelected
                              ? colors.textInverse
                              : category.color,
                          },
                        ]}
                      >
                        {category.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </ScrollView>

          {/* Footer */}
          <View style={styles.footer}>
            {hasActiveFilters && (
              <TouchableOpacity
                onPress={clearFilters}
                style={[styles.clearButton, { borderColor: colors.border }]}
              >
                <Text style={[styles.clearButtonText, { color: colors.textPrimary }]}>
                  Clear All
                </Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              onPress={onClose}
              style={[styles.applyButton, { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.applyButtonText, { color: colors.textInverse }]}>
                Apply Filters
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  container: {
    borderTopLeftRadius: borderRadius['2xl'],
    borderTopRightRadius: borderRadius['2xl'],
    maxHeight: '80%',
    paddingBottom: spacing['3xl'],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  title: {
    ...textStyles.h3,
  },
  section: {
    padding: spacing.base,
  },
  sectionTitle: {
    ...textStyles.label,
    marginBottom: spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    borderWidth: 1,
  },
  chipText: {
    ...textStyles.buttonSmall,
  },
  footer: {
    flexDirection: 'row',
    padding: spacing.base,
    gap: spacing.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  clearButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    alignItems: 'center',
  },
  clearButtonText: {
    ...textStyles.button,
  },
  applyButton: {
    flex: 2,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
  },
  applyButtonText: {
    ...textStyles.button,
  },
});

export default FilterModal;
