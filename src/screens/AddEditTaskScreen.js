import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Platform,
  KeyboardAvoidingView,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useTasks } from '../context/TaskContext';
import { getPriorityColor } from '../theme/colors';
import { PRIORITIES, RECURRING_TYPES } from '../utils/constants';
import CrossPlatformDatePicker from '../components/CrossPlatformDatePicker';
import { parseTitleForTime, applyTimeToDat } from '../utils/smartParse';

// ─────────────────────────────────────────────────────────────────────────────
// Custom confirm dialog — works on web + native (Alert.alert fails on web)
// ─────────────────────────────────────────────────────────────────────────────
const ConfirmModal = ({ visible, title, message, confirmLabel = 'Delete', onConfirm, onCancel, colors }) => (
  <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
    <View style={confirmStyles.overlay}>
      <View style={[confirmStyles.box, { backgroundColor: colors.card }]}>
        <Text style={[confirmStyles.title, { color: colors.textPrimary }]}>{title}</Text>
        <Text style={[confirmStyles.message, { color: colors.textSecondary }]}>{message}</Text>
        <View style={confirmStyles.row}>
          <TouchableOpacity
            style={[confirmStyles.btn, { backgroundColor: colors.background, borderColor: colors.border }]}
            onPress={onCancel}
          >
            <Text style={[confirmStyles.btnText, { color: colors.textPrimary }]}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[confirmStyles.btn, { backgroundColor: colors.error }]}
            onPress={onConfirm}
          >
            <Text style={[confirmStyles.btnText, { color: '#FFF' }]}>{confirmLabel}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  </Modal>
);

const confirmStyles = StyleSheet.create({
  overlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center', alignItems: 'center', padding: 30,
  },
  box: {
    width: '100%', maxWidth: 360, borderRadius: 20,
    padding: 24, gap: 12,
  },
  title:   { fontSize: 18, fontWeight: '700' },
  message: { fontSize: 15, lineHeight: 22 },
  row:     { flexDirection: 'row', gap: 12, marginTop: 8 },
  btn: {
    flex: 1, paddingVertical: 13, borderRadius: 12,
    alignItems: 'center', borderWidth: 1,
  },
  btnText: { fontSize: 16, fontWeight: '700' },
});

