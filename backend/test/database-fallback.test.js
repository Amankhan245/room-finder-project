const test = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

test('persistent fallback keeps data across database restarts', () => {
  const fallbackDbPath = fs.mkdtempSync(path.join(os.tmpdir(), 'room-finder-mongo-'));
  const script = [
    "const mongoose = require('mongoose');",
    "const { connectDB, disconnectDB } = require('./config/db');",
    '(async () => {',
    '  await connectDB({ fallbackDbPath: process.env.FALLBACK_TEST_DB_PATH });',
    "  const collection = mongoose.connection.db.collection('fallback-persistence-check');",
    "  if (process.env.FALLBACK_TEST_OPERATION === 'write') await collection.insertOne({ _id: 'saved-record', value: 42 });",
    "  else console.log('fallback test value', (await collection.findOne({ _id: 'saved-record' }))?.value);",
    '  await disconnectDB();',
    '})().catch(async (error) => { console.error(error); await disconnectDB(); process.exitCode = 1; });'
  ].join('\n');
  const runDatabaseProcess = (operation) => execFileSync(process.execPath, ['-e', script], {
    cwd: path.join(__dirname, '..'),
    encoding: 'utf8',
    env: {
      ...process.env,
      MONGODB_URI: '',
      FALLBACK_TEST_DB_PATH: fallbackDbPath,
      FALLBACK_TEST_OPERATION: operation
    }
  });

  try {
    runDatabaseProcess('write');
    const readOutput = runDatabaseProcess('read').replace(/\u001b\[[0-9;]*m/g, '');
    assert.match(readOutput, /fallback test value 42/);
  } finally {
    fs.rmSync(fallbackDbPath, { recursive: true, force: true });
  }
});