const Book = require('../models/Book');

// @route GET /api/books — get all books (public)
exports.getAllBooks = async (req, res) => {
  try {
    const { genre, search } = req.query;
    let filter = {};

    if (genre) filter.genre = genre;
    if (search) filter.title = { $regex: search, $options: 'i' };

    const books = await Book.find(filter).sort({ createdAt: -1 });
    res.json(books);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// @route GET /api/books/:id — get single book (public)
exports.getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.json(book);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// @route POST /api/books — add a book (admin only)
exports.addBook = async (req, res) => {
  try {
    const { title, author, description, genre, price, coverImage, fileUrl, isFree } = req.body;

    const book = await Book.create({
      title, author, description, genre,
      price, coverImage, fileUrl, isFree,
      addedBy: req.user._id
    });

    res.status(201).json({ message: 'Book added successfully', book });
  } catch (err) {
    console.error('Add book error:', err.message);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// @route PUT /api/books/:id — update a book (admin only)
exports.updateBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.json({ message: 'Book updated successfully', book });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// @route DELETE /api/books/:id — delete a book (admin only)
exports.deleteBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.json({ message: 'Book deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};