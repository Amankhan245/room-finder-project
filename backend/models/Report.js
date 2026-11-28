const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    reason: { type: String, required: true },
    description: { type: String, default: '' },
    status: { type: String, enum: ['new', 'reviewed', 'dismissed', 'suspended'], default: 'new' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Report', reportSchema);
