const express = require('express');
const Report = require('../models/Report');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const reports = await Report.find().populate('listing reporter');
    res.json({ reports });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to fetch reports.' });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { listing, reason, description } = req.body;
    if (!listing || !reason) {
      return res.status(400).json({ message: 'Listing and reason are required.' });
    }

    const report = await Report.create({
      listing,
      reporter: req.user._id,
      reason,
      description: description || '',
      status: 'new'
    });

    res.status(201).json({ report });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to report listing.' });
  }
});

module.exports = router;
