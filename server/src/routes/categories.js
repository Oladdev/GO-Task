import { Router } from 'express';
import pool from '../db.js';

const router = Router();

/**
 * GET /api/categories
 */
router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM categories ORDER BY name');
    res.json(rows);
  } catch (err) {
    console.error('GET /categories error:', err);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

/**
 * POST /api/categories
 * Body: { id, name, color }
 */
router.post('/', async (req, res) => {
  const { id, name, color } = req.body;
  if (!id || !name?.trim() || !color) {
    return res.status(400).json({ error: 'id, name, and color are required' });
  }
  try {
    const { rows } = await pool.query(
      'INSERT INTO categories (id, name, color) VALUES ($1,$2,$3) RETURNING *',
      [id, name.trim(), color]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('POST /categories error:', err);
    res.status(500).json({ error: 'Failed to create category' });
  }
});

/**
 * PUT /api/categories/:id
 * Body: { name, color }
 */
router.put('/:id', async (req, res) => {
  const { name, color } = req.body;
  try {
    const { rows } = await pool.query(
      `UPDATE categories
       SET name  = COALESCE($1, name),
           color = COALESCE($2, color)
       WHERE id = $3
       RETURNING *`,
      [name?.trim() ?? null, color ?? null, req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Category not found' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error('PUT /categories/:id error:', err);
    res.status(500).json({ error: 'Failed to update category' });
  }
});

/**
 * DELETE /api/categories/:id
 */
router.delete('/:id', async (req, res) => {
  try {
    const { rowCount } = await pool.query(
      'DELETE FROM categories WHERE id = $1',
      [req.params.id]
    );
    if (rowCount === 0) {
      return res.status(404).json({ error: 'Category not found' });
    }
    res.status(204).end();
  } catch (err) {
    console.error('DELETE /categories/:id error:', err);
    res.status(500).json({ error: 'Failed to delete category' });
  }
});

export default router;
