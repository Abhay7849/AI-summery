// routes/noteRoutes.js
const express = require('express');
const router = express.Router();
const Note = require('../models/Note');
const { generateSummary } = require('../utils/aiService');
const protect = require('../middleware/authMiddleware');

// CREATE a note (fast response, summary generates in background)
router.post('/', protect, async (req, res) => {
  try {
    const { title, content } = req.body;

    // Note ko turant save karo, summary abhi placeholder rakho
    const newNote = new Note({ title, content, summary: 'Generating...', user: req.userId });
    const savedNote = await newNote.save();

    // Turant response bhej do — user wait nahi karega
    res.status(201).json(savedNote);

    // Background me AI summary generate karo (response ke baad)
    generateSummary(content).then(async (summary) => {
      await Note.findByIdAndUpdate(savedNote._id, { summary });
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET only logged-in user's notes (protected)
router.get('/', protect, async (req, res) => {
  try {
    const notes = await Note.find({ user: req.userId }).sort({ createdAt: -1 });
    res.json(notes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;