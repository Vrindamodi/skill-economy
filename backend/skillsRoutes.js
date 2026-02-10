const express = require('express');
const { pool } = require('./database');
const { authMiddleware } = require('./auth');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

// Get All Skills by Category
router.get('/all', async (req, res) => {
  try {
    const { category } = req.query;

    let query = 'SELECT * FROM skills WHERE 1=1';
    const params = [];

    if (category) {
      query += ' AND category = $1';
      params.push(category);
    }

    query += ' ORDER BY category, subcategory';
    const skills = await pool.query(query, params);

    res.json({
      success: true,
      skills: skills.rows
    });
  } catch (error) {
    console.error('Skills Error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch skills' });
  }
});

// Get Skills by Category
router.get('/category/:category', async (req, res) => {
  try {
    const { category } = req.params;

    const skills = await pool.query(
      'SELECT * FROM skills WHERE category = $1 ORDER BY subcategory',
      [category]
    );

    res.json({
      success: true,
      skills: skills.rows
    });
  } catch (error) {
    console.error('Category Skills Error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch category skills' });
  }
});

// Get Single Skill
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const skill = await pool.query(
      'SELECT * FROM skills WHERE id = $1',
      [id]
    );

    if (skill.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Skill not found' });
    }

    // Get providers for this skill
    const providers = await pool.query(
      `SELECT u.id, u.full_name, u.city, us.skill_level, us.confidence_level, us.teaching_rate, us.learner_success_rate
       FROM user_skills us
       JOIN users u ON us.user_id = u.id
       WHERE us.skill_id = $1 AND us.is_teaching = true
       ORDER BY us.learner_success_rate DESC
       LIMIT 5`,
      [id]
    );

    res.json({
      success: true,
      skill: skill.rows[0],
      providers: providers.rows
    });
  } catch (error) {
    console.error('Skill Error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch skill' });
  }
});

// Search Skills
router.get('/search/:query', async (req, res) => {
  try {
    const { query } = req.params;

    const skills = await pool.query(
      `SELECT * FROM skills 
       WHERE name ILIKE $1 OR description ILIKE $1 OR category ILIKE $1
       ORDER BY name`,
      [`%${query}%`]
    );

    res.json({
      success: true,
      skills: skills.rows
    });
  } catch (error) {
    console.error('Search Error:', error);
    res.status(500).json({ success: false, message: 'Failed to search skills' });
  }
});

// Get Popular Skills
router.get('/popular/trending', async (req, res) => {
  try {
    const skills = await pool.query(
      `SELECT s.*, COUNT(us.id) as teacher_count
       FROM skills s
       LEFT JOIN user_skills us ON s.id = us.skill_id AND us.is_teaching = true
       GROUP BY s.id
       ORDER BY teacher_count DESC
       LIMIT 10`
    );

    res.json({
      success: true,
      skills: skills.rows
    });
  } catch (error) {
    console.error('Popular Skills Error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch popular skills' });
  }
});

// Skill Categories
router.get('/categories/all', async (req, res) => {
  try {
    const categories = await pool.query(
      `SELECT DISTINCT category FROM skills ORDER BY category`
    );

    res.json({
      success: true,
      categories: categories.rows.map(row => row.category)
    });
  } catch (error) {
    console.error('Categories Error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch categories' });
  }
});

module.exports = router;
