// Load environment variables
require('dotenv').config();

const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const socketIo = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/sportspro')
.then(() => console.log('✅ Connected to MongoDB'))
.catch(err => {
  console.error('❌ MongoDB connection error:', err);
  console.error('💡 Please check your MONGODB_URI in .env file');
  console.error('💡 Make sure MongoDB Atlas is accessible and credentials are correct');
});

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const healthRoutes = require('./routes/health');
const nutritionRoutes = require('./routes/nutrition');
const workoutRoutes = require('./routes/workouts');
const progressRoutes = require('./routes/progress');
const equipmentRoutes = require('./routes/equipment');
const cartRoutes = require('./routes/cart');
const maintenanceRoutes = require('./routes/maintenance');
const eventRoutes = require('./routes/events');
const communityRoutes = require('./routes/community');
const clubRoutes = require('./routes/clubs');
const groupRoutes = require('./routes/groups');
const achievementRoutes = require('./routes/achievements');
const searchRoutes = require('./routes/search');
const emailRoutes = require('./routes/email');
const adminRoutes = require('./routes/admin');
const chatbotRoutes = require('./routes/chatbot');
const sportRoutes = require('./routes/sports');
const lessonRoutes = require('./routes/lessons');
const coachRoutes = require('./routes/coach'); // <-- ADD THIS LINE

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/workouts', require('./routes/workouts'));
app.use('/api/nutrition', require('./routes/nutrition'));
app.use('/api/nutrition-new', require('./routes/nutrition-new'));
app.use('/api/progress', require('./routes/progress'));
app.use('/api/progress-new', require('./routes/progress-new'));
app.use('/api/health', require('./routes/health'));
app.use('/api/health-new', require('./routes/health-new'));
app.use('/api/community', require('./routes/community'));
app.use('/api/events', require('./routes/events'));
app.use('/api/clubs', require('./routes/clubs'));
app.use('/api/groups', require('./routes/groups'));
app.use('/api/achievements', require('./routes/achievements'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/search', require('./routes/search'));
app.use('/api/email', require('./routes/email'));
app.use('/api/equipment', require('./routes/equipment'));
app.use('/api/cart', require('./routes/cart'));
app.use('/api/maintenance', require('./routes/maintenance'));
app.use('/api/chatbot', require('./routes/chatbot'));
app.use('/api/sports', require('./routes/sports'));
app.use('/api/lessons', require('./routes/lessons'));
app.use('/api/coach', coachRoutes); // <-- ADD THIS LINE

// Health check endpoint
app.get('/api/health-check', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'SportsPro API is running',
    timestamp: new Date().toISOString()
  });
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('🔌 User connected:', socket.id);

  socket.on('join-user-room', (userId) => {
    socket.join(`user-${userId}`);
    console.log(`👤 User ${userId} joined their room`);
  });

  socket.on('disconnect', () => {
    console.log('🔌 User disconnected:', socket.id);
  });
});

// Make io available to routes
app.set('io', io);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('❌ Error:', err);
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Internal server error',
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    }
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

const PORT = process.env.PORT || 5001;

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📧 Email service: ${process.env.EMAIL_SERVICE || 'Gmail'}`);
  console.log(`🌐 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
});

module.exports = { app, io };