import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Modal,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useTasks } from '../context/TaskContext';
import { getPriorityColor } from '../theme/colors';
import { formatDateTime, isOverdue } from '../utils/dateHelpers';

const SettingsScreen = ({ navigation }) => {
  const { colors, isDarkMode, toggleTheme } = useTheme();
  const { tasks, categories, clearAllData } = useTasks();
  const [allTasksVisible,   setAllTasksVisible]   = useState(false);
  const [showClearConfirm,  setShowClearConfirm]  = useState(false);
  const [clearDone,         setClearDone]         = useState(false);

  const handleClearAllData = () => setShowClearConfirm(true);

  const confirmClear = async () => {
    setShowClearConfirm(false);
    try {
      await clearAllData();
      setClearDone(true);
      setTimeout(() => setClearDone(false), 3000);
    } catch (e) {
      console.error('Clear failed:', e);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* ── APPEARANCE ── */}
      <SectionLabel label="APPEARANCE" colors={colors} />
      <View style={[styles.section, { backgroundColor: colors.card }]}>
        <View style={[styles.row, { borderBottomColor: colors.border }]}>
          <RowIcon name={isDarkMode ? 'moon' : 'sunny'} color={isDarkMode ? '#818CF8' : '#F59E0B'} />
          <View style={styles.rowText}>
            <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>Dark Mode</Text>
            <Text style={[styles.rowSub, { color: colors.textMuted }]}>
              {isDarkMode ? 'Currently using dark theme' : 'Currently using light theme'}
            </Text>
          </View>
          <Switch
            value={isDarkMode}
            onValueChange={toggleTheme}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={isDarkMode ? colors.primaryLight : '#f4f3f4'}
            style={styles.switch}
          />
        </View>
      </View>

      {/* ── TASK MANAGEMENT ── */}
      <SectionLabel label="TASK MANAGEMENT" colors={colors} />
      <View style={[styles.section, { backgroundColor: colors.card }]}>
        <TouchableOpacity
          style={[styles.row, { borderBottomColor: colors.border }]}
          onPress={() => navigation.navigate('Categories')}
          activeOpacity={0.7}
        >
          <RowIcon name="folder" color="#3B82F6" />
          <View style={styles.rowText}>
            <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>Categories</Text>
            <Text style={[styles.rowSub, { color: colors.textMuted }]}>
              {categories.length} {categories.length === 1 ? 'category' : 'categories'}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={22} color={colors.textMuted} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.row, { borderBottomWidth: 0 }]}
          onPress={() => setAllTasksVisible(true)}
          activeOpacity={0.7}
        >
          <RowIcon name="list" color={colors.primary} />
          <View style={styles.rowText}>
            <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>All Tasks</Text>
            <Text style={[styles.rowSub, { color: colors.textMuted }]}>
              {tasks.length} total — tap to view
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={22} color={colors.textMuted} />
        </TouchableOpacity>
      </View>

      {/* ── DATA ── */}
      <SectionLabel label="DATA" colors={colors} />
      <View style={[styles.section, { backgroundColor: colors.card }]}>
        <TouchableOpacity
          style={[styles.row, { borderBottomWidth: 0 }]}
          onPress={handleClearAllData}
          activeOpacity={0.7}
        >
          <RowIcon name="trash" color={colors.error} />
          <View style={styles.rowText}>
            <Text style={[styles.rowTitle, { color: colors.error }]}>Clear All Data</Text>
            <Text style={[styles.rowSub, { color: colors.textMuted }]}>
              Delete all tasks and categories
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={22} color={colors.textMuted} />
        </TouchableOpacity>
      </View>

      {/* ── ABOUT ── */}
      <SectionLabel label="ABOUT" colors={colors} />
      <View style={[styles.section, { backgroundColor: colors.card }]}>
        <View style={[styles.row, { borderBottomColor: colors.border }]}>
          <RowIcon name="information-circle" color={colors.primary} />
          <View style={styles.rowText}>
            <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>App Version</Text>
            <Text style={[styles.rowSub, { color: colors.textMuted }]}>v1.0.0</Text>
          </View>
        </View>
        <View style={[styles.row, { borderBottomWidth: 0 }]}>
          <RowIcon name="person" color={colors.primary} />
          <View style={styles.rowText}>
            <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>Made by Ola</Text>
            <Text style={[styles.rowSub, { color: colors.textMuted }]}>
              GO-Task — Your productivity companion
            </Text>
          </View>
        </View>
      </View>

      <Text style={[styles.footer, { color: colors.textMuted }]}>GO-Task v1.0.0</Text>

      {/* ── All Tasks Modal ── */}
      <AllTasksModal
        visible={allTasksVisible}
        onClose={() => setAllTasksVisible(false)}
        tasks={tasks}
        colors={colors}
      />

      {/* ── Clear All Data confirm modal (web-safe) ── */}
      <Modal visible={showClearConfirm} transparent animationType="fade" onRequestClose={() => setShowClearConfirm(false)}>
        <View style={styles.confirmOverlay}>
          <View style={[styles.confirmBox, { backgroundColor: colors.card }]}>
            <Text style={[styles.confirmTitle, { color: colors.textPrimary }]}>Clear All Data</Text>
            <Text style={[styles.confirmMsg, { color: colors.textSecondary }]}>
              Delete all tasks and categories? This cannot be undone.
            </Text>
            <View style={styles.confirmRow}>
              <TouchableOpacity
                style={[styles.confirmBtn, { backgroundColor: colors.background, borderColor: colors.border }]}
                onPress={() => setShowClearConfirm(false)}
              >
                <Text style={[styles.confirmBtnText, { color: colors.textPrimary }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.confirmBtn, { backgroundColor: colors.error }]}
                onPress={confirmClear}
              >
                <Text style={[styles.confirmBtnText, { color: '#FFF' }]}>Delete All</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ── Success toast (replaces Alert 'Done') ── */}
      {clearDone && (
        <View style={[styles.toast, { backgroundColor: colors.success }]} pointerEvents="none">
          <Ionicons name="checkmark-circle" size={18} color="#FFF" />
          <Text style={styles.toastText}>All data cleared</Text>
        </View>
      )}
    </ScrollView>
  );
};

