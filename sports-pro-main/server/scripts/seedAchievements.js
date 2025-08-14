const mongoose = require('mongoose');
const Achievement = require('../models/Achievement');
require('dotenv').config();

const achievements = [
  {
    title: "First Marathon",
    description: "Complete your first marathon race",
    category: "running",
    sport: "running",
    points: 100,
    rarity: "Common",
    icon: "trophy",
    color: "text-yellow-600",
    criteria: "Complete a marathon distance race",
    isActive: true
  },
  {
    title: "Speed Demon",
    description: "Run 5K in under 20 minutes",
    category: "running",
    sport: "running",
    points: 150,
    rarity: "Rare",
    icon: "zap",
    color: "text-blue-600",
    criteria: "Complete a 5K race in under 20 minutes",
    isActive: true
  },
  {
    title: "Century Rider",
    description: "Complete a 100-mile cycling ride",
    category: "cycling",
    sport: "cycling",
    points: 200,
    rarity: "Epic",
    icon: "medal",
    color: "text-green-600",
    criteria: "Complete a 100-mile cycling route",
    isActive: true
  },
  {
    title: "Tennis Ace",
    description: "Win 10 tennis matches in a row",
    category: "tennis",
    sport: "tennis",
    points: 175,
    rarity: "Rare",
    icon: "crown",
    color: "text-purple-600",
    criteria: "Win 10 consecutive tennis matches",
    isActive: true
  },
  {
    title: "Swimming Champion",
    description: "Swim 1000m without stopping",
    category: "swimming",
    sport: "swimming",
    points: 125,
    rarity: "Common",
    icon: "award",
    color: "text-cyan-600",
    criteria: "Swim 1000 meters continuously",
    isActive: true
  },
  {
    title: "Consistency King",
    description: "Work out for 30 consecutive days",
    category: "fitness",
    sport: "fitness",
    points: 300,
    rarity: "Legendary",
    icon: "target",
    color: "text-orange-600",
    criteria: "Exercise for 30 consecutive days",
    isActive: true
  },
  {
    title: "Social Butterfly",
    description: "Join 5 different sports clubs",
    category: "social",
    sport: "social",
    points: 100,
    rarity: "Common",
    icon: "star",
    color: "text-pink-600",
    criteria: "Join 5 different sports clubs or groups",
    isActive: true
  },
  {
    title: "Event Organizer",
    description: "Organize and host a sports event",
    category: "social",
    sport: "social",
    points: 250,
    rarity: "Epic",
    icon: "calendar",
    color: "text-indigo-600",
    criteria: "Successfully organize a sports event",
    isActive: true
  },
  {
    title: "Basketball Legend",
    description: "Score 50+ points in a basketball game",
    category: "basketball",
    sport: "basketball",
    points: 200,
    rarity: "Epic",
    icon: "trophy",
    color: "text-orange-600",
    criteria: "Score 50 or more points in a single basketball game",
    isActive: true
  },
  {
    title: "Yoga Master",
    description: "Complete 100 yoga sessions",
    category: "yoga",
    sport: "yoga",
    points: 150,
    rarity: "Rare",
    icon: "star",
    color: "text-green-600",
    criteria: "Complete 100 yoga practice sessions",
    isActive: true
  }
];

async function seedAchievements() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/sportspro');
    console.log('✅ Connected to MongoDB');

    // Clear existing achievements
    await Achievement.deleteMany({});
    console.log('🗑️  Cleared existing achievements');

    // Insert new achievements
    const insertedAchievements = await Achievement.insertMany(achievements);
    console.log(`✅ Inserted ${insertedAchievements.length} achievements`);

    // Display inserted achievements
    insertedAchievements.forEach(achievement => {
      console.log(`  - ${achievement.title} (${achievement.points} points, ${achievement.rarity})`);
    });

    console.log('\n🎉 Achievement seeding completed successfully!');
  } catch (error) {
    console.error('❌ Error seeding achievements:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

// Run the seeding function
seedAchievements();
