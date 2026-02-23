const express = require('express');
const router = express.Router();
const { uploadCover, uploadBook, cloudinary } = require('../config/cloudinary');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Upload cover image
router.post('/cover', protect, adminOnly, uploadCover.single('coverImage'), (req, res) => {
  try {
    console.log('Cover file received:', req.file);
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    res.json({ url: req.file.path });
  } catch (err) {
    console.error('Cover upload error:', err.message);
    res.status(500).json({ message: 'Upload failed', error: err.message });
  }
});

// Upload PDF directly to Cloudinary as raw
router.post('/book', protect, adminOnly, uploadBook.single('bookFile'), async (req, res) => {
  try {
    console.log('Route hit');
    console.log('File:', req.file);

    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'elibrary/books',
          resource_type: 'raw',
          format: 'pdf',
          access_mode: 'public',
          type: 'upload'
        },
        (error, result) => {
          if (error) {
            console.error('Cloudinary error:', error.message);
            reject(error);
          } else {
            console.log('Cloudinary result URL:', result.secure_url);
            resolve(result);
          }
        }
      );
      uploadStream.end(req.file.buffer);
    });

    res.json({ url: result.secure_url });
  } catch (err) {
    console.error('Full error:', err.message);
    console.error('Stack:', err.stack);
    res.status(500).json({ message: 'Upload failed', error: err.message });
  }
});

module.exports = router;