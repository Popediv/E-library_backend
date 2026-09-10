const express = require('express');
const router = express.Router();
const {
  getAllBooks,
  getBookById,
  searchAllBooks,
  addBook,
  updateBook,
  deleteBook
} = require('../controllers/bookController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/', getAllBooks);
router.get('/search', searchAllBooks);
router.get('/:id', getBookById);
router.post('/', protect, adminOnly, addBook);
router.put('/:id', protect, adminOnly, updateBook);
router.delete('/:id', protect, adminOnly, deleteBook);

module.exports = router;