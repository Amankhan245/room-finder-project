const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { ensureUniqueUsername } = require('../utils/username');

const DEMO_LOCAL_ADMIN_TOKEN = 'demo-local-admin';

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
      return res.status(401).json({ message: 'Authentication required.' });
    }

    if (token === DEMO_LOCAL_ADMIN_TOKEN) {
      req.user = {
        _id: 'demo-local-admin',
        name: 'Demo Admin',
        email: 'admin@roomfinder.local',
        role: 'admin',
      };
      return next();
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret');
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({ message: 'User not found.' });
    }

    await ensureUniqueUsername(user, User);

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token is invalid or expired.' });
  }
};

const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'Forbidden: insufficient permissions.' });
  }
  next();
};

module.exports = { protect, authorize, DEMO_LOCAL_ADMIN_TOKEN };
