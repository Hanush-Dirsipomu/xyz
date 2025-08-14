const express = require('express');
const auth = require('../middleware/auth');
const Progress = require('../models/Progress');

const router = express.Router();

// @route   GET /api/progress/current
// @desc    Get current progress data for user
// @access  Private
router.get('/current', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    
    let progress = await Progress.findOne({ userId }).sort({ date: -1 });
    
    if (!progress) {
      // Create default progress entry
      progress = new Progress({
        userId,
        overall: { current: 0, target: 100, trend: '0%', color: 'text-blue-500' },
        strength: { current: 0, target: 100, trend: '0%', color: 'text-green-500' },
        endurance: { current: 0, target: 100, trend: '0%', color: 'text-orange-500' },
        flexibility: { current: 0, target: 100, trend: '0%', color: 'text-purple-500' },
        weeklyProgress: [
          { day: 'Mon', workout: 0, nutrition: 0, sleep: 0, overall: 0 },
          { day: 'Tue', workout: 0, nutrition: 0, sleep: 0, overall: 0 },
          { day: 'Wed', workout: 0, nutrition: 0, sleep: 0, overall: 0 },
          { day: 'Thu', workout: 0, nutrition: 0, sleep: 0, overall: 0 },
          { day: 'Fri', workout: 0, nutrition: 0, sleep: 0, overall: 0 },
          { day: 'Sat', workout: 0, nutrition: 0, sleep: 0, overall: 0 },
          { day: 'Sun', workout: 0, nutrition: 0, sleep: 0, overall: 0 }
        ],
        goals: [
          { title: 'Weight Loss', current: 75, target: 80, unit: 'kg', progress: 0, category: 'weight' },
          { title: '5K Run Time', current: 25, target: 20, unit: 'min', progress: 0, category: 'performance' },
          { title: 'Bench Press', current: 60, target: 100, unit: 'kg', progress: 0, category: 'fitness' },
          { title: 'Body Fat', current: 18, target: 12, unit: '%', progress: 0, category: 'health' }
        ],
        achievements: [
          { title: 'First Workout', description: 'Completed your first training session', icon: 'zap', earned: false, date: 'In progress', category: 'general' },
          { title: 'Week Warrior', description: 'Trained for 7 consecutive days', icon: 'calendar', earned: false, date: 'In progress', category: 'consistency' },
          { title: 'Goal Crusher', description: 'Achieved your first fitness goal', icon: 'target', earned: false, date: 'In progress', category: 'achievement' }
        ]
      });
      await progress.save();
    }
    
    res.json({ progress });
  } catch (error) {
    console.error('Get progress error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PUT /api/progress/metrics
// @desc    Update progress metrics
// @access  Private
router.put('/metrics', auth, async (req, res) => {
  try {
    const { metrics } = req.body;
    const userId = req.user.userId;
    
    let progress = await Progress.findOne({ userId }).sort({ date: -1 });
    
    if (!progress) {
      progress = new Progress({ userId });
    }
    
    Object.assign(progress, metrics);
    progress.updatedAt = Date.now();
    await progress.save();
    
    res.json({ progress });
  } catch (error) {
    console.error('Update metrics error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/progress/goal
// @desc    Add a new goal
// @access  Private
router.post('/goal', auth, async (req, res) => {
  try {
    const { goal } = req.body;
    const userId = req.user.userId;
    
    let progress = await Progress.findOne({ userId }).sort({ date: -1 });
    
    if (!progress) {
      progress = new Progress({ userId });
    }
    
    progress.goals.push(goal);
    progress.updatedAt = Date.now();
    await progress.save();
    
    res.status(201).json({ progress });
  } catch (error) {
    console.error('Add goal error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PUT /api/progress/goal/:goalId
// @desc    Update a goal
// @access  Private
router.put('/goal/:goalId', auth, async (req, res) => {
  try {
    const { goalId } = req.params;
    const { goal } = req.body;
    const userId = req.user.userId;
    
    const progress = await Progress.findOne({ userId });
    
    if (!progress) {
      return res.status(404).json({ error: 'Progress not found' });
    }
    
    const goalIndex = progress.goals.findIndex(g => g._id.toString() === goalId);
    if (goalIndex === -1) {
      return res.status(404).json({ error: 'Goal not found' });
    }
    
    progress.goals[goalIndex] = { ...progress.goals[goalIndex], ...goal };
    progress.updatedAt = Date.now();
    await progress.save();
    
    res.json({ progress });
  } catch (error) {
    console.error('Update goal error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
