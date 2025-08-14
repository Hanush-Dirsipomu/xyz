const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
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
  overall: {
    current: { type: Number, default: 0 },
    target: { type: Number, default: 100 },
    trend: { type: String, default: '0%' },
    color: { type: String, default: 'text-blue-500' }
  },
  strength: {
    current: { type: Number, default: 0 },
    target: { type: Number, default: 100 },
    trend: { type: String, default: '0%' },
    color: { type: String, default: 'text-green-500' }
  },
  endurance: {
    current: { type: Number, default: 0 },
    target: { type: Number, default: 100 },
    trend: { type: String, default: '0%' },
    color: { type: String, default: 'text-orange-500' }
  },
  flexibility: {
    current: { type: Number, default: 0 },
    target: { type: Number, default: 100 },
    trend: { type: String, default: '0%' },
    color: { type: String, default: 'text-purple-500' }
  },
  weeklyProgress: [{
    day: { type: String, required: true },
    workout: { type: Number, default: 0 },
    nutrition: { type: Number, default: 0 },
    sleep: { type: Number, default: 0 },
    overall: { type: Number, default: 0 }
  }],
  goals: [{
    title: { type: String, required: true },
    current: { type: Number, required: true },
    target: { type: Number, required: true },
    unit: { type: String, required: true },
    progress: { type: Number, default: 0 },
    category: { type: String, enum: ['fitness', 'weight', 'performance', 'health'], default: 'fitness' }
  }],
  achievements: [{
    title: { type: String, required: true },
    description: { type: String, required: true },
    icon: { type: String, default: 'trophy' },
    earned: { type: Boolean, default: false },
    date: { type: String, default: 'In progress' },
    category: { type: String, default: 'general' }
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
progressSchema.index({ userId: 1, date: 1 });

module.exports = mongoose.model('Progress', progressSchema);
