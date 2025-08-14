const fs = require('fs');
const path = require('path');

const envContent = `# Server Configuration
PORT=5001
NODE_ENV=development

# MongoDB Atlas Connection (using local MongoDB for now)
MONGODB_URI=mongodb://localhost:27017/sportspro

# JWT Secret (generate a random string)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Email Configuration (Gmail)
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Frontend URL
FRONTEND_URL=http://localhost:3000
`;

const envPath = path.join(__dirname, '.env');

try {
  if (!fs.existsSync(envPath)) {
    fs.writeFileSync(envPath, envContent);
    console.log('✅ Created .env file with default values');
    console.log('📝 Please update the .env file with your actual credentials');
  } else {
    console.log('📝 .env file already exists');
  }
} catch (error) {
  console.error('❌ Error creating .env file:', error);
}


