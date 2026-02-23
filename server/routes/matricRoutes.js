const express = require('express');
const router = express.Router();
const multer = require('multer');
const { getAllMatric, addMatric, uploadCSV, deleteMatric } = require('../controllers/matricController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const storage = multer.memoryStorage();
const upload = multer({ storage });

router.get('/', protect, adminOnly, getAllMatric);
router.post('/add', protect, adminOnly, addMatric);
router.post('/upload-csv', protect, adminOnly, upload.single('csvFile'), uploadCSV);
router.delete('/:id', protect, adminOnly, deleteMatric);

module.exports = router;