
const express = require('express');
const auth = require('../middleware/auth');
const Event = require('../models/Event');

const router = express.Router();

// @route   GET /api/events
// @desc    Get events list
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { sport, category, location, date, search, q } = req.query;
    const text = search || q;
    const query = {};
    if (sport) query.sport = sport;
    if (category) query.category = category;
    if (location) query.location = location;
    if (date) query.date = { $gte: new Date(date) };
    if (text) query.$or = [
      { title: { $regex: text, $options: 'i' } },
      { description: { $regex: text, $options: 'i' } }
    ];

    const events = await Event.find(query).sort({ date: 1 }).populate('participants createdBy', 'userName');
    res.json({ events });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route GET /api/events/stats
// @desc  Basic events statistics
// @access Public
router.get('/stats', async (req, res) => {
  try {
    const total = await Event.countDocuments();
    const upcoming = await Event.countDocuments({ date: { $gte: new Date() } });
    const byCategoryAgg = await Event.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);
    const byCategory = byCategoryAgg.reduce((acc, cur) => { acc[cur._id || 'uncategorized'] = cur.count; return acc; }, {});
    res.json({ total, upcoming, byCategory });
  } catch (e) {
    console.error('Events stats error:', e);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route GET /api/events/:id
// @desc  Get single event
// @access Public
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('participants createdBy', 'userName');
    if (!event) return res.status(404).json({ error: 'Event not found' });
    res.json({ event });
  } catch (e) {
    console.error('Get event error:', e);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/events
// @desc    Create an event
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { title, category, sport, date, location, maxParticipants, description } = req.body;
    const event = new Event({
      title,
      category,
      sport,
      date,
      location,
      maxParticipants,
      description,
      createdBy: req.user.userId
    });
    await event.save();
    res.status(201).json({ event });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/events/:id/join
// @desc    Join an event
// @access  Private
router.post('/:id/join', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    const event = await Event.findById(id);
    if (!event) return res.status(404).json({ error: 'Event not found' });
    if (event.participants.length >= event.maxParticipants) {
      return res.status(400).json({ error: 'Event is full' });
    }
    if (event.participants.includes(userId)) {
      return res.status(400).json({ error: 'Already joined' });
    }
    event.participants.push(userId);
    await event.save();
    res.json({ message: 'Successfully joined event' });
  } catch (error) {
    console.error('Join event error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;