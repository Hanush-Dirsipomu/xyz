const express = require('express');
const auth = require('../middleware/auth');
const Nutrition = require('../models/Nutrition');

const router = express.Router();

// @route   GET /api/nutrition/daily/:date
// @desc    Get nutrition data for a specific date
// @access  Private
router.get('/daily/:date', auth, async (req, res) => {
  try {
    const { date } = req.params;
    const userId = req.user.userId;
    
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);
    
    let nutrition = await Nutrition.findOne({
      userId,
      date: { $gte: startOfDay, $lte: endOfDay }
    });
    
    if (!nutrition) {
      // Create default nutrition entry for the day
      nutrition = new Nutrition({
        userId,
        date: startOfDay,
        meals: [],
        dailyGoals: {
          calories: 2400,
          protein: 120,
          carbs: 300,
          fat: 80,
          fiber: 25,
          water: 3.0
        }
      });
      await nutrition.save();
    }
    
    res.json({ nutrition });
  } catch (error) {
    console.error('Get nutrition error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/nutrition/meal
// @desc    Add a meal to nutrition log
// @access  Private
router.post('/meal', auth, async (req, res) => {
  try {
    const { date, meal } = req.body;
    const userId = req.user.userId;
    
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    
    let nutrition = await Nutrition.findOne({
      userId,
      date: { $gte: startOfDay, $lte: new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000 - 1) }
    });
    
    if (!nutrition) {
      nutrition = new Nutrition({
        userId,
        date: startOfDay,
        meals: [],
        dailyGoals: {
          calories: 2400,
          protein: 120,
          carbs: 300,
          fat: 80,
          fiber: 25,
          water: 3.0
        }
      });
    }
    
    nutrition.meals.push(meal);
    nutrition.updatedAt = Date.now();
    await nutrition.save();
    
    res.status(201).json({ nutrition });
  } catch (error) {
    console.error('Add meal error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PUT /api/nutrition/goals
// @desc    Update nutrition goals
// @access  Private
router.put('/goals', auth, async (req, res) => {
  try {
    const { date, dailyGoals } = req.body;
    const userId = req.user.userId;
    
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    
    let nutrition = await Nutrition.findOne({
      userId,
      date: { $gte: startOfDay, $lte: new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000 - 1) }
    });
    
    if (!nutrition) {
      nutrition = new Nutrition({
        userId,
        date: startOfDay,
        meals: [],
        dailyGoals
      });
    } else {
      nutrition.dailyGoals = dailyGoals;
      nutrition.updatedAt = Date.now();
    }
    
    await nutrition.save();
    res.json({ nutrition });
  } catch (error) {
    console.error('Update goals error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   DELETE /api/nutrition/meal/:mealId
// @desc    Delete a meal from nutrition log
// @access  Private
router.delete('/meal/:mealId', auth, async (req, res) => {
  try {
    const { mealId } = req.params;
    const { date } = req.query;
    const userId = req.user.userId;
    
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    
    const nutrition = await Nutrition.findOne({
      userId,
      date: { $gte: startOfDay, $lte: new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000 - 1) }
    });
    
    if (!nutrition) {
      return res.status(404).json({ error: 'Nutrition log not found' });
    }
    
    nutrition.meals = nutrition.meals.filter(meal => meal._id.toString() !== mealId);
    nutrition.updatedAt = Date.now();
    await nutrition.save();
    
    res.json({ nutrition });
  } catch (error) {
    console.error('Delete meal error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
