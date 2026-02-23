const mongoose = require('mongoose');

const matricNumberSchema = new mongoose.Schema({
  matricNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true
  },
  isUsed: {
    type: Boolean,
    default: false
  },
  usedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  }
}, { timestamps: true });

module.exports = mongoose.model('MatricNumber', matricNumberSchema);