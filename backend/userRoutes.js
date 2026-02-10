const express = require('express');
const { pool } = require('./database');
const { hashPassword, comparePassword, generateToken, authMiddleware } = require('./auth');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

// Register User
router.post('/register', async (req, res) => {
  try {
    const { phone, email, password, full_name, age, city, locality, preferred_languages } = req.body;

    if (!phone && !email) {
      return res.status(400).json({ success: false, message: 'Phone or email required' });
    }

    if (!password || !full_name || !age || !city || !locality) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    // Check if user exists
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE email = $1 OR phone = $2',
      [email, phone]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({ success: false, message: 'User already exists' });
    }

    const passwordHash = await hashPassword(password);
    const userId = uuidv4();

    // Insert user
    await pool.query(
      `INSERT INTO users (id, phone, email, password_hash, full_name, age, city, locality, preferred_languages)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [userId, phone, email, passwordHash, full_name, age, city, locality, preferred_languages]
    );

    // Create wallet
    await pool.query(
      'INSERT INTO skill_wallets (user_id) VALUES ($1)',
      [userId]
    );

    const token = generateToken(userId);

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      userId
    });
  } catch (error) {
    console.error('Registration Error:', error);
    res.status(500).json({ success: false, message: 'Registration failed' });
  }
});

// Login User
router.post('/login', async (req, res) => {
  try {
    const { email, phone, password } = req.body;

    if (!password || (!email && !phone)) {
      return res.status(400).json({ success: false, message: 'Email/phone and password required' });
    }

    let user;
    if (email) {
      user = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    } else {
      user = await pool.query('SELECT * FROM users WHERE phone = $1', [phone]);
    }

    if (user.rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const userData = user.rows[0];
    const passwordMatch = await comparePassword(password, userData.password_hash);

    if (!passwordMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = generateToken(userData.id);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      userId: userData.id,
      user: {
        id: userData.id,
        full_name: userData.full_name,
        email: userData.email,
        city: userData.city
      }
    });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ success: false, message: 'Login failed' });
  }
});

// Get User Profile
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const user = await pool.query(
      'SELECT id, full_name, email, phone, age, city, locality, preferred_languages, gender, work_preference, profile_image_url FROM users WHERE id = $1',
      [req.userId]
    );

    if (user.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const wallet = await pool.query(
      'SELECT balance, total_earned, total_spent FROM skill_wallets WHERE user_id = $1',
      [req.userId]
    );

    res.json({
      success: true,
      user: user.rows[0],
      wallet: wallet.rows[0]
    });
  } catch (error) {
    console.error('Profile Error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch profile' });
  }
});

// Update User Profile
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { full_name, age, city, locality, gender, work_preference, preferred_languages } = req.body;

    await pool.query(
      `UPDATE users SET full_name = $1, age = $2, city = $3, locality = $4, gender = $5, work_preference = $6, preferred_languages = $7, updated_at = CURRENT_TIMESTAMP
       WHERE id = $8`,
      [full_name, age, city, locality, gender, work_preference, preferred_languages, req.userId]
    );

    res.json({
      success: true,
      message: 'Profile updated successfully'
    });
  } catch (error) {
    console.error('Update Error:', error);
    res.status(500).json({ success: false, message: 'Failed to update profile' });
  }
});

// Get User Skills (Skill DNA)
router.get('/my-skills', authMiddleware, async (req, res) => {
  try {
    const skills = await pool.query(
      `SELECT us.*, s.name, s.category, s.subcategory, s.icon 
       FROM user_skills us
       JOIN skills s ON us.skill_id = s.id
       WHERE us.user_id = $1`,
      [req.userId]
    );

    res.json({
      success: true,
      skills: skills.rows
    });
  } catch (error) {
    console.error('Skills Error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch skills' });
  }
});

// Add User Skill
router.post('/my-skills', authMiddleware, async (req, res) => {
  try {
    const { skill_id, skill_level, confidence_level, micro_skills, is_teaching, teaching_rate } = req.body;

    const userSkill = await pool.query(
      `INSERT INTO user_skills (user_id, skill_id, skill_level, confidence_level, micro_skills, is_teaching, teaching_rate)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [req.userId, skill_id, skill_level, confidence_level, micro_skills, is_teaching, teaching_rate]
    );

    res.status(201).json({
      success: true,
      skill: userSkill.rows[0]
    });
  } catch (error) {
    console.error('Add Skill Error:', error);
    res.status(500).json({ success: false, message: 'Failed to add skill' });
  }
});

// Get Wallet
router.get('/wallet', authMiddleware, async (req, res) => {
  try {
    const wallet = await pool.query(
      'SELECT * FROM skill_wallets WHERE user_id = $1',
      [req.userId]
    );

    if (wallet.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Wallet not found' });
    }

    res.json({
      success: true,
      wallet: wallet.rows[0]
    });
  } catch (error) {
    console.error('Wallet Error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch wallet' });
  }
});

module.exports = router;
