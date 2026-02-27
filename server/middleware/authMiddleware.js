const jwt = require('jsonwebtoken');
const User = require('../models/User');
const MatricNumber = require('../models/MatricNumber');

exports.protect = async (req, res, next) => {
  let token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Not authorized, no token' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) return res.status(401).json({ message: 'User no longer exists' });

    // Check if suspended
    if (user.isSuspended) return res.status(403).json({ message: 'Your account has been suspended. Contact the library admin.' });

    // Check if matric number still exists (for non-admin users)
    if (user.role !== 'admin') {
      const validMatric = await MatricNumber.findOne({ 
        matricNumber: user.matricNumber,
        isUsed: true 
      });
      if (!validMatric) return res.status(403).json({ message: 'Your access has been revoked. Contact the library admin.' });
    }

    req.user = user;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token invalid or expired' });
  }
};

exports.adminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin') return res.status(403).json({ message: 'Admin access only' });
  next();
};