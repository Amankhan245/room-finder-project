const test = require('node:test');
const assert = require('node:assert/strict');
const { roomImages } = require('../utils/seedData');

test('seeded rooms each use a unique cover image', () => {
  assert.equal(roomImages.length, 20);
  assert.equal(new Set(roomImages).size, roomImages.length);
});
