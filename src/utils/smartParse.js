/**
 * Parses natural-language time hints from a task title.
 *
 * Examples:
 *   "class by 1"           → 13:00  (1 PM – assumes PM for 1-6)
 *   "meeting by 9am"       → 09:00
 *   "standup at 10:30"     → 10:30
 *   "submit report by 11"  → 23:00  (11 → 11 PM if > 6)
 *   "dinner at 7pm"        → 19:00
 *
 * Returns { hour, minute } or null if nothing found.
 */
export const parseTitleForTime = (title) => {
  if (!title) return null;

  // Patterns we look for (case-insensitive):
  //   "by 1pm", "at 2:30am", "by 9", "at 10", "at 11:45pm"
  const patterns = [
    // "by 3:45pm" / "at 10:30am"
    /\b(?:by|at)\s+(\d{1,2}):(\d{2})\s*(am|pm)?\b/i,
    // "by 3pm" / "at 10"
    /\b(?:by|at)\s+(\d{1,2})\s*(am|pm)?\b/i,
  ];

  for (const pattern of patterns) {
    const match = title.match(pattern);
    if (match) {
      let hour = parseInt(match[1], 10);
      const minute = match[2] && match[2].length === 2 ? parseInt(match[2], 10) : 0;
      const meridiem = (match[3] || match[2] || '').toLowerCase();

      if (meridiem === 'am') {
        if (hour === 12) hour = 0;
      } else if (meridiem === 'pm') {
        if (hour !== 12) hour += 12;
      } else {
        // No am/pm given — heuristic:
        // 1–6  → assume PM (1pm–6pm)
        // 7–11 → assume AM (7am–11am)
        // 12   → assume noon (PM)
        if (hour >= 1 && hour <= 6) hour += 12;
        // 7–11 stay as-is (AM)
        // 12 stays as-is (noon)
      }

      if (hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59) {
        return { hour, minute };
      }
    }
  }

  return null;
};

/**
 * Given a Date (or null) + { hour, minute } from the parser,
 * return a new Date with those hours/minutes set.
 * If base is null, uses today as the base date.
 */
export const applyTimeToDat = (base, { hour, minute }) => {
  const d = base ? new Date(base) : new Date();
  d.setHours(hour, minute, 0, 0);
  return d;
};

/**
 * Pad a number to 2 digits: 3 → "03"
 */
export const pad2 = (n) => String(n).padStart(2, '0');

/**
 * Format a Date to "YYYY-MM-DD" for the date input field
 */
export const toDateString = (date) => {
  if (!date) return '';
  const d = new Date(date);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
};

/**
 * Format a Date to "HH:MM" for the time input field
 */
export const toTimeString = (date) => {
  if (!date) return '';
  const d = new Date(date);
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
};

/**
 * Parse "YYYY-MM-DD" + "HH:MM" strings into a single Date.
 * Returns null if either string is empty or invalid.
 */
export const parseDateTimeStrings = (dateStr, timeStr) => {
  if (!dateStr) return null;

  // Parse date parts
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) return null;

  const d = new Date();
  d.setFullYear(year, month - 1, day);

  if (timeStr) {
    const [hour, minute] = timeStr.split(':').map(Number);
    d.setHours(hour || 0, minute || 0, 0, 0);
  } else {
    d.setHours(23, 59, 0, 0); // end of day if no time given
  }

  return d;
};
