const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true, trim: true, maxlength: 2000 }
  },
  { timestamps: true }
);

const chatSchema = new mongoose.Schema(
  {
    room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    messages: { type: [messageSchema], default: [] }
  },
  { timestamps: true }
);

chatSchema.index({ room: 1, student: 1, owner: 1 }, { unique: true });

module.exports = mongoose.model('Chat', chatSchema);