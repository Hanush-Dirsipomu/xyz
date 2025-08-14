const express = require('express');
const router = express.Router();
const Group = require('../models/Group');
const auth = require('../middleware/auth');

// Get all groups
router.get('/', async (req, res) => {
  try {
    const { sport, level, location, search } = req.query;
    let query = { isActive: true };

    if (sport && sport !== 'all') {
      query.sport = { $regex: sport, $options: 'i' };
    }
    if (level && level !== 'all') {
      query.level = level;
    }
    if (location && location !== 'all') {
      query.location = { $regex: location, $options: 'i' };
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const groups = await Group.find(query)
      .populate('createdBy', 'userName name')
      .populate('members', 'userName name')
      .sort({ createdAt: -1 });

    res.json({ groups });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching groups', error: error.message });
  }
});

// Get group by ID
router.get('/:id', async (req, res) => {
  try {
    const group = await Group.findById(req.params.id)
      .populate('createdBy', 'userName name')
      .populate('members', 'userName name')
      .populate('admins', 'userName name');
    
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }
    
    res.json({ group });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching group', error: error.message });
  }
});

// Create new group
router.post('/', auth, async (req, res) => {
  try {
    const { name, description, sport, level, location, isPrivate, maxMembers, tags, rules } = req.body;
    
    const group = new Group({
      name,
      description,
      sport,
      level,
      location,
      isPrivate,
      maxMembers,
      tags,
      rules,
      createdBy: req.user.id,
      admins: [req.user.id],
      members: [req.user.id]
    });

    const savedGroup = await group.save();
    const populatedGroup = await Group.findById(savedGroup._id)
      .populate('createdBy', 'userName name')
      .populate('members', 'userName name');

    res.status(201).json({ group: populatedGroup });
  } catch (error) {
    res.status(500).json({ message: 'Error creating group', error: error.message });
  }
});

// Update group
router.put('/:id', auth, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    // Check if user is admin
    if (!group.admins.includes(req.user.id)) {
      return res.status(403).json({ message: 'Not authorized to update this group' });
    }

    const updatedGroup = await Group.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).populate('createdBy', 'userName name')
     .populate('members', 'userName name');

    res.json({ group: updatedGroup });
  } catch (error) {
    res.status(500).json({ message: 'Error updating group', error: error.message });
  }
});

// Join group
router.post('/:id/join', auth, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    if (group.members.includes(req.user.id)) {
      return res.status(400).json({ message: 'Already a member of this group' });
    }

    if (group.members.length >= group.maxMembers) {
      return res.status(400).json({ message: 'Group is full' });
    }

    group.members.push(req.user.id);
    await group.save();

    const updatedGroup = await Group.findById(req.params.id)
      .populate('createdBy', 'userName name')
      .populate('members', 'userName name');

    res.json({ group: updatedGroup });
  } catch (error) {
    res.status(500).json({ message: 'Error joining group', error: error.message });
  }
});

// Leave group
router.post('/:id/leave', auth, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    if (!group.members.includes(req.user.id)) {
      return res.status(400).json({ message: 'Not a member of this group' });
    }

    group.members = group.members.filter(id => id.toString() !== req.user.id);
    group.admins = group.admins.filter(id => id.toString() !== req.user.id);
    
    await group.save();

    const updatedGroup = await Group.findById(req.params.id)
      .populate('createdBy', 'userName name')
      .populate('members', 'userName name');

    res.json({ group: updatedGroup });
  } catch (error) {
    res.status(500).json({ message: 'Error leaving group', error: error.message });
  }
});

// Delete group
router.delete('/:id', auth, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    if (!group.admins.includes(req.user.id)) {
      return res.status(403).json({ message: 'Not authorized to delete this group' });
    }

    await Group.findByIdAndDelete(req.params.id);
    res.json({ message: 'Group deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting group', error: error.message });
  }
});

module.exports = router;
