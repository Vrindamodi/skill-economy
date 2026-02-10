const express = require('express');
const { pool } = require('./database');
const { authMiddleware, generateCompletionOTP } = require('./auth');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

// Create Session
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { post_id, other_user_id, skill_id, session_date, duration_minutes, payment_amount, mode } = req.body;

    if (!post_id || !other_user_id || !payment_amount) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    // Check if user is learner or teacher (from post)
    const post = await pool.query('SELECT user_id, mode FROM posts WHERE id = $1', [post_id]);
    if (post.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const sessionId = uuidv4();
    const teacher_id = mode === 'learn' ? other_user_id : req.userId;
    const learner_id = mode === 'learn' ? req.userId : other_user_id;

    // Create session
    const session = await pool.query(
      `INSERT INTO sessions (id, post_id, teacher_id, learner_id, mode, skill_id, session_date, duration_minutes, payment_amount, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [sessionId, post_id, teacher_id, learner_id, mode, skill_id, session_date, duration_minutes, payment_amount, 'scheduled']
    );

    // Create escrow payment
    const platform_fee = Math.ceil(payment_amount * 0.05); // 5% fee
    const provider_amount = payment_amount - platform_fee;

    await pool.query(
      `INSERT INTO escrow_payments (id, session_id, amount, status, payment_method, platform_fee, provider_amount)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [uuidv4(), sessionId, payment_amount, 'pending', 'UPI', platform_fee, provider_amount]
    );

    res.status(201).json({
      success: true,
      session: session.rows[0]
    });
  } catch (error) {
    console.error('Create Session Error:', error);
    res.status(500).json({ success: false, message: 'Failed to create session' });
  }
});

// Get Session
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    const session = await pool.query(
      `SELECT s.*, 
              t.full_name as teacher_name, t.city as teacher_city,
              l.full_name as learner_name, l.city as learner_city,
              sk.name as skill_name
       FROM sessions s
       JOIN users t ON s.teacher_id = t.id
       JOIN users l ON s.learner_id = l.id
       LEFT JOIN skills sk ON s.skill_id = sk.id
       WHERE s.id = $1`,
      [id]
    );

    if (session.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    res.json({
      success: true,
      session: session.rows[0]
    });
  } catch (error) {
    console.error('Get Session Error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch session' });
  }
});

// Get User Sessions
router.get('/user/all', authMiddleware, async (req, res) => {
  try {
    const sessions = await pool.query(
      `SELECT s.*, 
              CASE WHEN s.teacher_id = $1 THEN u.full_name ELSE t.full_name END as other_user_name,
              sk.name as skill_name
       FROM sessions s
       JOIN users u ON s.learner_id = u.id
       JOIN users t ON s.teacher_id = t.id
       LEFT JOIN skills sk ON s.skill_id = sk.id
       WHERE s.teacher_id = $1 OR s.learner_id = $1
       ORDER BY s.session_date DESC`,
      [req.userId]
    );

    res.json({
      success: true,
      sessions: sessions.rows
    });
  } catch (error) {
    console.error('Get Sessions Error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch sessions' });
  }
});

// Complete Session
router.post('/:id/complete', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { completion_otp } = req.body;

    if (!completion_otp) {
      return res.status(400).json({ success: false, message: 'OTP required' });
    }

    const session = await pool.query(
      'SELECT * FROM sessions WHERE id = $1 AND (teacher_id = $2 OR learner_id = $2)',
      [id, req.userId]
    );

    if (session.rows.length === 0) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    // Update session
    const updated = await pool.query(
      'UPDATE sessions SET status = $1, outcome_status = $2, completion_otp = $3 WHERE id = $4 RETURNING *',
      ['completed', 'pending', completion_otp, id]
    );

    res.json({
      success: true,
      session: updated.rows[0]
    });
  } catch (error) {
    console.error('Complete Session Error:', error);
    res.status(500).json({ success: false, message: 'Failed to complete session' });
  }
});

// Cancel Session
router.post('/:id/cancel', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    const session = await pool.query(
      'SELECT * FROM sessions WHERE id = $1 AND (teacher_id = $2 OR learner_id = $2)',
      [id, req.userId]
    );

    if (session.rows.length === 0) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    await pool.query(
      'UPDATE sessions SET status = $1 WHERE id = $2',
      ['cancelled', id]
    );

    res.json({
      success: true,
      message: 'Session cancelled'
    });
  } catch (error) {
    console.error('Cancel Session Error:', error);
    res.status(500).json({ success: false, message: 'Failed to cancel session' });
  }
});

module.exports = router;