// ─────────────────────────────────────────────────────────────────────────────
// AddEditTaskScreen
// ─────────────────────────────────────────────────────────────────────────────
const AddEditTaskScreen = ({ navigation, route }) => {
  const { colors } = useTheme();
  const { tasks, categories, addTask, updateTask, deleteTask } = useTasks();
  const taskId = route.params?.taskId;
  const existingTask = taskId ? tasks.find(t => t.id === taskId) : null;

  const [title,            setTitle]            = useState(existingTask?.title || '');
  const [description,      setDescription]      = useState(existingTask?.description || '');
  const [selectedCategory, setSelectedCategory] = useState(existingTask?.category || null);
  const [priority,         setPriority]         = useState(existingTask?.priority || 'low');
  const [deadline,         setDeadline]         = useState(
    existingTask?.deadline ? new Date(existingTask.deadline) : null
  );
  const [isRecurring,      setIsRecurring]      = useState(existingTask?.isRecurring || false);
  const [recurringType,    setRecurringType]    = useState(existingTask?.recurringPattern?.type || 'daily');
  const [recurringInterval, setRecurringInterval] = useState(
    existingTask?.recurringPattern?.interval?.toString() || '1'
  );
  const [autoTimeApplied,  setAutoTimeApplied]  = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);   // ← custom modal

  const isEditing = !!existingTask;

  // ── Smart title parsing ───────────────────────────────────────────────────
  const handleTitleChange = (text) => {
    setTitle(text);
    const parsed = parseTitleForTime(text);
    if (parsed && !autoTimeApplied) {
      setDeadline(applyTimeToDat(deadline, parsed));
      setAutoTimeApplied(true);
    }
    if (!text.trim()) setAutoTimeApplied(false);
  };

  // ── Save ─────────────────────────────────────────────────────────────────
  const handleSave = () => {
    if (!title.trim()) {
      // Simple inline feedback instead of Alert (works on web too)
      setTitleError(true);
      return;
    }
    const taskData = {
      title: title.trim(), description: description.trim(),
      category: selectedCategory, priority, deadline,
      isRecurring,
      recurringPattern: isRecurring
        ? { type: recurringType, interval: parseInt(recurringInterval) || 1 }
        : null,
    };
    if (isEditing) updateTask(taskId, taskData);
    else           addTask(taskData);
    navigation.goBack();
  };

  // ── Delete ────────────────────────────────────────────────────────────────
  const confirmDelete = async () => {
    setShowDeleteConfirm(false);
    await deleteTask(taskId);
    navigation.goBack();
  };

  const [titleError, setTitleError] = useState(false);

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* ── Header ─────────────────────────────────────────────────────── */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        {/* Left: close */}
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <Ionicons name="close" size={28} color={colors.textPrimary} />
        </TouchableOpacity>

        {/* Centre: title */}
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
          {isEditing ? 'Edit Task' : 'New Task'}
        </Text>

        {/* Right: trash (edit) or save (new) */}
        {isEditing ? (
          <TouchableOpacity
            onPress={() => setShowDeleteConfirm(true)}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            style={[styles.trashBtn, { backgroundColor: colors.error + '18' }]}
          >
            <Ionicons name="trash-outline" size={20} color={colors.error} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={handleSave}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Text style={[styles.saveBtn, { color: colors.primary }]}>Save</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* ── Form ───────────────────────────────────────────────────────── */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Title */}
        <FieldGroup label="Title" colors={colors}>
          <TextInput
            style={[
              styles.input, styles.titleInput,
              {
                backgroundColor: colors.card,
                color: colors.textPrimary,
                borderColor: titleError ? colors.error : colors.border,
              },
            ]}
            value={title}
            onChangeText={(t) => { handleTitleChange(t); setTitleError(false); }}
            placeholder='e.g. "Class by 1" — time auto-fills!'
            placeholderTextColor={colors.textMuted}
            autoFocus={!isEditing}
          />
          {titleError && (
            <Text style={[styles.fieldError, { color: colors.error }]}>
              Please enter a task title
            </Text>
          )}
          {autoTimeApplied && !titleError && (
            <View style={[styles.smartHint, { backgroundColor: colors.primary + '15' }]}>
              <Ionicons name="flash" size={14} color={colors.primary} />
              <Text style={[styles.smartHintText, { color: colors.primary }]}>
                Time auto-detected from title
              </Text>
            </View>
          )}
        </FieldGroup>

        {/* Description */}
        <FieldGroup label="Description" colors={colors}>
          <TextInput
            style={[
              styles.input, styles.descInput,
              { backgroundColor: colors.card, color: colors.textPrimary, borderColor: colors.border },
            ]}
            value={description}
            onChangeText={setDescription}
            placeholder="Add details (optional)"
            placeholderTextColor={colors.textMuted}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
        </FieldGroup>

        {/* Category */}
        <FieldGroup label="Category" colors={colors}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.chipRow}>
              <TouchableOpacity
                style={[styles.catChip, {
                  backgroundColor: !selectedCategory ? colors.primary : colors.card,
                  borderColor: colors.primary,
                }]}
                onPress={() => setSelectedCategory(null)}
              >
                <Text style={[styles.catChipText, { color: !selectedCategory ? '#FFF' : colors.textPrimary }]}>
                  None
                </Text>
              </TouchableOpacity>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.catChip, {
                    backgroundColor: selectedCategory?.id === cat.id ? cat.color : colors.card,
                    borderColor: cat.color,
                  }]}
                  onPress={() => setSelectedCategory(cat)}
                >
                  <View style={[styles.dot, { backgroundColor: selectedCategory?.id === cat.id ? '#FFF' : cat.color }]} />
                  <Text style={[styles.catChipText, { color: selectedCategory?.id === cat.id ? '#FFF' : colors.textPrimary }]}>
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </FieldGroup>

        {/* Priority */}
        <FieldGroup label="Priority" colors={colors}>
          <View style={styles.chipRow}>
            {Object.values(PRIORITIES).map((p) => {
              const pc  = getPriorityColor(p.key, colors);
              const sel = priority === p.key;
              return (
                <TouchableOpacity
                  key={p.key}
                  style={[styles.priorityChip, { backgroundColor: sel ? pc.color : pc.bg, borderColor: pc.color }]}
                  onPress={() => setPriority(p.key)}
                >
                  <Ionicons name={p.icon} size={16} color={sel ? '#FFF' : pc.color} />
                  <Text style={[styles.priorityChipText, { color: sel ? '#FFF' : pc.color }]}>{p.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </FieldGroup>

        {/* Deadline */}
        <FieldGroup label="Deadline" colors={colors}>
          <CrossPlatformDatePicker
            value={deadline}
            onChange={setDeadline}
            onClear={() => { setDeadline(null); setAutoTimeApplied(false); }}
            colors={colors}
          />
        </FieldGroup>

        {/* Recurring */}
        <FieldGroup
          label="Recurring Task"
          colors={colors}
          rightElement={
            <TouchableOpacity
              style={[styles.toggleBtn, { backgroundColor: isRecurring ? colors.primary : colors.card }]}
              onPress={() => setIsRecurring(!isRecurring)}
            >
              <Ionicons
                name={isRecurring ? 'repeat' : 'repeat-outline'}
                size={20}
                color={isRecurring ? '#FFF' : colors.textMuted}
              />
            </TouchableOpacity>
          }
        >
          {isRecurring && (
            <View style={styles.recurringBox}>
              <View style={styles.chipRow}>
                {Object.values(RECURRING_TYPES).map((type) => (
                  <TouchableOpacity
                    key={type.key}
                    style={[styles.recurChip, {
                      backgroundColor: recurringType === type.key ? colors.primary : colors.card,
                      borderColor: colors.primary,
                    }]}
                    onPress={() => setRecurringType(type.key)}
                  >
                    <Text style={[styles.recurChipText, { color: recurringType === type.key ? '#FFF' : colors.textPrimary }]}>
                      {type.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              {recurringType === 'custom' && (
                <View style={styles.intervalRow}>
                  <Text style={[styles.intervalLabel, { color: colors.textSecondary }]}>Repeat every</Text>
                  <TextInput
                    style={[styles.intervalInput, {
                      backgroundColor: colors.card, color: colors.textPrimary, borderColor: colors.border,
                    }]}
                    value={recurringInterval}
                    onChangeText={setRecurringInterval}
                    keyboardType="number-pad"
                    maxLength={3}
                  />
                  <Text style={[styles.intervalLabel, { color: colors.textSecondary }]}>days</Text>
                </View>
              )}
            </View>
          )}
        </FieldGroup>

        {/* Save button at bottom of form when editing */}
        {isEditing && (
          <TouchableOpacity
            style={[styles.saveFullBtn, { backgroundColor: colors.primary }]}
            onPress={handleSave}
          >
            <Ionicons name="checkmark" size={20} color="#FFF" />
            <Text style={styles.saveFullBtnText}>Save Changes</Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      {/* ── Delete confirmation modal (web-safe) ───────────────────────── */}
      <ConfirmModal
        visible={showDeleteConfirm}
        title="Delete Task"
        message={`Delete "${title}"? This cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setShowDeleteConfirm(false)}
        colors={colors}
      />
    </KeyboardAvoidingView>
  );
};

// ── Helper field group wrapper ────────────────────────────────────────────────
const FieldGroup = ({ label, children, colors, rightElement }) => (
  <View style={styles.fieldGroup}>
    <View style={styles.fieldLabelRow}>
      <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{label}</Text>
      {rightElement}
    </View>
    {children}
  </View>
);

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1 },

  // Header
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 20, fontWeight: '700' },
  saveBtn: { fontSize: 18, fontWeight: '700' },
  trashBtn: {
    width: 38, height: 38, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },

  scroll: { flex: 1 },
  content: { padding: 20, paddingBottom: 60 },

  // Field group
  fieldGroup: { marginBottom: 22 },
  fieldLabelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  fieldLabel: { fontSize: 13, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' },
  fieldError: { fontSize: 13, fontWeight: '500', marginTop: 6, marginLeft: 2 },

  // Inputs
  input: { borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, fontSize: 17 },
  titleInput: { lineHeight: 24 },
  descInput: { minHeight: 100, textAlignVertical: 'top' },

  // Smart hint
  smartHint: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8, marginTop: 8 },
  smartHintText: { fontSize: 13, fontWeight: '600' },

  // Chips
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  catChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 99, borderWidth: 1.5, gap: 6 },
  catChipText: { fontSize: 15, fontWeight: '600' },
  dot: { width: 9, height: 9, borderRadius: 5 },

  priorityChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 14, borderWidth: 1.5, gap: 6 },
  priorityChipText: { fontSize: 15, fontWeight: '600' },

  // Recurring
  toggleBtn: { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  recurringBox: { marginTop: 14, gap: 14 },
  recurChip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 14, borderWidth: 1.5 },
  recurChipText: { fontSize: 15, fontWeight: '600' },
  intervalRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  intervalLabel: { fontSize: 17 },
  intervalInput: { width: 70, textAlign: 'center', borderWidth: 1.5, borderRadius: 12, paddingVertical: 10, fontSize: 18 },

  // Save button inside form (edit mode)
  saveFullBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 16, borderRadius: 16, gap: 10, marginTop: 12,
  },
  saveFullBtnText: { fontSize: 18, fontWeight: '700', color: '#FFF' },
});

export default AddEditTaskScreen;
