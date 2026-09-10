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

// Helper function to search Google Books API
async function fetchGoogleBooks(query, limit = 10, page = 1) {
  const apiKey = process.env.GOOGLE_BOOKS_API_KEY ? `&key=${process.env.GOOGLE_BOOKS_API_KEY}` : '';
  const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=${limit}&startIndex=${(page - 1) * limit}${apiKey}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Google Books API returned status ${response.status}`);
  }

  const data = await response.json();
  if (data.error) {
    throw new Error(data.error.message || 'Google Books API Error');
  }

  if (!data.items || !Array.isArray(data.items)) {
    return [];
  }

  return data.items.map(item => {
    const info = item.volumeInfo || {};
    return {
      id: item.id,
      source: 'Google Books',
      title: info.title || 'Unknown Title',
      author: info.authors ? info.authors.join(', ') : 'Unknown Author',
      description: info.description || 'No description available for this book.',
      genre: info.categories ? info.categories.join(', ') : 'General',
      coverImage: info.imageLinks?.thumbnail
        ? info.imageLinks.thumbnail.replace('http:', 'https:')
        : (info.imageLinks?.smallThumbnail ? info.imageLinks.smallThumbnail.replace('http:', 'https:') : null),
      previewUrl: info.previewLink || info.infoLink || null,
      publisher: info.publisher || null,
      publishedDate: info.publishedDate || null,
      pageCount: info.pageCount || null,
      isbn: info.industryIdentifiers?.[0]?.identifier || null,
      isPortalBook: false
    };
  });
}

// Helper function to search Open Library API (fallback)
async function fetchOpenLibraryBooks(query, limit = 10) {
  const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=${limit}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Open Library API returned status ${response.status}`);
  }

  const data = await response.json();
  if (!data.docs || !Array.isArray(data.docs)) {
    return [];
  }

  return data.docs.map(doc => {
    const coverId = doc.cover_i;
    const coverImage = coverId
      ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`
      : null;

    const author = doc.author_name ? doc.author_name.join(', ') : 'Unknown Author';
    const firstPublishYear = doc.first_publish_year ? String(doc.first_publish_year) : null;
    const key = doc.key ? `https://openlibrary.org${doc.key}` : null;

    return {
      id: doc.key || doc.cover_edition_key || Math.random().toString(),
      source: 'Open Library',
      title: doc.title || 'Unknown Title',
      author: author,
      description: doc.first_sentence ? (Array.isArray(doc.first_sentence) ? doc.first_sentence[0] : doc.first_sentence) : 'No description available for this book.',
      genre: doc.subject ? (Array.isArray(doc.subject) ? doc.subject.slice(0, 3).join(', ') : doc.subject) : 'General',
      coverImage: coverImage,
      previewUrl: key,
      publisher: doc.publisher ? (Array.isArray(doc.publisher) ? doc.publisher[0] : doc.publisher) : null,
      publishedDate: firstPublishYear,
      pageCount: doc.number_of_pages_median || null,
      isbn: doc.isbn ? doc.isbn[0] : null,
      isPortalBook: false
    };
  });
}

// @route GET /api/books/search — unified local & external search (public)
exports.searchAllBooks = async (req, res) => {
  try {
    const { query, page = 1, limit = 10 } = req.query;

    if (!query || !query.trim()) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const trimmedQuery = query.trim();

    // 1. Search local portal database (MongoDB)
    const localBooks = await Book.find({
      $or: [
        { title: { $regex: trimmedQuery, $options: 'i' } },
        { author: { $regex: trimmedQuery, $options: 'i' } },
        { genre: { $regex: trimmedQuery, $options: 'i' } },
        { description: { $regex: trimmedQuery, $options: 'i' } }
      ]
    }).sort({ createdAt: -1 }).lean();

    const formattedLocalBooks = localBooks.map(book => ({
      ...book,
      source: 'School Portal',
      isPortalBook: true
    }));

    // 2. Search external APIs with Google Books -> Open Library fallback
    let externalBooks = [];
    let externalSourceUsed = 'None';

    try {
      externalBooks = await fetchGoogleBooks(trimmedQuery, Number(limit), Number(page));
      externalSourceUsed = 'Google Books';
    } catch (googleErr) {
      console.warn(`[Search Warning] Google Books API failed (${googleErr.message}). Falling back to Open Library API...`);
      try {
        externalBooks = await fetchOpenLibraryBooks(trimmedQuery, Number(limit));
        externalSourceUsed = 'Open Library';
      } catch (openLibErr) {
        console.error(`[Search Error] Open Library API failed as well (${openLibErr.message}).`);
      }
    }

    res.json({
      query: trimmedQuery,
      totalPortalCount: formattedLocalBooks.length,
      totalExternalCount: externalBooks.length,
      externalProvider: externalSourceUsed,
      portalBooks: formattedLocalBooks,
      externalBooks: externalBooks
    });
  } catch (err) {
    console.error('Search error:', err.message);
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