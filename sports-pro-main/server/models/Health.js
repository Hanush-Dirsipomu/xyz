const mongoose = require('mongoose');

const healthSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  heartRate: {
    current: { type: Number, default: 0 },
    resting: { type: Number, default: 0 },
    max: { type: Number, default: 0 },
    zone: { type: String, default: 'Resting' }
  },
  hydration: {
    current: { type: Number, default: 0 },
    target: { type: Number, default: 3.0 },
    percentage: { type: Number, default: 0 }
  },
  sleep: {
    lastNight: { type: Number, default: 0 },
    target: { type: Number, default: 8.0 },
    quality: { type: String, default: 'Unknown' }
  },
  recovery: {
    score: { type: Number, default: 0 },
    status: { type: String, default: 'Unknown' },
    trend: { type: String, default: 'stable' }
  },
  steps: {
    current: { type: Number, default: 0 },
    target: { type: Number, default: 10000 },
    percentage: { type: Number, default: 0 }
  },
  calories: {
    burned: { type: Number, default: 0 },
    target: { type: Number, default: 2400 },
    percentage: { type: Number, default: 0 }
  },
  vitals: [{
    type: { type: String, enum: ['heartRate', 'bloodPressure', 'temperature', 'oxygen'], required: true },
    value: { type: Number, required: true },
    unit: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    notes: String
  }],
  workouts: [{
    type: { type: String, required: true },
    duration: { type: Number, required: true }, // in minutes
    intensity: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
    caloriesBurned: { type: Number, default: 0 },
    timestamp: { type: Date, default: Date.now },
    notes: String
  }],
  sleepData: [{
    date: { type: Date, required: true },
    duration: { type: Number, required: true }, // in hours
    quality: { type: String, enum: ['Poor', 'Fair', 'Good', 'Excellent'], default: 'Fair' },
    deepSleep: { type: Number, default: 0 }, // in hours
    remSleep: { type: Number, default: 0 }, // in hours
    notes: String
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Index for efficient queries
healthSchema.index({ userId: 1, date: 1 });

module.exports = mongoose.model('Health', healthSchema); 