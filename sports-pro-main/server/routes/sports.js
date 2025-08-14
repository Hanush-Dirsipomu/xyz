const express = require('express');
const auth = require('../middleware/auth');
const Sport = require('../models/Sport');

const router = express.Router();

// @route   GET /api/sports
// @desc    Get all sports
// @access  Public
router.get('/', async (req, res) => {
  try {
    const sports = await Sport.find({ isActive: true }).sort({ name: 1 });
    res.json({ sports });
  } catch (error) {
    console.error('Get sports error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/sports
// @desc    Create a new sport
// @access  Private (Admin)
router.post('/', auth, async (req, res) => {
  try {
    const { name, id, description, lessons, duration, difficulty, color, icon } = req.body;
    
    const sport = new Sport({
      name,
      id,
      description,
      lessons,
      duration,
      difficulty,
      color,
      icon
    });
    
    await sport.save();
    res.status(201).json({ sport });
  } catch (error) {
    console.error('Create sport error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PUT /api/sports/:id
// @desc    Update a sport
// @access  Private (Admin)
router.put('/:id', auth, async (req, res) => {
  try {
    const sport = await Sport.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true }
    );
    
    if (!sport) {
      return res.status(404).json({ error: 'Sport not found' });
    }
    
    res.json({ sport });
  } catch (error) {
    console.error('Update sport error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   DELETE /api/sports/:id
// @desc    Delete a sport
// @access  Private (Admin)
router.delete('/:id', auth, async (req, res) => {
  try {
    const sport = await Sport.findByIdAndUpdate(
      req.params.id,
      { isActive: false, updatedAt: Date.now() },
      { new: true }
    );
    
    if (!sport) {
      return res.status(404).json({ error: 'Sport not found' });
    }
    
    res.json({ message: 'Sport deactivated successfully' });
  } catch (error) {
    console.error('Delete sport error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
