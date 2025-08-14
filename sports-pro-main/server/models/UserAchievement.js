const mongoose = require('mongoose');

const UserAchievementSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  achievementId: { type: mongoose.Schema.Types.ObjectId, ref: 'Achievement', required: true },
  earnedDate: { type: Date, default: Date.now },
  progress: { type: Number, default: 0 }, // For achievements that require progress tracking
  isCompleted: { type: Boolean, default: false },
  metadata: { type: mongoose.Schema.Types.Mixed } // For storing additional data like times, distances, etc.
}, { timestamps: true });

// Ensure a user can only earn an achievement once
UserAchievementSchema.index({ userId: 1, achievementId: 1 }, { unique: true });

module.exports = mongoose.model('UserAchievement', UserAchievementSchema);
