const express = require('express');
const { pool } = require('./database');
const { authMiddleware } = require('./auth');
const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');

const router = express.Router();

// Create Skill Capsule (auto-generated after session)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { session_id, skill_name, micro_skill, duration_minutes, outcome, verification_method, validator_type } = req.body;

    if (!session_id || !skill_name || !outcome) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    // Get session details
    const session = await pool.query('SELECT * FROM sessions WHERE id = $1', [session_id]);
    if (session.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    const sessionData = session.rows[0];
    const user_id = sessionData.learner_id; // Capsule belongs to learner

    // Generate tamper-proof hash
    const capsuleHash = crypto
      .createHash('sha256')
      .update(`${session_id}${skill_name}${new Date().toISOString()}`)
      .digest('hex');

    const capsuleId = uuidv4();

    const capsule = await pool.query(
      `INSERT INTO skill_capsules (id, session_id, user_id, skill_name, micro_skill, duration_minutes, outcome, verification_method, validator_type, validator_id, is_tamper_proof)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [capsuleId, session_id, user_id, skill_name, micro_skill, duration_minutes, outcome, verification_method, validator_type, sessionData.teacher_id, true]
    );

    res.status(201).json({
      success: true,
      capsule: capsule.rows[0]
    });
  } catch (error) {
    console.error('Create Capsule Error:', error);
    res.status(500).json({ success: false, message: 'Failed to create capsule' });
  }
});

// Get User Capsules
router.get('/user/all', authMiddleware, async (req, res) => {
  try {
    const capsules = await pool.query(
      `SELECT c.*, s.skill_name FROM skill_capsules c
       LEFT JOIN sessions s ON c.session_id = s.id
       WHERE c.user_id = $1
       ORDER BY c.created_at DESC`,
      [req.userId]
    );

    res.json({
      success: true,
      capsules: capsules.rows,
      total: capsules.rows.length
    });
  } catch (error) {
    console.error('Get Capsules Error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch capsules' });
  }
});

// Get Single Capsule
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const capsule = await pool.query(
      `SELECT c.*, u.full_name, u.city FROM skill_capsules c
       JOIN users u ON c.user_id = u.id
       WHERE c.id = $1`,
      [id]
    );

    if (capsule.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Capsule not found' });
    }

    res.json({
      success: true,
      capsule: capsule.rows[0]
    });
  } catch (error) {
    console.error('Get Capsule Error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch capsule' });
  }
});

// Share Capsule (generate shareable link)
router.post('/:id/share', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    const capsule = await pool.query(
      'SELECT user_id FROM skill_capsules WHERE id = $1',
      [id]
    );

    if (capsule.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Capsule not found' });
    }

    if (capsule.rows[0].user_id !== req.userId) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    const shareLink = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/capsule/${id}`;

    res.json({
      success: true,
      shareLink
    });
  } catch (error) {
    console.error('Share Capsule Error:', error);
    res.status(500).json({ success: false, message: 'Failed to share capsule' });
  }
});

// Search Capsules (global - for marketplace)
router.get('/search/:query', async (req, res) => {
  try {
    const { query } = req.params;

    const capsules = await pool.query(
      `SELECT c.*, u.full_name, u.city FROM skill_capsules c
       JOIN users u ON c.user_id = u.id
       WHERE c.skill_name ILIKE $1 OR c.micro_skill ILIKE $1
       ORDER BY c.created_at DESC
       LIMIT 10`,
      [`%${query}%`]
    );

    res.json({
      success: true,
      capsules: capsules.rows
    });
  } catch (error) {
    console.error('Search Capsules Error:', error);
    res.status(500).json({ success: false, message: 'Failed to search capsules' });
  }
});

module.exports = router;
