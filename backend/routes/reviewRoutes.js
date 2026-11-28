const express = require('express');
const Review = require('../models/Review');
const Room = require('../models/Room');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const reviews = await Review.find({ status: 'approved' }).populate('user room owner');
    res.json({ reviews });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to fetch reviews.' });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { roomId, ownerId, rating, comment } = req.body;
    if (!roomId || !ownerId || !rating) {
      return res.status(400).json({ message: 'Room, owner and rating are required.' });
    }

    const review = await Review.create({
      user: req.user._id,
      room: roomId,
      owner: ownerId,
      rating,
      comment: comment || ''
    });

    const room = await Room.findById(roomId);
    if (room) {
      const allReviews = await Review.find({ room: roomId, status: 'approved' });
      const total = allReviews.reduce((sum, item) => sum + item.rating, 0) + Number(rating);
      room.reviewCount = allReviews.length + 1;
      room.rating = Number((total / room.reviewCount).toFixed(1));
      await room.save();
    }

    res.status(201).json({ review });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to submit review.' });
  }
});

module.exports = router;
