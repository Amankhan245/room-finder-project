require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { connectDB, disconnectDB } = require('./config/db');
const { seedDatabase } = require('./utils/seedData');

const app = express();
const PORT = process.env.PORT || 5000;
let httpServer;
let isShuttingDown = false;
const allowedOrigins = [
  'https://room-finder-project-xi.vercel.app',
  'https://room-finder-project-eenp-fo4krwmn1-amankhan83462-3295s-projects.vercel.app',
  'https://room-finder-project-iiup-jtd1szp7v-amankhan83462-3295s-projects.vercel.app',
  'https://room-finder-project-iiup.vercel.app',
  'http://localhost:3000',
  process.env.CLIENT_URL,
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
].filter(Boolean);
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'Room Finder API is running', health: '/api/health' });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Room Finder API is running' });
});

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/rooms', require('./routes/roomRoutes'));
app.use('/api/favorites', require('./routes/favoriteRoutes'));
app.use('/api/inquiries', require('./routes/inquiryRoutes'));
app.use('/api/chats', require('./routes/chatRoutes'));
app.use('/api/visits', require('./routes/visitRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/users', require('./routes/userRoutes'));

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong', error: err.message });
});

const startServer = async () => {
  await connectDB({
    fallbackDbPath: process.env.FALLBACK_DB_PATH || (process.env.MONGODB_URI
      ? undefined
      : require('path').join(__dirname, 'data', 'mongodb')),
  });
  await seedDatabase();
  httpServer = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

const shutdown = async () => {
  if (isShuttingDown) return;
  isShuttingDown = true;
  if (httpServer) await new Promise((resolve) => httpServer.close(resolve));
  await disconnectDB();
  process.exit(0);
};

if (require.main === module) {
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
  startServer();
}

module.exports = app;
