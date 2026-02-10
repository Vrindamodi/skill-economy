const express = require('express');
const { pool } = require('./database');
const { authMiddleware } = require('./auth');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

// Create Post
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { mode, skill_id, title, description, budget, duration_minutes, preferred_time, location, work_type } = req.body;

    if (!mode || !title || !description) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const postId = uuidv4();

    const post = await pool.query(
      `INSERT INTO posts (id, user_id, mode, skill_id, title, description, budget, duration_minutes, preferred_time, location, work_type)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [postId, req.userId, mode, skill_id, title, description, budget, duration_minutes, JSON.stringify(preferred_time), location, work_type]
    );

    res.status(201).json({
      success: true,
      post: post.rows[0]
    });
  } catch (error) {
    console.error('Create Post Error:', error);
    res.status(500).json({ success: false, message: 'Failed to create post' });
  }
});

// Get All Posts (with filtering)
router.get('/all', async (req, res) => {
  try {
    const { mode, skill_id, location, sort_by } = req.query;

    let query = 'SELECT p.*, u.full_name, u.city, s.name as skill_name FROM posts p JOIN users u ON p.user_id = u.id LEFT JOIN skills s ON p.skill_id = s.id WHERE p.status = $1';
    const params = ['active'];

    if (mode) {
      query += ' AND p.mode = $' + (params.length + 1);
      params.push(mode);
    }

    if (skill_id) {
      query += ' AND p.skill_id = $' + (params.length + 1);
      params.push(skill_id);
    }

    if (location) {
      query += ' AND u.city ILIKE $' + (params.length + 1);
      params.push(`%${location}%`);
    }

    if (sort_by === 'recent') {
      query += ' ORDER BY p.created_at DESC';
    } else if (sort_by === 'budget') {
      query += ' ORDER BY p.budget DESC';
    } else {
      query += ' ORDER BY p.updated_at DESC';
    }

    const posts = await pool.query(query, params);

    res.json({
      success: true,
      posts: posts.rows
    });
  } catch (error) {
    console.error('Get Posts Error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch posts' });
  }
});

// Get My Posts
router.get('/my-posts', authMiddleware, async (req, res) => {
  try {
    const posts = await pool.query(
      `SELECT p.*, s.name as skill_name FROM posts p
       LEFT JOIN skills s ON p.skill_id = s.id
       WHERE p.user_id = $1
       ORDER BY p.created_at DESC`,
      [req.userId]
    );

    res.json({
      success: true,
      posts: posts.rows
    });
  } catch (error) {
    console.error('My Posts Error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch your posts' });
  }
});

// Get Single Post
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const post = await pool.query(
      `SELECT p.*, u.full_name, u.city, u.id as user_id, s.name as skill_name 
       FROM posts p
       JOIN users u ON p.user_id = u.id
       LEFT JOIN skills s ON p.skill_id = s.id
       WHERE p.id = $1`,
      [id]
    );

    if (post.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    res.json({
      success: true,
      post: post.rows[0]
    });
  } catch (error) {
    console.error('Get Post Error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch post' });
  }
});

// Update Post
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, budget, duration_minutes, status } = req.body;

    const post = await pool.query(
      'SELECT user_id FROM posts WHERE id = $1',
      [id]
    );

    if (post.rows.length === 0 || post.rows[0].user_id !== req.userId) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    const updated = await pool.query(
      `UPDATE posts SET title = $1, description = $2, budget = $3, duration_minutes = $4, status = $5, updated_at = CURRENT_TIMESTAMP
       WHERE id = $6
       RETURNING *`,
      [title, description, budget, duration_minutes, status, id]
    );

    res.json({
      success: true,
      post: updated.rows[0]
    });
  } catch (error) {
    console.error('Update Post Error:', error);
    res.status(500).json({ success: false, message: 'Failed to update post' });
  }
});

// Delete Post
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    const post = await pool.query(
      'SELECT user_id FROM posts WHERE id = $1',
      [id]
    );

    if (post.rows.length === 0 || post.rows[0].user_id !== req.userId) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    await pool.query('DELETE FROM posts WHERE id = $1', [id]);

    res.json({
      success: true,
      message: 'Post deleted'
    });
  } catch (error) {
    console.error('Delete Post Error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete post' });
  }
});

// Like Post
router.post('/:id/like', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query(
      'UPDATE posts SET likes_count = likes_count + 1 WHERE id = $1',
      [id]
    );

    res.json({ success: true, message: 'Post liked' });
  } catch (error) {
    console.error('Like Post Error:', error);
    res.status(500).json({ success: false, message: 'Failed to like post' });
  }
});

// Bookmark Post
router.post('/:id/bookmark', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query(
      'UPDATE posts SET bookmarks_count = bookmarks_count + 1 WHERE id = $1',
      [id]
    );

    res.json({ success: true, message: 'Post bookmarked' });
  } catch (error) {
    console.error('Bookmark Post Error:', error);
    res.status(500).json({ success: false, message: 'Failed to bookmark post' });
  }
});

module.exports = router;
