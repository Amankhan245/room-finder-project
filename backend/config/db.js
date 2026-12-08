
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let memoryServer;

async function connectDB(options = {}) {
  try {
    let uri = process.env.MONGODB_URI;

    if (!uri) {
      const fallbackDbPath = options.fallbackDbPath;
      if (!fallbackDbPath) {
        throw new Error('MONGODB_URI is missing from environment variables');
      }

      memoryServer = await MongoMemoryServer.create({
        instance: {
          dbName: 'room-finder',
          dbPath: fallbackDbPath,
          storageEngine: 'wiredTiger',
          launchTimeout: 30000,
        },
      });
      uri = memoryServer.getUri('room-finder');
    }

    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log(uri.includes('mongodb://127.0.0.1')
      ? 'Local MongoDB fallback connected successfully'
      : 'MongoDB Atlas connected successfully');
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    throw error;
  }
}

async function disconnectDB() {
  try {
    if (memoryServer && mongoose.connection.readyState !== 0) {
      try {
        await mongoose.connection.db.admin().command({ shutdown: 1, force: true });
      } catch (error) {
        // MongoDB closes the connection as part of a successful shutdown.
      }
    }
    await mongoose.disconnect();
    if (memoryServer) {
      await memoryServer.stop({ doCleanup: false, force: false });
      memoryServer = undefined;
    }
    console.log('MongoDB disconnected');
  } catch (error) {
    console.error('MongoDB disconnect error:', error.message);
  }
}

module.exports = { connectDB, disconnectDB };
