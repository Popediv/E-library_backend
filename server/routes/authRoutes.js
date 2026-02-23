const express = require('express');
const router = express.Router();
const { 
  register, 
  login, 
  logout, 
  updateProfile, 
  updatePassword 
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/register', register);
router.post('/login', login);
router.post('/logout', protect, logout);
router.put('/update-profile', protect, updateProfile);
router.put('/update-password', protect, updatePassword);

module.exports = router;