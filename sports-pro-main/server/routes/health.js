const express = require('express');
const { VitalLog, SleepLog, BloodPressure, WeightLog } = require('../models/Health');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/health/vitals/:userId
// @desc    Get user's vital signs
// @access  Private
router.get('/vitals/:userId', auth, async (req, res) => {
  try {
    const { userId } = req.params;
    const { type, days = 7 } = req.query;

    // Verify user can access this data
    if (req.user.userId !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    let query = { userId };
    if (type) {
      query.type = type;
    }

    if (days) {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - parseInt(days));
      query.date = { $gte: startDate, $lte: endDate };
    }

    const vitals = await VitalLog.find(query)
      .sort({ date: -1, time: -1 })
      .limit(100);

    res.json({ vitals });

  } catch (error) {
    console.error('Get vitals error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/health/vitals
// @desc    Log vital signs
// @access  Private
router.post('/vitals', auth, async (req, res) => {
  try {
    const { type, value, unit, time, notes, source, device, location, context } = req.body;
    const userId = req.user.userId;

    const vitalLog = new VitalLog({
      userId,
      type,
      value,
      unit,
      time,
      notes,
      source,
      device,
      location,
      context
    });

    await vitalLog.save();

    // Send real-time notification via Socket.IO
    const io = req.app.get('io');
    io.to(`user-${userId}`).emit('vital-logged', {
      type,
      value,
      unit,
      time,
      date: vitalLog.date
    });

    res.status(201).json({
      message: 'Vital logged successfully',
      vital: vitalLog
    });

  } catch (error) {
    console.error('Log vital error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/health/vitals/:userId/latest
// @desc    Get latest vital readings
// @access  Private
router.get('/vitals/:userId/latest', auth, async (req, res) => {
  try {
    const { userId } = req.params;
    const { type } = req.query;

    if (req.user.userId !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    let query = { userId };
    if (type) {
      query.type = type;
    }

    const vitals = await VitalLog.find(query)
      .sort({ date: -1, time: -1 })
      .limit(1);

    res.json({ vitals: vitals[0] || null });

  } catch (error) {
    console.error('Get latest vitals error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/health/vitals/:userId/average
// @desc    Get average vital readings
// @access  Private
router.get('/vitals/:userId/average', auth, async (req, res) => {
  try {
    const { userId } = req.params;
    const { type, days = 7 } = req.query;

    if (req.user.userId !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const average = await VitalLog.getAverageReading(userId, type, parseInt(days));

    res.json({ average });

  } catch (error) {
    console.error('Get average vitals error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/health/sleep/:userId
// @desc    Get user's sleep logs
// @access  Private
router.get('/sleep/:userId', auth, async (req, res) => {
  try {
    const { userId } = req.params;
    const { days = 30 } = req.query;

    if (req.user.userId !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const sleepLogs = await SleepLog.find({
      userId,
      date: { $gte: startDate, $lte: endDate }
    }).sort({ date: -1 });

    res.json({ sleepLogs });

  } catch (error) {
    console.error('Get sleep logs error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/health/sleep
// @desc    Log sleep data
// @access  Private
router.post('/sleep', auth, async (req, res) => {
  try {
    const {
      bedtime,
      wakeTime,
      duration,
      quality,
      deepSleep,
      remSleep,
      lightSleep,
      interruptions,
      notes,
      factors
    } = req.body;

    const userId = req.user.userId;

    const sleepLog = new SleepLog({
      userId,
      bedtime,
      wakeTime,
      duration,
      quality,
      deepSleep,
      remSleep,
      lightSleep,
      interruptions,
      notes,
      factors
    });

    await sleepLog.save();

    // Send real-time notification
    const io = req.app.get('io');
    io.to(`user-${userId}`).emit('sleep-logged', {
      duration,
      quality,
      date: sleepLog.date
    });

    res.status(201).json({
      message: 'Sleep logged successfully',
      sleep: sleepLog
    });

  } catch (error) {
    console.error('Log sleep error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/health/sleep/:userId/stats
// @desc    Get sleep statistics
// @access  Private
router.get('/sleep/:userId/stats', auth, async (req, res) => {
  try {
    const { userId } = req.params;
    const { days = 30 } = req.query;

    if (req.user.userId !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const stats = await SleepLog.getSleepStats(userId, parseInt(days));

    res.json({ stats });

  } catch (error) {
    console.error('Get sleep stats error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/health/blood-pressure/:userId
// @desc    Get blood pressure readings
// @access  Private
router.get('/blood-pressure/:userId', auth, async (req, res) => {
  try {
    const { userId } = req.params;
    const { days = 30 } = req.query;

    if (req.user.userId !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const readings = await BloodPressure.find({
      userId,
      date: { $gte: startDate, $lte: endDate }
    }).sort({ date: -1 });

    res.json({ readings });

  } catch (error) {
    console.error('Get blood pressure error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/health/blood-pressure
// @desc    Log blood pressure reading
// @access  Private
router.post('/blood-pressure', auth, async (req, res) => {
  try {
    const {
      systolic,
      diastolic,
      pulse,
      time,
      position,
      arm,
      notes
    } = req.body;

    const userId = req.user.userId;

    const reading = new BloodPressure({
      userId,
      systolic,
      diastolic,
      pulse,
      time,
      position,
      arm,
      notes
    });

    await reading.save();

    res.status(201).json({
      message: 'Blood pressure logged successfully',
      reading
    });

  } catch (error) {
    console.error('Log blood pressure error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/health/weight/:userId
// @desc    Get weight logs
// @access  Private
router.get('/weight/:userId', auth, async (req, res) => {
  try {
    const { userId } = req.params;
    const { days = 90 } = req.query;

    if (req.user.userId !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const weightLogs = await WeightLog.find({
      userId,
      date: { $gte: startDate, $lte: endDate }
    }).sort({ date: -1 });

    res.json({ weightLogs });

  } catch (error) {
    console.error('Get weight logs error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/health/weight
// @desc    Log weight
// @access  Private
router.post('/weight', auth, async (req, res) => {
  try {
    const {
      weight,
      unit,
      bodyFat,
      muscleMass,
      bmi,
      time,
      notes,
      conditions
    } = req.body;

    const userId = req.user.userId;

    const weightLog = new WeightLog({
      userId,
      weight,
      unit,
      bodyFat,
      muscleMass,
      bmi,
      time,
      notes,
      conditions
    });

    await weightLog.save();

    res.status(201).json({
      message: 'Weight logged successfully',
      weight: weightLog
    });

  } catch (error) {
    console.error('Log weight error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/health/dashboard/:userId
// @desc    Get health dashboard data
// @access  Private
router.get('/dashboard/:userId', auth, async (req, res) => {
  try {
    const { userId } = req.params;

    if (req.user.userId !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Get latest readings for different vital types
    const latestHeartRate = await VitalLog.getLatestReading(userId, 'heartRate');
    const latestWeight = await VitalLog.getLatestReading(userId, 'weight');
    const latestHydration = await VitalLog.getLatestReading(userId, 'hydration');
    const latestSleep = await SleepLog.findOne({ userId }).sort({ date: -1 });

    // Get averages for the last 7 days
    const avgHeartRate = await VitalLog.getAverageReading(userId, 'heartRate', 7);
    const avgSleep = await SleepLog.getSleepStats(userId, 7);

    const dashboardData = {
      latest: {
        heartRate: latestHeartRate,
        weight: latestWeight,
        hydration: latestHydration,
        sleep: latestSleep
      },
      averages: {
        heartRate: avgHeartRate,
        sleep: avgSleep
      },
      trends: {
        // Add trend calculations here
      }
    };

    res.json({ dashboardData });

  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router; 