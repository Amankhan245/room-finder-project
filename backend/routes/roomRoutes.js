const express = require('express');
const Room = require('../models/Room');
const Favorite = require('../models/Favorite');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { location, minRent, maxRent, roomType, furnishing, availability, rating, verified, search, sort } = req.query;
    const filters = { status: 'approved' };

    if (location) filters.location = new RegExp(location, 'i');
    if (roomType) filters.roomType = roomType;
    if (furnishing) filters.furnishing = furnishing;
    if (availability) filters.availability = availability;
    if (verified === 'true') filters['ownerDetails.isVerified'] = true;
    if (minRent || maxRent) {
      filters.rent = {};
      if (minRent) filters.rent.$gte = Number(minRent);
      if (maxRent) filters.rent.$lte = Number(maxRent);
    }
    if (search) {
      filters.$or = [
        { title: new RegExp(search, 'i') },
        { location: new RegExp(search, 'i') },
        { address: new RegExp(search, 'i') }
      ];
    }

    let query = Room.find(filters).populate('owner', 'name email phone verificationStatus isVerifiedOwner');

    switch (sort) {
      case 'lowest':
        query = query.sort({ rent: 1 });
        break;
      case 'highest':
        query = query.sort({ rent: -1 });
        break;
      case 'newest':
        query = query.sort({ createdAt: -1 });
        break;
      case 'views':
        query = query.sort({ views: -1 });
        break;
      case 'rating':
        query = query.sort({ rating: -1 });
        break;
      default:
        query = query.sort({ createdAt: -1 });
    }

    if (rating) {
      query = query.where('rating').gte(Number(rating));
    }

    const rooms = await query.exec();
    res.json({ rooms });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to fetch rooms.' });
  }
});

router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    const rooms = await Room.find({
      status: 'approved',
      $or: [
        { title: new RegExp(q || '', 'i') },
        { location: new RegExp(q || '', 'i') },
        { address: new RegExp(q || '', 'i') }
      ]
    }).limit(15);
    res.json({ rooms });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Search failed.' });
  }
});

router.get('/mine', protect, authorize('owner'), async (req, res) => {
  try {
    const rooms = await Room.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.json({ rooms });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to fetch your rooms.' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const room = await Room.findById(req.params.id).populate('owner', 'name email phone verificationStatus isVerifiedOwner');
    if (!room) return res.status(404).json({ message: 'Room not found.' });
    room.views += 1;
    await room.save();
    res.json({ room });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to load room.' });
  }
});

router.post('/', protect, authorize('owner'), async (req, res) => {
  try {
    const room = await Room.create({
      ...req.body,
      owner: req.user._id,
      status: 'pending',
      ownerDetails: {
        name: req.user.name,
        phone: req.user.phone,
        email: req.user.email,
        verificationStatus: req.user.verificationStatus,
        isVerified: req.user.isVerifiedOwner || false
      }
    });
    res.status(201).json({ room });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Room creation failed.' });
  }
});

router.post('/submit', async (req, res) => {
  try {
    const { contactName, contactPhone, contactEmail, ...roomData } = req.body;
    if (!contactName?.trim() || !contactPhone?.trim()) {
      return res.status(400).json({ message: 'Your name and phone number are required.' });
    }
    const room = await Room.create({
      ...roomData,
      owner: null,
      status: 'pending',
      ownerDetails: {
        name: contactName.trim(),
        phone: contactPhone.trim(),
        email: contactEmail?.trim() || '',
        verificationStatus: 'pending',
        isVerified: false
      }
    });
    res.status(201).json({ room, message: 'Room submitted for approval.' });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Room submission failed.' });
  }
});

const updateRoomById = async (req, res) => {
  try {
    if (!['owner', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden: insufficient permissions.' });
    }

    const room = req.user.role === 'admin'
      ? await Room.findById(req.params.id)
      : await Room.findOne({ _id: req.params.id, owner: req.user._id });

    if (!room) return res.status(404).json({ message: 'Room not found.' });
    Object.assign(room, req.body);
    await room.save();
    res.json({ room });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Update failed.' });
  }
};

router.put('/:id', protect, updateRoomById);
router.patch('/:id', protect, updateRoomById);

router.delete('/:id', protect, authorize('owner', 'admin'), async (req, res) => {
  try {
    const room = req.user.role === 'admin'
      ? await Room.findById(req.params.id)
      : await Room.findOne({ _id: req.params.id, owner: req.user._id });

    if (!room) return res.status(404).json({ message: 'Room not found.' });
    await room.deleteOne();
    res.json({ message: 'Room deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Delete failed.' });
  }
});

module.exports = router;
