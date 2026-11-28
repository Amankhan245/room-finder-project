const express = require('express');
const Inquiry = require('../models/Inquiry');
const Room = require('../models/Room');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const query = req.user.role === 'student'
      ? { student: req.user._id }
      : { owner: req.user._id };

    const inquiries = await Inquiry.find(query).populate('room student owner');
    res.json({ inquiries });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to fetch inquiries.' });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { roomId, ownerId, message } = req.body;
    if (!roomId || !ownerId || !message) {
      return res.status(400).json({ message: 'Room, owner and message are required.' });
    }

    const room = await Room.findById(roomId);
    if (!room) return res.status(404).json({ message: 'Room not found.' });

    const inquiry = await Inquiry.create({
      student: req.user._id,
      owner: ownerId,
      room: roomId,
      message,
      status: 'New'
    });

    room.enquiries += 1;
    await room.save();

    res.status(201).json({ inquiry });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to send inquiry.' });
  }
});

module.exports = router;
