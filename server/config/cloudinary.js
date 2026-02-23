const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

console.log('Cloudinary config check:', {
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET ? 'loaded' : 'undefined'
});

// Storage for cover images
const coverImageStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'elibrary/covers',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 400, height: 600, crop: 'fill' }]
  }
});

// Memory storage for PDF
const memoryStorage = multer.memoryStorage();

exports.uploadCover = multer({ 
  storage: coverImageStorage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});
exports.uploadBook = multer({ 
  storage: memoryStorage,
  limits: { fileSize: 50 * 1024 * 1024 } // 10MB limit
});
exports.cloudinary = cloudinary;