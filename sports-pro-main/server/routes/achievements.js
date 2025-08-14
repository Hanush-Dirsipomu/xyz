const express = require('express');
const router = express.Router();
const Achievement = require('../models/Achievement');
const UserAchievement = require('../models/UserAchievement');
const auth = require('../middleware/auth');

// Get all available achievements
router.get('/', async (req, res) => {
  try {
    const { category, sport } = req.query;
    let query = { isActive: true };

    if (category && category !== 'all') {
      query.category = category;
    }
    if (sport && sport !== 'all') {
      query.sport = sport;
    }

    const achievements = await Achievement.find(query).sort({ points: 1 });
    res.json({ achievements });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching achievements', error: error.message });
  }
});

// Get user's achievements
router.get('/user', auth, async (req, res) => {
  try {
    const userAchievements = await UserAchievement.find({ userId: req.user.id })
      .populate('achievementId')
      .sort({ earnedDate: -1 });

    res.json({ userAchievements });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching user achievements', error: error.message });
  }
});

// Get user's achievement progress
router.get('/user/progress', auth, async (req, res) => {
  try {
    const allAchievements = await Achievement.find({ isActive: true });
    const userAchievements = await UserAchievement.find({ userId: req.user.id });
    
    const progress = allAchievements.map(achievement => {
      const userAchievement = userAchievements.find(ua => 
        ua.achievementId.toString() === achievement._id.toString()
      );
      
      return {
        achievement,
        earned: !!userAchievement,
        earnedDate: userAchievement?.earnedDate,
        progress: userAchievement?.progress || 0,
        isCompleted: userAchievement?.isCompleted || false
      };
    });

    const earnedCount = progress.filter(p => p.earned).length;
    const totalPoints = progress.filter(p => p.earned).reduce((sum, p) => sum + p.achievement.points, 0);

    res.json({ 
      progress, 
      stats: { 
        totalAchievements: allAchievements.length,
        earnedAchievements: earnedCount,
        totalPoints,
        completionRate: Math.round((earnedCount / allAchievements.length) * 100)
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching user progress', error: error.message });
  }
});

// Award achievement to user (for admins or system)
router.post('/award', auth, async (req, res) => {
  try {
    const { userId, achievementId, progress, metadata } = req.body;
    
    // Check if user already has this achievement
    const existing = await UserAchievement.findOne({ userId, achievementId });
    if (existing) {
      return res.status(400).json({ message: 'User already has this achievement' });
    }

    const achievement = await Achievement.findById(achievementId);
    if (!achievement) {
      return res.status(404).json({ message: 'Achievement not found' });
    }

    const userAchievement = new UserAchievement({
      userId,
      achievementId,
      progress: progress || 0,
      isCompleted: true,
      metadata
    });

    await userAchievement.save();
    
    const populated = await UserAchievement.findById(userAchievement._id)
      .populate('achievementId');

    res.status(201).json({ userAchievement: populated });
  } catch (error) {
    res.status(500).json({ message: 'Error awarding achievement', error: error.message });
  }
});

// Update achievement progress
router.put('/progress/:achievementId', auth, async (req, res) => {
  try {
    const { progress, metadata } = req.body;
    
    let userAchievement = await UserAchievement.findOne({
      userId: req.user.id,
      achievementId: req.params.achievementId
    });

    if (!userAchievement) {
      // Create new progress entry
      userAchievement = new UserAchievement({
        userId: req.user.id,
        achievementId: req.params.achievementId,
        progress: progress || 0,
        isCompleted: false,
        metadata
      });
    } else {
      // Update existing progress
      userAchievement.progress = progress || userAchievement.progress;
      if (metadata) userAchievement.metadata = metadata;
    }

    await userAchievement.save();
    
    const populated = await UserAchievement.findById(userAchievement._id)
      .populate('achievementId');

    res.json({ userAchievement: populated });
  } catch (error) {
    res.status(500).json({ message: 'Error updating progress', error: error.message });
  }
});

// Create new achievement (admin only)
router.post('/', auth, async (req, res) => {
  try {
    // TODO: Add admin check
    const achievement = new Achievement(req.body);
    const savedAchievement = await achievement.save();
    res.status(201).json({ achievement: savedAchievement });
  } catch (error) {
    res.status(500).json({ message: 'Error creating achievement', error: error.message });
  }
});

module.exports = router;
