const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { createUniqueUsername, ensureUniqueUsername } = require('../utils/username');

const router = express.Router();

const createToken = (user) => jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '7d' });

router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password, confirmPassword, role } = req.body;

    if (!name || !email || !phone || !password || !confirmPassword) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists.' });
    }

    const allowedRole = role === 'owner' ? 'owner' : 'student';
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      username: await createUniqueUsername(name, User),
      email: email.toLowerCase(),
      phone,
      password: hashedPassword,
      role: allowedRole,
      verificationStatus: allowedRole === 'owner' ? 'pending' : 'pending'
    });

    const token = createToken(user);
    res.status(201).json({ token, user: { ...user.toObject(), password: undefined } });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Registration failed.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    let user = await User.findOne({ email: normalizedEmail });

    if (process.env.ALLOW_ANY_LOGIN === 'true') {
      if (!user) {
        user = await User.create({
          name: normalizedEmail.split('@')[0] || 'Room Finder User',
          username: await createUniqueUsername(normalizedEmail.split('@')[0] || 'Room Finder User', User),
          email: normalizedEmail,
          phone: '0000000000',
          password: await bcrypt.hash(password, 10),
          role: 'student'
        });
      }
    } else {
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials.' });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid credentials.' });
      }
    }

    if (user.accountStatus === 'suspended') {
      return res.status(403).json({ message: 'Your account has been suspended.' });
    }

    await ensureUniqueUsername(user, User);
    user.lastLogin = new Date();
    await user.save();

    const token = createToken(user);
    res.json({ token, user: { ...user.toObject(), password: undefined } });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Login failed.' });
  }
});

router.get('/me', protect, async (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
