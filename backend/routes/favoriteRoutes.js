const express = require('express');
const Favorite = require('../models/Favorite');
const Room = require('../models/Room');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const favorites = await Favorite.find({ user: req.user._id }).populate('room');
    res.json({ favorites });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to fetch favorites.' });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { roomId } = req.body;
    if (!roomId) return res.status(400).json({ message: 'Room ID is required.' });

    const room = await Room.findById(roomId);
    if (!room) return res.status(404).json({ message: 'Room not found.' });

    const favorite = await Favorite.findOneAndUpdate(
      { user: req.user._id, room: roomId },
      { user: req.user._id, room: roomId },
      { new: true, upsert: true }
    );

    res.status(201).json({ favorite });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Could not save favorite.' });
  }
});

router.delete('/:roomId', protect, async (req, res) => {
  try {
    await Favorite.deleteOne({ user: req.user._id, room: req.params.roomId });
    res.json({ message: 'Favorite removed.' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Could not remove favorite.' });
  }
});

module.exports = router;
