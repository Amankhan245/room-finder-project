const test = require('node:test');
const assert = require('node:assert/strict');
const { ensureUniqueUsername } = require('../utils/username');

test('parallel username backfills use the same persisted username', async () => {
  let storedUsername;
  const User = {
    exists: async () => false,
    findOneAndUpdate(_filter, update) {
      return {
        select: async () => {
          if (!storedUsername) storedUsername = update.$set.username;
          return { username: storedUsername };
        }
      };
    },
    findById() {
      return { select: async () => ({ username: storedUsername }) };
    }
  };
  const adminUser = () => ({ _id: 'admin-id', name: 'Room Admin' });

  const usernames = await Promise.all([
    ensureUniqueUsername(adminUser(), User),
    ensureUniqueUsername(adminUser(), User),
    ensureUniqueUsername(adminUser(), User),
    ensureUniqueUsername(adminUser(), User)
  ]);

  assert.ok(usernames.every((username) => username === storedUsername));
  assert.match(storedUsername, /^room_admin_[a-f0-9]{6}$/);
});