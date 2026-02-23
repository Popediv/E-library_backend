const MatricNumber = require('../models/MatricNumber');
const csv = require('csvtojson');
const fs = require('fs');

// @route GET /api/matric — get all matric numbers
exports.getAllMatric = async (req, res) => {
  try {
    const matricNumbers = await MatricNumber.find().sort({ createdAt: -1 });
    res.json(matricNumbers);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// @route POST /api/matric/add — add single matric number
exports.addMatric = async (req, res) => {
  try {
    const { matricNumber } = req.body;
    if (!matricNumber) return res.status(400).json({ message: 'Matric number is required' });

    const existing = await MatricNumber.findOne({ matricNumber: matricNumber.toUpperCase() });
    if (existing) return res.status(400).json({ message: 'Matric number already exists' });

    const newMatric = await MatricNumber.create({ matricNumber: matricNumber.toUpperCase() });
    res.status(201).json({ message: 'Matric number added successfully', data: newMatric });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// @route POST /api/matric/upload-csv — upload CSV file
exports.uploadCSV = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const csvData = req.file.buffer.toString('utf8');
    const rows = csvData.split('\n').map(row => row.trim()).filter(row => row);

    // Remove header if present
    const hasHeader = isNaN(rows[0].split(',')[0]);
    const dataRows = hasHeader ? rows.slice(1) : rows;

    const matricNumbers = dataRows.map(row => {
      const cols = row.split(',');
      return cols[0].trim().toUpperCase();
    }).filter(m => m);

    let added = 0;
    let skipped = 0;

    for (const matricNumber of matricNumbers) {
      const existing = await MatricNumber.findOne({ matricNumber });
      if (existing) {
        skipped++;
      } else {
        await MatricNumber.create({ matricNumber });
        added++;
      }
    }

    res.json({ message: `${added} matric numbers added, ${skipped} skipped (already exist)` });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// @route DELETE /api/matric/:id — delete matric number
exports.deleteMatric = async (req, res) => {
  try {
    await MatricNumber.findByIdAndDelete(req.params.id);
    res.json({ message: 'Matric number deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};