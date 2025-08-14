const express = require('express');
const auth = require('../middleware/auth');
const Lesson = require('../models/Lesson');

const router = express.Router();

// @route   GET /api/lessons
// @desc    Get lessons by sport and skill level
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { sport, skillLevel } = req.query;
    let query = { isActive: true };
    
    if (sport) query.sport = sport;
    if (skillLevel) query.skillLevel = skillLevel;
    
    const lessons = await Lesson.find(query).sort({ order: 1 });
    res.json({ lessons });
  } catch (error) {
    console.error('Get lessons error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/lessons
// @desc    Create a new lesson
// @access  Private (Admin)
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, sport, skillLevel, content, videoUrl, duration, order } = req.body;
    
    const lesson = new Lesson({
      title,
      description,
      sport,
      skillLevel,
      content,
      videoUrl,
      duration,
      order
    });
    
    await lesson.save();
    res.status(201).json({ lesson });
  } catch (error) {
    console.error('Create lesson error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PUT /api/lessons/:id
// @desc    Update a lesson
// @access  Private (Admin)
router.put('/:id', auth, async (req, res) => {
  try {
    const lesson = await Lesson.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true }
    );
    
    if (!lesson) {
      return res.status(404).json({ error: 'Lesson not found' });
    }
    
    res.json({ lesson });
  } catch (error) {
    console.error('Update lesson error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   DELETE /api/lessons/:id
// @desc    Delete a lesson
// @access  Private (Admin)
router.delete('/:id', auth, async (req, res) => {
  try {
    const lesson = await Lesson.findByIdAndUpdate(
      req.params.id,
      { isActive: false, updatedAt: Date.now() },
      { new: true }
    );
    
    if (!lesson) {
      return res.status(404).json({ error: 'Lesson not found' });
    }
    
    res.json({ message: 'Lesson deactivated successfully' });
  } catch (error) {
    console.error('Delete lesson error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
