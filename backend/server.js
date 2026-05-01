require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const cron = require('node-cron');
const connectDB = require('./src/config/db');
const errorHandler = require('./src/middleware/error.middleware');
const { resetWeeklyFreeze } = require('./src/utils/streak.utils');
const { getCurrentWeekId } = require('./src/utils/leaderboard.utils');
const LeaderboardHistory = require('./src/models/LeaderboardHistory.model');
const StudyLog = require('./src/models/StudyLog.model');
const Streak = require('./src/models/Streak.model');
const User = require('./src/models/User.model');
const { getWeekBounds, calcLeaderboardScore } = require('./src/utils/leaderboard.utils');
const jwt = require('jsonwebtoken');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

app.set('io', io);

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/v1/auth', require('./src/routes/auth.routes'));
app.use('/api/v1/logs', require('./src/routes/log.routes'));
app.use('/api/v1/streak', require('./src/routes/streak.routes'));
app.use('/api/v1/timetable', require('./src/routes/timetable.routes'));
app.use('/api/v1/chat', require('./src/routes/chat.routes'));
app.use('/api/v1/dashboard', require('./src/routes/dashboard.routes'));
app.use('/api/v1/goals', require('./src/routes/goal.routes'));           // ✅ New
app.use('/api/v1/learnings', require('./src/routes/learning.routes'));   // ✅ New
app.use('/api/v1/settings', require('./src/routes/settings.routes'));   // ✅ New

app.get('/', (req, res) => res.json({ message: '🚀 StudySync API running' }));
app.use(errorHandler);

// ─── Socket.IO ────────────────────────────────────────────────────────────────
const onlineUsers = new Map();

io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) return next(new Error('Auth error'));
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.userId = decoded.userId;
    next();
  } catch {
    next(new Error('Auth error'));
  }
});

io.on('connection', (socket) => {
  console.log(`🟢 Socket connected: ${socket.userId}`);
  onlineUsers.set(socket.userId.toString(), socket.id);

  socket.on('join_room', (roomId) => socket.join(roomId));

  socket.on('send_message', (data) => {
    const receiverSocketId = onlineUsers.get(data.receiverId.toString());
    if (receiverSocketId) io.to(receiverSocketId).emit('receive_message', data.message);
  });

  socket.on('typing', (data) => {
    const receiverSocketId = onlineUsers.get(data.receiverId.toString());
    if (receiverSocketId) io.to(receiverSocketId).emit('friend_typing', { isTyping: data.isTyping });
  });

  socket.on('log_added', (data) => {
    const receiverSocketId = onlineUsers.get(data.friendId.toString());
    if (receiverSocketId) io.to(receiverSocketId).emit('friend_log_added', data.log);
  });

  // ✅ Real-time goal sync — friend ko bhi dikhega
  socket.on('goal_updated', (data) => {
    const receiverSocketId = onlineUsers.get(data.friendId.toString());
    if (receiverSocketId) io.to(receiverSocketId).emit('friend_goal_updated');
  });

  socket.on('disconnect', () => {
    onlineUsers.delete(socket.userId.toString());
    console.log(`🔴 Socket disconnected: ${socket.userId}`);
  });
});

// ─── Cron Jobs ────────────────────────────────────────────────────────────────
cron.schedule('0 0 * * 1', async () => {
  console.log('⏰ Monday cron: resetting freezes + saving leaderboard');
  await resetWeeklyFreeze();

  try {
    const users = await User.find();
    if (users.length === 2) {
      const [u1, u2] = users;
      const { start, end } = getWeekBounds(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000));
      const [logs1, logs2, s1, s2] = await Promise.all([
        StudyLog.find({ userId: u1._id, date: { $gte: start, $lte: end } }),
        StudyLog.find({ userId: u2._id, date: { $gte: start, $lte: end } }),
        Streak.findOne({ userId: u1._id }),
        Streak.findOne({ userId: u2._id }),
      ]);
      const h1 = logs1.reduce((s, l) => s + l.hours, 0);
      const h2 = logs2.reduce((s, l) => s + l.hours, 0);
      const t1 = new Set(logs1.map(l => l.topic)).size;
      const t2 = new Set(logs2.map(l => l.topic)).size;
      const score1 = calcLeaderboardScore(h1, t1, s1?.currentStreak || 0);
      const score2 = calcLeaderboardScore(h2, t2, s2?.currentStreak || 0);

      const lastWeekId = (() => {
        const d = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        const { getISOWeek, getYear } = require('date-fns');
        return `${getYear(d)}-W${String(getISOWeek(d)).padStart(2, '0')}`;
      })();

      await LeaderboardHistory.findOneAndUpdate(
        { weekId: lastWeekId },
        {
          user1Id: u1._id, user2Id: u2._id,
          user1Score: score1, user2Score: score2,
          winnerId: score1 > score2 ? u1._id : score2 > score1 ? u2._id : null,
        },
        { upsert: true }
      );
    }
  } catch (e) {
    console.error('Leaderboard history save failed:', e.message);
  }
});

connectDB().then(() => {
  const PORT = process.env.PORT || 5000;
  server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
});
