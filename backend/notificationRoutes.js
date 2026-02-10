const express = require('express');
const { pool } = require('./database');
const { authMiddleware } = require('./auth');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

// Notifications Table (needs to be added to database.js schema if not present)
// For now, storing notifications in memory (in production, use separate table)
const notifications = new Map();

// Send Notification
const sendNotification = async (userId, type, title, message, relatedId = null) => {
  try {
    const notification = {
      id: uuidv4(),
      userId,
      type, // 'message', 'match', 'booking', 'payment', 'capsule'
      title,
      message,
      relatedId,
      read: false,
      createdAt: new Date()
    };

    if (!notifications.has(userId)) {
      notifications.set(userId, []);
    }
    notifications.get(userId).push(notification);

    return notification;
  } catch (error) {
    console.error('Send Notification Error:', error);
  }
};

// Get Notifications
router.get('/', authMiddleware, async (req, res) => {
  try {
    const userNotifications = notifications.get(req.userId) || [];
    const unread = userNotifications.filter(n => !n.read).length;

    res.json({
      success: true,
      notifications: userNotifications.sort((a, b) => b.createdAt - a.createdAt),
      unread
    });
  } catch (error) {
    console.error('Get Notifications Error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch notifications' });
  }
});

// Mark as Read
router.post('/:id/read', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const userNotifications = notifications.get(req.userId) || [];
    const notification = userNotifications.find(n => n.id === id);

    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    notification.read = true;

    res.json({
      success: true,
      notification
    });
  } catch (error) {
    console.error('Mark Read Error:', error);
    res.status(500).json({ success: false, message: 'Failed to mark notification' });
  }
});

// Mark All as Read
router.post('/mark-all/read', authMiddleware, async (req, res) => {
  try {
    const userNotifications = notifications.get(req.userId) || [];
    userNotifications.forEach(n => n.read = true);

    res.json({
      success: true,
      message: 'All marked as read'
    });
  } catch (error) {
    console.error('Mark All Read Error:', error);
    res.status(500).json({ success: false, message: 'Failed to mark all notifications' });
  }
});

// Delete Notification
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const userNotifications = notifications.get(req.userId) || [];
    const index = userNotifications.findIndex(n => n.id === id);

    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    userNotifications.splice(index, 1);

    res.json({
      success: true,
      message: 'Notification deleted'
    });
  } catch (error) {
    console.error('Delete Notification Error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete notification' });
  }
});

module.exports = {
  router,
  sendNotification
};
