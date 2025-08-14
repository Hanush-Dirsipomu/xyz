const mongoose = require('mongoose');
require('dotenv').config();

const Lesson = require('../models/Lesson');

const lessonsData = [
  // Football Lessons
  {
    title: "Basic Ball Control",
    description: "Learn to control the ball with different parts of your foot",
    sport: "football",
    skillLevel: "beginner",
    content: "Master the fundamentals of ball control including first touch, dribbling basics, and ball manipulation techniques.",
    videoUrl: "https://example.com/videos/football-ball-control",
    duration: 15,
    order: 1
  },
  {
    title: "Passing Fundamentals",
    description: "Master short and long passing techniques",
    sport: "football",
    skillLevel: "beginner",
    content: "Learn proper passing technique, weight of pass, and accuracy training.",
    videoUrl: "https://example.com/videos/football-passing",
    duration: 20,
    order: 2
  },
  {
    title: "Shooting Techniques",
    description: "Develop power and accuracy in your shots",
    sport: "football",
    skillLevel: "intermediate",
    content: "Perfect your shooting form, power generation, and target accuracy.",
    videoUrl: "https://example.com/videos/football-shooting",
    duration: 25,
    order: 3
  },
  {
    title: "Dribbling Skills",
    description: "Learn to beat defenders with effective dribbling",
    sport: "football",
    skillLevel: "intermediate",
    content: "Advanced dribbling moves, close control, and defender evasion techniques.",
    videoUrl: "https://example.com/videos/football-dribbling",
    duration: 30,
    order: 4
  },
  {
    title: "Defensive Positioning",
    description: "Understand how to defend effectively",
    sport: "football",
    skillLevel: "intermediate",
    content: "Defensive stance, positioning, tackling techniques, and team defense.",
    videoUrl: "https://example.com/videos/football-defense",
    duration: 20,
    order: 5
  },
  {
    title: "Set Pieces",
    description: "Master free kicks, corners, and penalties",
    sport: "football",
    skillLevel: "advanced",
    content: "Advanced set piece techniques, curve, power, and accuracy training.",
    videoUrl: "https://example.com/videos/football-set-pieces",
    duration: 25,
    order: 6
  },

  // Basketball Lessons
  {
    title: "Dribbling Basics",
    description: "Master ball handling with both hands",
    sport: "basketball",
    skillLevel: "beginner",
    content: "Basic dribbling techniques, hand-eye coordination, and ball control.",
    videoUrl: "https://example.com/videos/basketball-dribbling",
    duration: 18,
    order: 1
  },
  {
    title: "Shooting Form",
    description: "Perfect your shooting technique",
    sport: "basketball",
    skillLevel: "beginner",
    content: "Proper shooting stance, hand placement, and follow-through.",
    videoUrl: "https://example.com/videos/basketball-shooting",
    duration: 22,
    order: 2
  },
  {
    title: "Layup Techniques",
    description: "Score close to the basket consistently",
    sport: "basketball",
    skillLevel: "intermediate",
    content: "Layup variations, footwork, and finishing at the rim.",
    videoUrl: "https://example.com/videos/basketball-layups",
    duration: 20,
    order: 3
  },
  {
    title: "Defensive Stance",
    description: "Learn proper defensive positioning",
    sport: "basketball",
    skillLevel: "intermediate",
    content: "Defensive stance, lateral movement, and on-ball defense.",
    videoUrl: "https://example.com/videos/basketball-defense",
    duration: 15,
    order: 4
  },
  {
    title: "Rebounding",
    description: "Secure the ball after missed shots",
    sport: "basketball",
    skillLevel: "intermediate",
    content: "Boxing out, positioning, and securing rebounds.",
    videoUrl: "https://example.com/videos/basketball-rebounding",
    duration: 25,
    order: 5
  },
  {
    title: "Advanced Moves",
    description: "Crossovers, step-backs, and fadeaways",
    sport: "basketball",
    skillLevel: "advanced",
    content: "Advanced offensive moves and counter-moves.",
    videoUrl: "https://example.com/videos/basketball-advanced",
    duration: 30,
    order: 6
  },

  // Tennis Lessons
  {
    title: "Forehand Basics",
    description: "Master the fundamental forehand stroke",
    sport: "tennis",
    skillLevel: "beginner",
    content: "Proper grip, stance, and swing mechanics for forehand shots.",
    videoUrl: "https://example.com/videos/tennis-forehand",
    duration: 25,
    order: 1
  },
  {
    title: "Backhand Technique",
    description: "Develop consistent backhand shots",
    sport: "tennis",
    skillLevel: "beginner",
    content: "One-handed and two-handed backhand techniques.",
    videoUrl: "https://example.com/videos/tennis-backhand",
    duration: 25,
    order: 2
  },
  {
    title: "Serve Fundamentals",
    description: "Learn proper serving technique",
    sport: "tennis",
    skillLevel: "intermediate",
    content: "Serve stance, ball toss, and power generation.",
    videoUrl: "https://example.com/videos/tennis-serve",
    duration: 30,
    order: 3
  },
  {
    title: "Volley Skills",
    description: "Master net play and volleying",
    sport: "tennis",
    skillLevel: "intermediate",
    content: "Approach shots, volley technique, and net positioning.",
    videoUrl: "https://example.com/videos/tennis-volley",
    duration: 20,
    order: 4
  },
  {
    title: "Strategy & Tactics",
    description: "Develop match-winning strategies",
    sport: "tennis",
    skillLevel: "advanced",
    content: "Point construction, opponent analysis, and tactical play.",
    videoUrl: "https://example.com/videos/tennis-strategy",
    duration: 35,
    order: 5
  }
];

async function seedLessons() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/sportspro');
    console.log('✅ Connected to MongoDB');

    // Clear existing lessons
    await Lesson.deleteMany({});
    console.log('🗑️  Cleared existing lessons');

    // Insert new lessons
    const lessons = await Lesson.insertMany(lessonsData);
    console.log(`✅ Inserted ${lessons.length} lessons`);

    // Log each lesson
    lessons.forEach(lesson => {
      console.log(`  - ${lesson.title} (${lesson.sport}, ${lesson.skillLevel}, ${lesson.duration}min)`);
    });

    console.log('\n🎉 Lessons seeding completed successfully!');
    console.log('🔌 Disconnected from MongoDB');
  } catch (error) {
    console.error('❌ Error seeding lessons:', error);
  } finally {
    await mongoose.disconnect();
  }
}

seedLessons();
