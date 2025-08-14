const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters']
  },
  age: {
    type: Number,
    min: [13, 'Age must be at least 13'],
    max: [120, 'Age cannot exceed 120']
  },
  height: {
    type: Number, // in cm
    min: [100, 'Height must be at least 100cm'],
    max: [250, 'Height cannot exceed 250cm']
  },
  weight: {
    type: Number, // in kg
    min: [30, 'Weight must be at least 30kg'],
    max: [300, 'Weight cannot exceed 300kg']
  },
  bodyType: {
    type: String,
    enum: ['Ectomorph', 'Mesomorph', 'Endomorph', 'Not Sure'],
    default: 'Not Sure'
  },
  activityLevel: {
    type: String,
    enum: ['Sedentary', 'Lightly Active', 'Moderately Active', 'Very Active', 'Extremely Active'],
    default: 'Moderately Active'
  },
  medicalConditions: [{
    type: String
  }],
  allergies: [{
    type: String
  }],
  sport: {
    type: String,
    enum: ['Football', 'Basketball', 'Tennis', 'Swimming', 'Running', 'Cycling', 'Gym/Fitness', 'Yoga', 'Boxing', 'Golf', 'Cricket', 'Badminton', 'Other'],
    default: 'Other'
  },
  experience: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced', 'Professional'],
    default: 'Beginner'
  },
  fitnessLevel: {
    type: String,
    enum: ['Just Starting', 'Some Experience', 'Regular Exerciser', 'Very Active'],
    default: 'Just Starting'
  },
  goals: [{
    type: String,
    enum: ['weight-loss', 'muscle-gain', 'endurance', 'flexibility', 'strength', 'general']
  }],
  location: {
    type: String,
    trim: true
  },
  bio: {
    type: String,
    maxlength: [500, 'Bio cannot exceed 500 characters']
  },
  avatar: {
    type: String,
    default: ''
  },
  preferences: {
    sports: [{
      type: String,
      enum: ['running', 'cycling', 'swimming', 'gym', 'tennis', 'basketball', 'football', 'yoga', 'boxing', 'golf']
    }],
    budget: {
      type: String,
      enum: ['budget', 'mid', 'premium'],
      default: 'mid'
    },
    notifications: {
      email: { type: Boolean, default: true },
      push: { type: Boolean, default: true },
      achievements: { type: Boolean, default: true },
      reminders: { type: Boolean, default: true }
    },
    privacy: {
      profilePublic: { type: Boolean, default: true },
      showProgress: { type: Boolean, default: true },
      showActivity: { type: Boolean, default: true }
    },
    units: {
      weight: { type: String, enum: ['kg', 'lbs'], default: 'kg' },
      distance: { type: String, enum: ['km', 'miles'], default: 'km' },
      temperature: { type: String, enum: ['celsius', 'fahrenheit'], default: 'celsius' }
    }
  },
  stats: {
    totalWorkouts: { type: Number, default: 0 },
    totalCalories: { type: Number, default: 0 },
    currentStreak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    achievements: { type: Number, default: 0 }
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  emailVerificationToken: String,
  emailVerificationExpires: Date,
  resetPasswordToken: String,
  resetPasswordExpires: Date,
  lastLogin: Date,
  isActive: {
    type: Boolean,
    default: true
  },
  role: {
    type: String,
    enum: ['user', 'admin', 'moderator'],
    default: 'user'
  }
}, {
  timestamps: true
});

// Index for better query performance
userSchema.index({ sport: 1 });
userSchema.index({ location: 1 });

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Remove password from JSON output
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  delete user.emailVerificationToken;
  delete user.emailVerificationExpires;
  delete user.resetPasswordToken;
  delete user.resetPasswordExpires;
  return user;
};

// Virtual for full profile URL
userSchema.virtual('avatarUrl').get(function() {
  if (this.avatar.startsWith('http')) {
    return this.avatar;
  }
  return this.avatar ? `/uploads/avatars/${this.avatar}` : '/placeholder-user.jpg';
});

module.exports = mongoose.model('User', userSchema); 