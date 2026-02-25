const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const socketIO = require('socket.io');

// Load environment variables
dotenv.config();

// Import database
const { pool, initDatabase } = require('./database');

// Import routes
const userRoutes = require('./userRoutes');
const skillsRoutes = require('./skillsRoutes');
const postsRoutes = require('./postsRoutes');
const chatRoutes = require('./chatRoutes');
const sessionRoutes = require('./sessionRoutes');
const capsuleRoutes = require('./capsuleRoutes');
const { router: notificationRoutes } = require('./notificationRoutes');
const aiRoutes = require('./airoutes')

// Initialize Express
const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({ success: true, message: 'Server is running' });
});

// Routes
app.use('/api/users', userRoutes);
app.use('/api/skills', skillsRoutes);
app.use('/api/posts', postsRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/capsules', capsuleRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/ai/', aiRoutes)

// Socket.IO Events
const userSocketMap = new Map(); // Map userId to socket.id

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Register user
  socket.on('user-online', (data) => {
    userSocketMap.set(data.userId, socket.id);
    io.emit('user-status', { userId: data.userId, status: 'online' });
  });

  // Join chat room
  socket.on('join-chat', (data) => {
    const roomId = [data.userId, data.otherUserId].sort().join('-');
    socket.join(roomId);
    console.log(`User ${data.userId} joined chat with ${data.otherUserId}`);
  });

  // Send message
  socket.on('send-message', (data) => {
    const roomId = [data.senderId, data.receiverId].sort().join('-');
    io.to(roomId).emit('receive-message', {
      id: data.id,
      senderId: data.senderId,
      message: data.message,
      timestamp: new Date()
    });
  });

  // Typing indicator
  socket.on('typing', (data) => {
    const roomId = [data.userId, data.otherUserId].sort().join('-');
    socket.to(roomId).emit('user-typing', {
      userId: data.userId
    });
  });

  // Stop typing
  socket.on('stop-typing', (data) => {
    const roomId = [data.userId, data.otherUserId].sort().join('-');
    socket.to(roomId).emit('user-stopped-typing', {
      userId: data.userId
    });
  });

  // Session events
  socket.on('session-started', (data) => {
    io.emit('session-notification', {
      sessionId: data.sessionId,
      type: 'started',
      message: `Session ${data.skillName} started`
    });
  });

  socket.on('session-ended', (data) => {
    io.emit('session-notification', {
      sessionId: data.sessionId,
      type: 'ended',
      message: 'Session completed'
    });
  });

  // Send notification
  socket.on('send-notification', (data) => {
    const targetSocketId = userSocketMap.get(data.targetUserId);
    if (targetSocketId) {
      io.to(targetSocketId).emit('receive-notification', {
        type: data.type,
        title: data.title,
        message: data.message,
        timestamp: new Date()
      });
    }
  });

  // Disconnect
  socket.on('disconnect', () => {
    // Find and remove user
    for (const [userId, socketId] of userSocketMap.entries()) {
      if (socketId === socket.id) {
        userSocketMap.delete(userId);
        io.emit('user-status', { userId, status: 'offline' });
        break;
      }
    }
    console.log('User disconnected:', socket.id);
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Initialize database and start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Test database connection
    const result = await pool.query('SELECT NOW()');
    console.log('✅ Database connected:', result.rows[0]);

    // Initialize database schema
    await initDatabase();

    server.listen(PORT, () => {
      console.log(`
╔════════════════════════════════════════════════════════════════════╗
║   SKILL ECONOMY PLATFORM - BACKEND SERVER (DAY 2 ENHANCED)        ║
╚════════════════════════════════════════════════════════════════════╝
🚀 Server running on port ${PORT}
📱 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:3000'}
🗄️  Database: Connected ✓
🔌 WebSocket: Enabled ✓
📊 Routes: 30+ endpoints
🤖 AI: OpenAI integrated
🔐 Auth: JWT + bcrypt
      `);
    });
  } catch (error) {
    console.error('❌ Server startup error:', error);
    process.exit(1);
  }
};

startServer();

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    pool.end();
    process.exit(0);
  });
});

module.exports = server;
