const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '.env');

// Your MongoDB Atlas connection string
const mongodbUri = 'mongodb+srv://jaswanthyamana:Jashwanth_2004@sportspro.da2cxgs.mongodb.net/?retryWrites=true&w=majority&appName=sportsPro';

// Read existing .env file
let envContent = '';
if (fs.existsSync(envPath)) {
  envContent = fs.readFileSync(envPath, 'utf8');
}

// Update or add MongoDB URI
if (envContent.includes('MONGODB_URI=')) {
  // Replace existing MONGODB_URI
  envContent = envContent.replace(
    /MONGODB_URI=.*/,
    `MONGODB_URI=${mongodbUri}`
  );
} else {
  // Add MONGODB_URI if it doesn't exist
  envContent += `\nMONGODB_URI=${mongodbUri}`;
}

// Write updated content back to .env file
fs.writeFileSync(envPath, envContent);

console.log('✅ Updated .env file with MongoDB Atlas connection string');
console.log('🔗 MongoDB URI:', mongodbUri);
console.log('\n📝 Next steps:');
console.log('1. Restart the backend server to use the new connection');
console.log('2. Run the achievement seeding script');
console.log('3. Test the application');
