/**
 * CrossPlatformDatePicker
 *
 * A 100% JavaScript, cross-platform date + time picker that works on:
 *   - iOS, Android, and Web
 *
 * Uses two TextInput fields:
 *   - Date field: YYYY-MM-DD (plus "Today" / "Tomorrow" quick chips)
 *   - Time field: HH:MM (24-hour; user can also type "1pm", "9am" etc.)
 *
 * On native you could optionally swap the TextInputs for a modal DateTimePicker,
 * but pure TextInputs keeps this 100% web-safe.
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { toDateString, toTimeString, parseDateTimeStrings, pad2 } from '../utils/smartParse';

// Quick-select days
const quickDates = () => {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);

  return [
    { label: 'Today', date: today },
    { label: 'Tomorrow', date: tomorrow },
    { label: 'Next week', date: nextWeek },
  ].map(({ label, date }) => ({ label, value: toDateString(date) }));
};

// Quick-select times
const quickTimes = [
  { label: '9 AM', value: '09:00' },
  { label: '12 PM', value: '12:00' },
  { label: '3 PM', value: '15:00' },
  { label: '6 PM', value: '18:00' },
  { label: '9 PM', value: '21:00' },
  { label: 'EOD', value: '23:59' },
];

/**
 * A minimal time string parser that handles:
 *   "9am" → "09:00"
 *   "3pm" → "15:00"
 *   "10:30" → "10:30"
 *   "1" → "13:00" (heuristic: 1-6 → PM)
 */
const normalizeTimeInput = (raw) => {
  const s = raw.trim().toLowerCase();
  // HH:MM format – validate and return
  const colonMatch = s.match(/^(\d{1,2}):(\d{2})\s*(am|pm)?$/);
  if (colonMatch) {
    let h = parseInt(colonMatch[1]);
    const m = parseInt(colonMatch[2]);
    if (colonMatch[3] === 'pm' && h !== 12) h += 12;
    if (colonMatch[3] === 'am' && h === 12) h = 0;
    if (h <= 23 && m <= 59) return `${pad2(h)}:${pad2(m)}`;
  }
  // "9am" / "3pm" / "9" / "14"
  const simpleMatch = s.match(/^(\d{1,2})\s*(am|pm)?$/);
  if (simpleMatch) {
    let h = parseInt(simpleMatch[1]);
    const suf = simpleMatch[2];
    if (suf === 'pm' && h !== 12) h += 12;
    else if (suf === 'am' && h === 12) h = 0;
    else if (!suf) {
      // heuristic
      if (h >= 1 && h <= 6) h += 12;
    }
    if (h >= 0 && h <= 23) return `${pad2(h)}:00`;
  }
  return null;
};

