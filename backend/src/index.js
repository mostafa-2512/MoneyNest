const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const { Server } = require('socket.io');

dotenv.config();

const authRoutes = require('./routes/auth');
const expenseRoutes = require('./routes/expenses');
const categoryRoutes = require('./routes/categories');
const budgetRoutes = require('./routes/budgets');
const insightRoutes = require('./routes/insights');
const reportRoutes = require('./routes/reports');

const app = express();
const server = http.createServer(app);

// CORS for deployment
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

const io = new Server(server, {
  cors: {
    origin: frontendUrl,
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

const PORT = process.env.PORT || 5000;

app.use(cors({ origin: frontendUrl }));
app.use(express.json());

// Make Socket.io accessible from routes
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Realtime connection handler
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  // Clients join a specific room for their user ID to receive targeted updates
  socket.on('join_user_room', (userId) => {
    socket.join(`user_${userId}`);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Static Files
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/budgets', budgetRoutes);
app.use('/api/insights', insightRoutes);
app.use('/api/reports', reportRoutes);

app.get('/', (req, res) => {
  res.send('Personal Finance API is running');
});

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
