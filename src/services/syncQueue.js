/**
 * syncQueue.js
 *
 * Offline-first sync queue.
 *
 * When an API call fails (device is offline), the intended operation is
 * serialised to AsyncStorage under "@go_task_sync_queue".  When the device
 * comes back online, TaskContext calls `flushQueue()` which replays every
 * stored operation against the live API in FIFO order.
 *
 * Operations stored:
 *   { id, type, payload, retries, timestamp }
 *   type: 'CREATE_TASK' | 'UPDATE_TASK' | 'DELETE_TASK' | 'TOGGLE_TASK'
 *         'CREATE_CAT'  | 'UPDATE_CAT'  | 'DELETE_CAT'
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { taskApi, categoryApi } from './api.js';

const QUEUE_KEY = '@go_task_sync_queue';
const MAX_RETRIES = 5;

// ── Internal helpers ──────────────────────────────────────────────────────────

const loadQueue = async () => {
  try {
    const raw = await AsyncStorage.getItem(QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const saveQueue = async (queue) => {
  try {
    await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  } catch (e) {
    console.warn('syncQueue: could not persist queue', e.message);
  }
};

// ── Public API ────────────────────────────────────────────────────────────────

/**
 * Enqueue a failed operation so it can be retried later.
 */
export const enqueue = async (type, payload) => {
  const queue = await loadQueue();
  queue.push({
    id:        `${Date.now()}_${Math.random().toString(36).slice(2)}`,
    type,
    payload,
    retries:   0,
    timestamp: new Date().toISOString(),
  });
  await saveQueue(queue);
  console.log(`📥 Queued offline op: ${type}`);
};

/**
 * Returns how many operations are waiting.
 */
export const pendingCount = async () => {
  const q = await loadQueue();
  return q.length;
};

/**
 * Execute one queued operation against the live API.
 * Returns true if the operation succeeded, false otherwise.
 */
const executeOp = async (op) => {
  const { type, payload } = op;
  try {
    switch (type) {
      case 'CREATE_TASK':  await taskApi.create(payload);                    break;
      case 'UPDATE_TASK':  await taskApi.update(payload.id, payload.updates); break;
      case 'DELETE_TASK':  await taskApi.remove(payload.id);                  break;
      case 'TOGGLE_TASK':  await taskApi.toggle(payload.id);                  break;
      case 'CREATE_CAT':   await categoryApi.create(payload);                 break;
      case 'UPDATE_CAT':   await categoryApi.update(payload.id, payload.updates); break;
      case 'DELETE_CAT':   await categoryApi.remove(payload.id);              break;
      default:
        console.warn('syncQueue: unknown op type', type);
    }
    return true;
  } catch (err) {
    console.warn(`syncQueue: op ${type} failed –`, err.message);
    return false;
  }
};

/**
 * Flush the entire queue. Call this when the device comes back online.
 *
 * - Processes ops in FIFO order.
 * - Successful ops are removed.
 * - Failed ops have their retry count incremented; ops that exceed MAX_RETRIES
 *   are dropped with a warning.
 *
 * Returns { flushed, remaining, dropped }
 */
export const flushQueue = async () => {
  const queue = await loadQueue();
  if (queue.length === 0) return { flushed: 0, remaining: 0, dropped: 0 };

  console.log(`🔄 Flushing ${queue.length} offline op(s)…`);

  const remaining = [];
  let flushed = 0;
  let dropped  = 0;

  for (const op of queue) {
    const ok = await executeOp(op);
    if (ok) {
      flushed++;
    } else {
      op.retries++;
      if (op.retries >= MAX_RETRIES) {
        console.warn(`syncQueue: dropping op ${op.type} after ${MAX_RETRIES} retries`);
        dropped++;
      } else {
        remaining.push(op);
      }
    }
  }

  await saveQueue(remaining);
  console.log(`✅ Flush done – flushed:${flushed} remaining:${remaining.length} dropped:${dropped}`);
  return { flushed, remaining: remaining.length, dropped };
};

/**
 * Wipe the queue completely (e.g. when user clears all app data).
 */
export const clearQueue = async () => {
  await AsyncStorage.removeItem(QUEUE_KEY);
};
