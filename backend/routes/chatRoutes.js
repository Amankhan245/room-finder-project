const express = require('express');
const Chat = require('../models/Chat');
const Room = require('../models/Room');
const { protect } = require('../middleware/auth');

const router = express.Router();

const populateChat = (query) => query
  .populate('room', 'title')
  .populate('student', 'username')
  .populate('owner', 'username')
  .populate('messages.author', 'username');

router.use(protect);

router.get('/', async (req, res) => {
  try {
    const chats = await populateChat(Chat.find({
      $or: [{ student: req.user._id }, { owner: req.user._id }]
    }).sort({ updatedAt: -1 }));
    res.json({ chats });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to load chats.' });
  }
});

router.post('/', async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ message: 'Only students can start a chat.' });
    }

    const { roomId, message } = req.body;
    const text = typeof message === 'string' ? message.trim() : '';
    if (!roomId || !text) {
      return res.status(400).json({ message: 'Room and message are required.' });
    }
    if (text.length > 2000) {
      return res.status(400).json({ message: 'Messages must be 2000 characters or fewer.' });
    }

    const room = await Room.findById(roomId).select('title owner status');
    if (!room || !room.owner) {
      return res.status(404).json({ message: 'This room does not have an account owner to chat with.' });
    }
    if (String(room.owner) === String(req.user._id)) {
      return res.status(400).json({ message: 'You cannot start a chat with yourself.' });
    }

    const chat = await Chat.findOneAndUpdate(
      { room: room._id, student: req.user._id, owner: room.owner },
      {
        $setOnInsert: { room: room._id, student: req.user._id, owner: room.owner },
        $push: { messages: { author: req.user._id, text } }
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    const populatedChat = await populateChat(Chat.findById(chat._id));
    res.status(201).json({ chat: populatedChat });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to start chat.' });
  }
});

router.get('/:chatId', async (req, res) => {
  try {
    const chat = await populateChat(Chat.findOne({
      _id: req.params.chatId,
      $or: [{ student: req.user._id }, { owner: req.user._id }]
    }));
    if (!chat) return res.status(404).json({ message: 'Chat not found.' });
    res.json({ chat });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to load chat.' });
  }
});

router.post('/:chatId/messages', async (req, res) => {
  try {
    const text = typeof req.body.message === 'string' ? req.body.message.trim() : '';
    if (!text) return res.status(400).json({ message: 'Message cannot be empty.' });
    if (text.length > 2000) {
      return res.status(400).json({ message: 'Messages must be 2000 characters or fewer.' });
    }

    const updatedChat = await Chat.findOneAndUpdate(
      {
        _id: req.params.chatId,
        $or: [{ student: req.user._id }, { owner: req.user._id }]
      },
      { $push: { messages: { author: req.user._id, text } } },
      { new: true }
    );
    if (!updatedChat) return res.status(404).json({ message: 'Chat not found.' });
    const chat = await populateChat(Chat.findById(updatedChat._id));
    res.status(201).json({ chat });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to send message.' });
  }
});

module.exports = router;