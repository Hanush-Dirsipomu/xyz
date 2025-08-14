const express = require('express');
const auth = require('../middleware/auth');
const Health = require('../models/Health');

const router = express.Router();

// @route   GET /api/health/daily/:date
// @desc    Get health data for a specific date
// @access  Private
router.get('/daily/:date', auth, async (req, res) => {
  try {
    const { date } = req.params;
    const userId = req.user.userId;
    
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);
    
    let health = await Health.findOne({
      userId,
      date: { $gte: startOfDay, $lte: endOfDay }
    });
    
    if (!health) {
      // Create default health entry for the day
      health = new Health({
        userId,
        date: startOfDay,
        heartRate: { current: 0, resting: 65, max: 185, zone: 'Resting' },
        hydration: { current: 0, target: 3.0, percentage: 0 },
        sleep: { lastNight: 0, target: 8.0, quality: 'Unknown' },
        recovery: { score: 0, status: 'Unknown', trend: 'stable' },
        steps: { current: 0, target: 10000, percentage: 0 },
        calories: { burned: 0, target: 2400, percentage: 0 }
      });
      await health.save();
    }
    
    res.json({ health });
  } catch (error) {
    console.error('Get health error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/health/vital
// @desc    Add a vital reading
// @access  Private
router.post('/vital', auth, async (req, res) => {
  try {
    const { date, vital } = req.body;
    const userId = req.user.userId;
    
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    
    let health = await Health.findOne({
      userId,
      date: { $gte: startOfDay, $lte: new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000 - 1) }
    });
    
    if (!health) {
      health = new Health({
        userId,
        date: startOfDay
      });
    }
    
    health.vitals.push(vital);
    health.updatedAt = Date.now();
    await health.save();
    
    res.status(201).json({ health });
  } catch (error) {
    console.error('Add vital error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/health/workout
// @desc    Add a workout log
// @access  Private
router.post('/workout', auth, async (req, res) => {
  try {
    const { date, workout } = req.body;
    const userId = req.user.userId;
    
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    
    let health = await Health.findOne({
      userId,
      date: { $gte: startOfDay, $lte: new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000 - 1) }
    });
    
    if (!health) {
      health = new Health({
        userId,
        date: startOfDay
      });
    }
    
    health.workouts.push(workout);
    health.updatedAt = Date.now();
    await health.save();
    
    res.status(201).json({ health });
  } catch (error) {
    console.error('Add workout error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PUT /api/health/metrics
// @desc    Update health metrics
// @access  Private
router.put('/metrics', auth, async (req, res) => {
  try {
    const { date, metrics } = req.body;
    const userId = req.user.userId;
    
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    
    let health = await Health.findOne({
      userId,
      date: { $gte: startOfDay, $lte: new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000 - 1) }
    });
    
    if (!health) {
      health = new Health({
        userId,
        date: startOfDay,
        ...metrics
      });
    } else {
      Object.assign(health, metrics);
      health.updatedAt = Date.now();
    }
    
    await health.save();
    res.json({ health });
  } catch (error) {
    console.error('Update metrics error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
