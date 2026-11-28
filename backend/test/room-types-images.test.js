const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const Room = require('../models/Room');

test('room schema accepts newer room types with image URLs', () => {
  const room = new Room({
    title: 'Shared family flat near campus',
    description: 'A roomy apartment with good natural light and secure access.',
    rent: 7200,
    deposit: 18000,
    location: 'Harmu',
    address: 'Harmu Road, Ranchi',
    latitude: 23.35,
    longitude: 85.31,
    roomType: 'Shared Room',
    furnishing: 'Fully Furnished',
    availability: 'Available',
    roomSize: '500 sq ft',
    floor: '3rd floor',
    amenities: ['WiFi', 'Parking', 'Power Backup'],
    images: [
      'https://example.com/room1.jpg',
      'https://example.com/room2.jpg'
    ],
    owner: new mongoose.Types.ObjectId(),
    status: 'approved'
  });

  const validationError = room.validateSync();
  assert.equal(validationError, undefined);
  assert.deepEqual(room.images.length, 2);
  assert.equal(room.roomType, 'Shared Room');
});
