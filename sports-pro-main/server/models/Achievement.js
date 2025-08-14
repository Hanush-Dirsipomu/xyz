const mongoose = require('mongoose');

const AchievementSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  sport: { type: String, required: true },
  points: { type: Number, required: true },
  rarity: { type: String, enum: ['Common', 'Rare', 'Epic', 'Legendary'], default: 'Common' },
  icon: { type: String, default: 'trophy' },
  color: { type: String, default: 'text-yellow-600' },
  criteria: { type: String, required: true },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Achievement', AchievementSchema);
