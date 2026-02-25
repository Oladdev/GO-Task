import { Router } from 'express';
import pool from '../db.js';

const router = Router();

// ── Helpers ──────────────────────────────────────────────────────────────────

/** Convert a snake_case DB row to camelCase for the frontend */
const rowToTask = (row) => ({
  id:               row.id,
  title:            row.title,
  description:      row.description,
  category:         row.category,
  priority:         row.priority,
  deadline:         row.deadline,
  isCompleted:      row.is_completed,
  isRecurring:      row.is_recurring,
  recurringPattern: row.recurring_pattern,
  createdAt:        row.created_at,
  completedAt:      row.completed_at,
});

// ── Routes ────────────────────────────────────────────────────────────────────

/**
 * GET /api/tasks
 * Returns all tasks ordered by creation date desc.
 */
router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM tasks ORDER BY created_at DESC'
    );
    res.json(rows.map(rowToTask));
  } catch (err) {
    console.error('GET /tasks error:', err);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

/**
 * POST /api/tasks
 * Body: { id, title, description, category, priority, deadline,
 *         isRecurring, recurringPattern }
 */
router.post('/', async (req, res) => {
  const {
    id,
    title,
    description = '',
    category = null,
    priority = 'low',
    deadline = null,
    isRecurring = false,
    recurringPattern = null,
  } = req.body;

  if (!id || !title?.trim()) {
    return res.status(400).json({ error: 'id and title are required' });
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO tasks
         (id, title, description, category, priority, deadline,
          is_recurring, recurring_pattern)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       RETURNING *`,
      [
        id,
        title.trim(),
        description,
        category ? JSON.stringify(category) : null,
        priority,
        deadline,
        isRecurring,
        recurringPattern ? JSON.stringify(recurringPattern) : null,
      ]
    );
    res.status(201).json(rowToTask(rows[0]));
  } catch (err) {
    console.error('POST /tasks error:', err);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

/**
 * PUT /api/tasks/:id
 * Full update — any field can be changed.
 */
router.put('/:id', async (req, res) => {
  const {
    title,
    description,
    category,
    priority,
    deadline,
    isCompleted,
    isRecurring,
    recurringPattern,
    completedAt,
  } = req.body;

  try {
    const { rows } = await pool.query(
      `UPDATE tasks SET
         title             = COALESCE($1, title),
         description       = COALESCE($2, description),
         category          = COALESCE($3::jsonb, category),
         priority          = COALESCE($4, priority),
         deadline          = $5,
         is_completed      = COALESCE($6, is_completed),
         is_recurring      = COALESCE($7, is_recurring),
         recurring_pattern = COALESCE($8::jsonb, recurring_pattern),
         completed_at      = $9
       WHERE id = $10
       RETURNING *`,
      [
        title?.trim() ?? null,
        description ?? null,
        category !== undefined ? JSON.stringify(category) : null,
        priority ?? null,
        deadline !== undefined ? deadline : null,
        isCompleted ?? null,
        isRecurring ?? null,
        recurringPattern !== undefined ? JSON.stringify(recurringPattern) : null,
        completedAt ?? null,
        req.params.id,
      ]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }
    res.json(rowToTask(rows[0]));
  } catch (err) {
    console.error('PUT /tasks/:id error:', err);
    res.status(500).json({ error: 'Failed to update task' });
  }
});

/**
 * PATCH /api/tasks/:id/toggle
 * Flips is_completed and sets/clears completed_at.
 */
router.patch('/:id/toggle', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `UPDATE tasks
       SET is_completed = NOT is_completed,
           completed_at = CASE WHEN NOT is_completed THEN NOW() ELSE NULL END
       WHERE id = $1
       RETURNING *`,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }
    res.json(rowToTask(rows[0]));
  } catch (err) {
    console.error('PATCH /tasks/:id/toggle error:', err);
    res.status(500).json({ error: 'Failed to toggle task' });
  }
});

/**
 * DELETE /api/tasks/:id
 */
router.delete('/:id', async (req, res) => {
  try {
    const { rowCount } = await pool.query(
      'DELETE FROM tasks WHERE id = $1',
      [req.params.id]
    );
    if (rowCount === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }
    res.status(204).end();
  } catch (err) {
    console.error('DELETE /tasks/:id error:', err);
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

export default router;
