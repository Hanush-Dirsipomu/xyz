const mongoose = require('mongoose');
require('dotenv').config();

const Sport = require('../models/Sport');

const sportsData = [
  {
    name: "Football",
    id: "football",
    description: "Master ball control, passing, and tactical play",
    lessons: 45,
    duration: "6-8 weeks",
    difficulty: "Medium",
    color: "bg-green-500",
    icon: "football"
  },
  {
    name: "Basketball",
    id: "basketball",
    description: "Develop shooting, dribbling, and court awareness",
    lessons: 38,
    duration: "5-7 weeks",
    difficulty: "Medium",
    color: "bg-orange-500",
    icon: "basketball"
  },
  {
    name: "Tennis",
    id: "tennis",
    description: "Perfect your serve, groundstrokes, and strategy",
    lessons: 42,
    duration: "7-9 weeks",
    difficulty: "Hard",
    color: "bg-blue-500",
    icon: "tennis"
  },
  {
    name: "Badminton",
    id: "badminton",
    description: "Learn smashes, drops, and court positioning",
    lessons: 35,
    duration: "4-6 weeks",
    difficulty: "Easy",
    color: "bg-purple-500",
    icon: "badminton"
  },
  {
    name: "Cricket",
    id: "cricket",
    description: "Batting, bowling, and fielding fundamentals",
    lessons: 50,
    duration: "8-10 weeks",
    difficulty: "Hard",
    color: "bg-red-500",
    icon: "cricket"
  },
  {
    name: "Athletics",
    id: "athletics",
    description: "Running, jumping, and throwing techniques",
    lessons: 40,
    duration: "6-8 weeks",
    difficulty: "Medium",
    color: "bg-cyan-500",
    icon: "athletics"
  },
  {
    name: "Swimming",
    id: "swimming",
    description: "Master different strokes and breathing techniques",
    lessons: 32,
    duration: "4-6 weeks",
    difficulty: "Medium",
    color: "bg-blue-400",
    icon: "swimming"
  },
  {
    name: "Boxing",
    id: "boxing",
    description: "Learn punches, footwork, and defensive moves",
    lessons: 48,
    duration: "8-10 weeks",
    difficulty: "Hard",
    color: "bg-red-600",
    icon: "boxing"
  },
  {
    name: "Golf",
    id: "golf",
    description: "Perfect your swing and course strategy",
    lessons: 55,
    duration: "10-12 weeks",
    difficulty: "Hard",
    color: "bg-green-600",
    icon: "golf"
  },
  {
    name: "Yoga",
    id: "yoga",
    description: "Build flexibility, strength, and mindfulness",
    lessons: 28,
    duration: "3-5 weeks",
    difficulty: "Easy",
    color: "bg-purple-400",
    icon: "yoga"
  }
];

async function seedSports() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/sportspro');
    console.log('✅ Connected to MongoDB');

    // Clear existing sports
    await Sport.deleteMany({});
    console.log('🗑️  Cleared existing sports');

    // Insert new sports
    const sports = await Sport.insertMany(sportsData);
    console.log(`✅ Inserted ${sports.length} sports`);

    // Log each sport
    sports.forEach(sport => {
      console.log(`  - ${sport.name} (${sport.lessons} lessons, ${sport.difficulty})`);
    });

    console.log('\n🎉 Sports seeding completed successfully!');
    console.log('🔌 Disconnected from MongoDB');
  } catch (error) {
    console.error('❌ Error seeding sports:', error);
  } finally {
    await mongoose.disconnect();
  }
}

seedSports();
