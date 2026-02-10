const express = require('express');
const { pool } = require('./database');
const { authMiddleware } = require('./auth');
const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');

const router = express.Router();

// Send Message
router.post('/send', authMiddleware, async (req, res) => {
  try {
    const { receiver_id, post_id, message } = req.body;

    if (!receiver_id || !message) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    // Simple message hash (not true encryption, but placeholder)
    const messageHash = crypto.createHash('sha256').update(message).digest('hex');

    const chatMessage = await pool.query(
      `INSERT INTO chat_messages (id, sender_id, receiver_id, post_id, message, message_hash, is_encrypted)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, sender_id, receiver_id, created_at`,
      [uuidv4(), req.userId, receiver_id, post_id, message, messageHash, true]
    );

    res.status(201).json({
      success: true,
      message: chatMessage.rows[0]
    });
  } catch (error) {
    console.error('Send Message Error:', error);
    res.status(500).json({ success: false, message: 'Failed to send message' });
  }
});

// Get Chat Conversation
router.get('/conversation/:userId', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.params;

    const messages = await pool.query(
      `SELECT * FROM chat_messages
       WHERE (sender_id = $1 AND receiver_id = $2) OR (sender_id = $2 AND receiver_id = $1)
       ORDER BY created_at ASC`,
      [req.userId, userId]
    );

    // Mark messages as read
    await pool.query(
      'UPDATE chat_messages SET read = true WHERE receiver_id = $1 AND sender_id = $2',
      [req.userId, userId]
    );

    res.json({
      success: true,
      messages: messages.rows
    });
  } catch (error) {
    console.error('Get Conversation Error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch conversation' });
  }
});

// Get Chat Conversations List
router.get('/conversations/all', authMiddleware, async (req, res) => {
  try {
    const conversations = await pool.query(
      `SELECT DISTINCT 
        CASE WHEN sender_id = $1 THEN receiver_id ELSE sender_id END as other_user_id,
        (SELECT u.full_name FROM users u WHERE u.id = CASE WHEN sender_id = $1 THEN receiver_id ELSE sender_id END) as other_user_name,
        MAX(created_at) as last_message_time
       FROM chat_messages
       WHERE sender_id = $1 OR receiver_id = $1
       GROUP BY other_user_id
       ORDER BY last_message_time DESC`,
      [req.userId]
    );

    res.json({
      success: true,
      conversations: conversations.rows
    });
  } catch (error) {
    console.error('Get Conversations Error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch conversations' });
  }
});

// Get Unread Message Count
router.get('/unread/count', authMiddleware, async (req, res) => {
  try {
    const count = await pool.query(
      'SELECT COUNT(*) as unread FROM chat_messages WHERE receiver_id = $1 AND read = false',
      [req.userId]
    );

    res.json({
      success: true,
      unread: parseInt(count.rows[0].unread)
    });
  } catch (error) {
    console.error('Unread Count Error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch unread count' });
  }
});

// Mark Conversation as Read
router.post('/mark-read/:userId', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.params;

    await pool.query(
      'UPDATE chat_messages SET read = true WHERE receiver_id = $1 AND sender_id = $2',
      [req.userId, userId]
    );

    res.json({
      success: true,
      message: 'Marked as read'
    });
  } catch (error) {
    console.error('Mark Read Error:', error);
    res.status(500).json({ success: false, message: 'Failed to mark as read' });
  }
});

// Send Session Confirmation Intent
router.post('/session-intent', authMiddleware, async (req, res) => {
  try {
    const { receiver_id, post_id, session_mode } = req.body;

    const intent = `System: User wants to proceed with session in mode: ${session_mode}`;

    const message = await pool.query(
      `INSERT INTO chat_messages (id, sender_id, receiver_id, post_id, message, is_encrypted)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [uuidv4(), req.userId, receiver_id, post_id, intent, true]
    );

    res.json({
      success: true,
      message: message.rows[0]
    });
  } catch (error) {
    console.error('Session Intent Error:', error);
    res.status(500).json({ success: false, message: 'Failed to send session intent' });
  }
});

module.exports = router;
