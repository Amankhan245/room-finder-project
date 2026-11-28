const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const fs = require('fs');
const path = require('path');

let memoryServer;
const defaultFallbackDbPath = path.join(__dirname, '..', 'data', 'mongodb');

async function connectDB({ fallbackDbPath = defaultFallbackDbPath } = {}) {
  try {
    const uri = process.env.MONGODB_URI;

    if (uri) {
      try {
        await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
        console.log('MongoDB connected');
        return;
      } catch (error) {
        console.warn(`MongoDB connection failed: ${error.message}. Using persistent local fallback.`);
      }
    }

    fs.mkdirSync(fallbackDbPath, { recursive: true });
    memoryServer = await MongoMemoryServer.create({
      instance: { dbPath: fallbackDbPath, storageEngine: 'wiredTiger' }
    });
    const mongoUri = memoryServer.getUri('roomfinder');
    await mongoose.connect(mongoUri);
    console.log(`Persistent local MongoDB fallback connected at ${fallbackDbPath}`);
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  }
}

async function disconnectDB() {
  if (memoryServer && mongoose.connection.readyState === 1) {
    try {
      await mongoose.connection.db.admin().command({ shutdown: 1, force: true, timeoutSecs: 1 });
    } catch {
      // MongoDB closes its client connection as part of the shutdown command.
    }
  }

  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = undefined;
  }
}

module.exports = { connectDB, disconnectDB };