const CrossPlatformDatePicker = ({ value, onChange, onClear, colors }) => {
  const [visible, setVisible] = useState(false);
  const [dateStr, setDateStr] = useState(value ? toDateString(value) : '');
  const [timeStr, setTimeStr] = useState(value ? toTimeString(value) : '');
  const [timeRaw, setTimeRaw] = useState(value ? toTimeString(value) : '');
  const [dateError, setDateError] = useState('');
  const [timeError, setTimeError] = useState('');

  // Sync when external value changes (e.g. smart parse from title)
  useEffect(() => {
    if (value) {
      setDateStr(toDateString(value));
      const ts = toTimeString(value);
      setTimeStr(ts);
      setTimeRaw(ts);
    }
  }, [value]);

  const formatDisplay = () => {
    if (!value) return 'Set deadline';
    const d = new Date(value);
    const datePart = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    const timePart = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    return `${datePart}  ·  ${timePart}`;
  };

  const applyAndClose = (dStr, tStr) => {
    const result = parseDateTimeStrings(dStr, tStr);
    if (result) {
      onChange(result);
    }
    setVisible(false);
  };

  const handleDateChange = (text) => {
    setDateStr(text);
    setDateError('');
    // Auto-format: insert dashes as user types digits
    // e.g. "20260225" → we don't auto-dash, but we validate on blur
  };

  const handleDateBlur = () => {
    // Accept YYYY-MM-DD or MM/DD/YYYY or MMDDYYYY (8 digits)
    let normalized = dateStr.trim();
    if (/^\d{8}$/.test(normalized)) {
      normalized = `${normalized.slice(0,4)}-${normalized.slice(4,6)}-${normalized.slice(6,8)}`;
    }
    if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(normalized)) {
      const [m, d, y] = normalized.split('/');
      normalized = `${y}-${pad2(parseInt(m))}-${pad2(parseInt(d))}`;
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(normalized)) {
      setDateStr(normalized);
      setDateError('');
    } else if (normalized !== '') {
      setDateError('Use YYYY-MM-DD format');
    }
  };

  const handleTimeBlur = () => {
    const norm = normalizeTimeInput(timeRaw);
    if (norm) {
      setTimeStr(norm);
      setTimeRaw(norm);
      setTimeError('');
    } else if (timeRaw.trim() !== '') {
      setTimeError('Try "9am", "14:30", or "3pm"');
    }
  };

  const quickDateChips = quickDates();

  return (
    <>
      {/* Trigger button */}
      <TouchableOpacity
        style={[
          styles.trigger,
          { backgroundColor: colors.card, borderColor: value ? colors.primary : colors.border },
        ]}
        onPress={() => setVisible(true)}
      >
        <Ionicons
          name="calendar"
          size={20}
          color={value ? colors.primary : colors.textMuted}
        />
        <Text style={[styles.triggerText, { color: value ? colors.textPrimary : colors.textMuted }]}>
          {formatDisplay()}
        </Text>
        {value && (
          <TouchableOpacity
            onPress={(e) => { e.stopPropagation?.(); onClear(); }}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="close-circle" size={20} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      </TouchableOpacity>

      {/* Modal picker */}
      <Modal
        visible={visible}
        animationType="slide"
        transparent
        onRequestClose={() => setVisible(false)}
      >
        <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
          <View style={[styles.sheet, { backgroundColor: colors.card }]}>
            {/* Header */}
            <View style={[styles.sheetHeader, { borderBottomColor: colors.border }]}>
              <Text style={[styles.sheetTitle, { color: colors.textPrimary }]}>
                Set Deadline
              </Text>
              <TouchableOpacity onPress={() => setVisible(false)}>
                <Ionicons name="close" size={26} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.sheetBody} showsVerticalScrollIndicator={false}>
              {/* ── DATE ── */}
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>📅 DATE</Text>

              {/* Quick date chips */}
              <View style={styles.chips}>
                {quickDateChips.map((q) => (
                  <TouchableOpacity
                    key={q.label}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: dateStr === q.value ? colors.primary : colors.background,
                        borderColor: colors.primary,
                      },
                    ]}
                    onPress={() => { setDateStr(q.value); setDateError(''); }}
                  >
                    <Text style={[styles.chipText, { color: dateStr === q.value ? '#FFF' : colors.primary }]}>
                      {q.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Date text input */}
              <TextInput
                style={[
                  styles.input,
                  { backgroundColor: colors.background, color: colors.textPrimary, borderColor: dateError ? colors.error : colors.border },
                ]}
                value={dateStr}
                onChangeText={handleDateChange}
                onBlur={handleDateBlur}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={colors.textMuted}
                keyboardType={Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'default'}
              />
              {!!dateError && (
                <Text style={[styles.errorText, { color: colors.error }]}>{dateError}</Text>
              )}

              {/* ── TIME ── */}
              <Text style={[styles.fieldLabel, { color: colors.textSecondary, marginTop: 20 }]}>⏰ TIME</Text>

              {/* Quick time chips */}
              <View style={styles.chips}>
                {quickTimes.map((q) => (
                  <TouchableOpacity
                    key={q.value}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: timeStr === q.value ? colors.primary : colors.background,
                        borderColor: colors.primary,
                      },
                    ]}
                    onPress={() => { setTimeStr(q.value); setTimeRaw(q.value); setTimeError(''); }}
                  >
                    <Text style={[styles.chipText, { color: timeStr === q.value ? '#FFF' : colors.primary }]}>
                      {q.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Time text input */}
              <TextInput
                style={[
                  styles.input,
                  { backgroundColor: colors.background, color: colors.textPrimary, borderColor: timeError ? colors.error : colors.border },
                ]}
                value={timeRaw}
                onChangeText={setTimeRaw}
                onBlur={handleTimeBlur}
                placeholder='e.g. 14:30 or "9am" or "3pm"'
                placeholderTextColor={colors.textMuted}
              />
              {!!timeError && (
                <Text style={[styles.errorText, { color: colors.error }]}>{timeError}</Text>
              )}

              {/* Smart parse hint */}
              <View style={[styles.hintBox, { backgroundColor: colors.primary + '15' }]}>
                <Ionicons name="bulb-outline" size={16} color={colors.primary} />
                <Text style={[styles.hintText, { color: colors.primary }]}>
                  Smart tip: Type "class by 1" in the task title and the deadline time will be filled automatically!
                </Text>
              </View>
            </ScrollView>

            {/* Footer buttons */}
            <View style={[styles.sheetFooter, { borderTopColor: colors.border }]}>
              {value && (
                <TouchableOpacity
                  style={[styles.clearBtn, { borderColor: colors.border }]}
                  onPress={() => { onClear(); setDateStr(''); setTimeStr(''); setTimeRaw(''); setVisible(false); }}
                >
                  <Text style={[styles.clearBtnText, { color: colors.textPrimary }]}>Clear</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={[styles.applyBtn, { backgroundColor: colors.primary, flex: value ? 2 : 1 }]}
                onPress={() => applyAndClose(dateStr, timeStr || timeRaw)}
              >
                <Text style={styles.applyBtnText}>Set Deadline</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 10,
    minHeight: 54,
  },
  triggerText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
  },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderBottomWidth: 1,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  sheetBody: {
    padding: 20,
    paddingBottom: 8,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 99,
    borderWidth: 1.5,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 17,
    fontWeight: '500',
  },
  errorText: {
    fontSize: 13,
    marginTop: 5,
    marginLeft: 4,
    fontWeight: '500',
  },
  hintBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    borderRadius: 12,
    padding: 14,
    marginTop: 20,
    marginBottom: 4,
  },
  hintText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  sheetFooter: {
    flexDirection: 'row',
    gap: 12,
    padding: 20,
    paddingBottom: 32,
    borderTopWidth: 1,
  },
  clearBtn: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  clearBtnText: {
    fontSize: 17,
    fontWeight: '600',
  },
  applyBtn: {
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
  },
  applyBtnText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFF',
  },
});

export default CrossPlatformDatePicker;
