const express = require('express');
const getMe = require('../controllers/authController').getMe;
const router = express.Router();
const { 
  register, 
  login, 
  logout, 
  updateProfile, 
  updatePassword,
  suspendUser,
  unsuspendUser,
  getAllUsers
} = require('../controllers/authController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.post('/register', register);
router.post('/login', login);
router.post('/logout', protect, logout);
router.put('/update-profile', protect, updateProfile);
router.put('/update-password', protect, updatePassword);
router.put('/suspend/:id', protect, adminOnly, suspendUser);
router.put('/unsuspend/:id', protect, adminOnly, unsuspendUser);
router.get('/users', protect, adminOnly, getAllUsers);
router.get('/me', protect, getMe);

module.exports = router;