/* ─────────────────────────────────────────
   All Tasks Modal
───────────────────────────────────────── */
const AllTasksModal = ({ visible, onClose, tasks, colors }) => {
  const renderTask = ({ item }) => {
    const overdue = !item.isCompleted && isOverdue(item.deadline);
    const pc = getPriorityColor(item.priority, colors);
    return (
      <View style={[styles.taskRow, { borderBottomColor: colors.border, borderLeftColor: pc.color }]}>
        <View style={styles.taskRowContent}>
          <Text
            style={[
              styles.taskRowTitle,
              { color: colors.textPrimary },
              item.isCompleted && { textDecorationLine: 'line-through', opacity: 0.5 },
            ]}
            numberOfLines={1}
          >
            {item.title}
          </Text>
          <View style={styles.taskRowMeta}>
            {item.category && (
              <View style={[styles.taskCatBadge, { backgroundColor: item.category.color + '22' }]}>
                <Text style={[styles.taskCatText, { color: item.category.color }]}>
                  {item.category.name}
                </Text>
              </View>
            )}
            {item.deadline && (
              <Text style={[styles.taskDeadline, { color: overdue ? colors.error : colors.textMuted }]}>
                {overdue ? '⚠ ' : '🗓 '}
                {formatDateTime(item.deadline)}
              </Text>
            )}
          </View>
        </View>
        <View style={[styles.statusDot, { backgroundColor: item.isCompleted ? colors.success : pc.color }]} />
      </View>
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}>
        <View style={[styles.modalSheet, { backgroundColor: colors.card }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
              All Tasks ({tasks.length})
            </Text>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
              <Ionicons name="close" size={26} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>
          {tasks.length === 0 ? (
            <View style={styles.noTasksBox}>
              <Text style={[styles.noTasksText, { color: colors.textMuted }]}>No tasks yet.</Text>
            </View>
          ) : (
            <FlatList
              data={tasks}
              keyExtractor={(item) => item.id}
              renderItem={renderTask}
              contentContainerStyle={{ paddingBottom: 40 }}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>
      </View>
    </Modal>
  );
};

/* ── Small helpers ── */
const SectionLabel = ({ label, colors }) => (
  <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>{label}</Text>
);
const RowIcon = ({ name, color }) => (
  <View style={[styles.iconBox, { backgroundColor: color + '18' }]}>
    <Ionicons name={name} size={24} color={color} />
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 60 },

  sectionLabel: {
    fontSize: 13, fontWeight: '700', letterSpacing: 1.1,
    marginTop: 24, marginBottom: 10, marginLeft: 4,
  },
  section: { borderRadius: 18, overflow: 'hidden' },
  row: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 18, paddingVertical: 16,
    borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.07)',
    gap: 14, minHeight: 74,
  },
  iconBox: {
    width: 46, height: 46, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  rowText: { flex: 1, justifyContent: 'center' },
  rowTitle: { fontSize: 17, fontWeight: '600', lineHeight: 22 },
  rowSub: { fontSize: 14, fontWeight: '400', marginTop: 3, lineHeight: 20 },
  switch: { flexShrink: 0, transform: [{ scaleX: 1.1 }, { scaleY: 1.1 }] },
  footer: { textAlign: 'center', fontSize: 13, marginTop: 36, marginBottom: 16 },

  // All Tasks Modal
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modalSheet: {
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 18, borderBottomWidth: 1,
  },
  modalTitle: { fontSize: 20, fontWeight: '700' },
  noTasksBox: { padding: 40, alignItems: 'center' },
  noTasksText: { fontSize: 16 },
  taskRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 14,
    borderBottomWidth: 1, borderLeftWidth: 4,
    gap: 12,
  },
  taskRowContent: { flex: 1 },
  taskRowTitle: { fontSize: 16, fontWeight: '600', lineHeight: 22 },
  taskRowMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 5 },
  taskCatBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99 },
  taskCatText: { fontSize: 12, fontWeight: '600' },
  taskDeadline: { fontSize: 12, fontWeight: '400' },
  statusDot: { width: 12, height: 12, borderRadius: 6, flexShrink: 0 },

  // Clear confirm modal
  confirmOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center', alignItems: 'center', padding: 30,
  },
  confirmBox: {
    width: '100%', maxWidth: 360, borderRadius: 20, padding: 24, gap: 12,
  },
  confirmTitle: { fontSize: 18, fontWeight: '700' },
  confirmMsg: { fontSize: 15, lineHeight: 22 },
  confirmRow: { flexDirection: 'row', gap: 12, marginTop: 8 },
  confirmBtn: {
    flex: 1, paddingVertical: 13, borderRadius: 12,
    alignItems: 'center', borderWidth: 1,
  },
  confirmBtnText: { fontSize: 16, fontWeight: '700' },

  // Toast
  toast: {
    position: 'absolute', bottom: 40, alignSelf: 'center',
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 20, paddingVertical: 12, borderRadius: 99,
  },
  toastText: { color: '#FFF', fontSize: 15, fontWeight: '600' },
});

export default SettingsScreen;
