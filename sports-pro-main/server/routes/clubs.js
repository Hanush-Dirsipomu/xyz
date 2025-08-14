const express = require('express');
const auth = require('../middleware/auth');
const Club = require('../models/Club');

const router = express.Router();

// GET /api/clubs - list clubs with optional filters
router.get('/', async (req, res) => {
  try {
    const { sport, q } = req.query;
    const query = {};
    if (sport && sport !== 'all') query.sport = sport;
    if (q) query.name = { $regex: q, $options: 'i' };
    const clubs = await Club.find(query).limit(100);
    res.json({ clubs });
  } catch (e) {
    console.error('List clubs error:', e);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/clubs - create club
router.post('/', auth, async (req, res) => {
  try {
    const club = new Club({ ...req.body, createdBy: req.user.userId });
    await club.save();
    res.status(201).json({ club });
  } catch (e) {
    console.error('Create club error:', e);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/clubs/:id/join - join club
router.post('/:id/join', auth, async (req, res) => {
  try {
    const club = await Club.findById(req.params.id);
    if (!club) return res.status(404).json({ error: 'Club not found' });
    const userId = req.user.userId;
    if (club.members.includes(userId)) {
      return res.status(400).json({ error: 'Already a member' });
    }
    club.members.push(userId);
    await club.save();
    res.json({ message: 'Joined club' });
  } catch (e) {
    console.error('Join club error:', e);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
