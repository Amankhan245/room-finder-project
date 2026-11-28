const express = require('express');
const User = require('../models/User');
const Room = require('../models/Room');
const Report = require('../models/Report');
const Review = require('../models/Review');
const ActivityLog = require('../models/ActivityLog');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/dashboard', async (req, res) => {
  try {
    const [users, totalListings, activeListings, pendingListings, pendingReports] = await Promise.all([
      User.find().select('name email phone role verificationStatus createdAt').sort({ createdAt: -1 }).lean(),
      Room.countDocuments(),
      Room.countDocuments({ status: 'approved' }),
      Room.countDocuments({ status: 'pending' }),
      Report.countDocuments({ status: 'new' })
    ]);
    const totalUsers = users.length;
    const verifiedOwners = users.filter((user) => user.role === 'owner' && user.verificationStatus === 'verified');
    const verifiedOwnerDetails = verifiedOwners.map(({ name, email, phone, verificationStatus, createdAt }) => ({
      name, email, phone, verificationStatus, createdAt
    }));

    res.json({
      stats: {
        totalUsers,
        totalListings,
        activeListings,
        pendingListings,
        verifiedOwners: verifiedOwners.length,
        userNames: users.map((user) => user.name),
        verifiedOwnerDetails,
        pendingReports
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to load admin dashboard.' });
  }
});

router.get('/users', async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to fetch users.' });
  }
});

router.get('/listings', async (req, res) => {
  try {
    const listings = await Room.find().populate('owner', 'name email');
    res.json({ listings });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to fetch listings.' });
  }
});

router.patch('/listings/:id', async (req, res) => {
  try {
    const allowedStatuses = ['approved', 'rejected'];
    if (!allowedStatuses.includes(req.body.status)) {
      return res.status(400).json({ message: 'Status must be approved or rejected.' });
    }

    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ message: 'Listing not found.' });
    const previousStatus = room.status;
    room.status = req.body.status;
    await room.save();

    await ActivityLog.create({
      admin: req.user._id,
      action: `Listing ${room.status}`,
      target: room.title,
      details: `Updated listing status from ${previousStatus} to ${room.status}`
    });

    res.json({ room });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to update listing.' });
  }
});

router.get('/reports', async (req, res) => {
  try {
    const reports = await Report.find().populate('listing reporter');
    res.json({ reports });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to fetch reports.' });
  }
});

router.get('/reviews', async (req, res) => {
  try {
    const reviews = await Review.find().populate('user room owner');
    res.json({ reviews });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to fetch reviews.' });
  }
});

router.get('/activity', async (req, res) => {
  try {
    const logs = await ActivityLog.find().populate('admin', 'name email').sort({ createdAt: -1 });
    res.json({ logs });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to fetch activity logs.' });
  }
});

module.exports = router;
