const express = require('express');
const VisitRequest = require('../models/VisitRequest');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const query = req.user.role === 'student' ? { student: req.user._id } : { owner: req.user._id };
    const visits = await VisitRequest.find(query).populate('room student owner');
    res.json({ visits });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to fetch visits.' });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { room, owner, preferredDate, preferredTime, message } = req.body;
    if (!room || !owner || !preferredDate || !preferredTime) {
      return res.status(400).json({ message: 'Room, owner, date and time are required.' });
    }

    const visit = await VisitRequest.create({
      room,
      student: req.user._id,
      owner,
      preferredDate,
      preferredTime,
      message,
      status: 'Pending'
    });

    res.status(201).json({ visit });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to request visit.' });
  }
});

router.patch('/:id', protect, async (req, res) => {
  try {
    const visit = await VisitRequest.findOne({ _id: req.params.id, owner: req.user._id });
    if (!visit) return res.status(404).json({ message: 'Visit request not found.' });
    visit.status = req.body.status || visit.status;
    await visit.save();
    res.json({ visit });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to update visit request.' });
  }
});

module.exports = router;
