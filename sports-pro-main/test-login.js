const axios = require('axios');

const API_BASE_URL = 'http://localhost:5001/api';

async function testLogin() {
  console.log('🧪 Testing Login Functionality...\n');

  try {
    // Step 1: Test health check
    console.log('1️⃣ Testing health check...');
    const healthResponse = await axios.get(`${API_BASE_URL}/health-check`);
    console.log('✅ Health check passed:', healthResponse.data.message);

    // Step 2: Register a test user
    console.log('\n2️⃣ Registering test user...');
    const registerData = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      age: 25,
      sport: 'football',
      experience: 'beginner',
      fitnessLevel: 'intermediate',
      goals: ['lose weight', 'build muscle'],
      location: 'New York'
    };

    const registerResponse = await axios.post(`${API_BASE_URL}/auth/register`, registerData);
    console.log('✅ User registered successfully:', registerResponse.data.message);

    // Step 3: Test login
    console.log('\n3️⃣ Testing login...');
    const loginData = {
      email: 'test@example.com',
      password: 'password123'
    };

    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, loginData);
    console.log('✅ Login successful:', loginResponse.data.message);
    console.log('🔑 Token received:', loginResponse.data.token ? 'Yes' : 'No');
    console.log('👤 User data:', loginResponse.data.user.name);

    console.log('\n🎉 All tests passed! Login functionality is working correctly.');

  } catch (error) {
    console.error('\n❌ Test failed:', error.response?.data?.error || error.message);
    
    if (error.response?.status === 400 && error.response?.data?.error === 'User with this email already exists') {
      console.log('\n📝 User already exists, testing login directly...');
      
      try {
        const loginData = {
          email: 'test@example.com',
          password: 'password123'
        };

        const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, loginData);
        console.log('✅ Login successful:', loginResponse.data.message);
        console.log('🔑 Token received:', loginResponse.data.token ? 'Yes' : 'No');
        console.log('👤 User data:', loginResponse.data.user.name);
        console.log('\n🎉 Login functionality is working correctly!');
      } catch (loginError) {
        console.error('❌ Login failed:', loginError.response?.data?.error || loginError.message);
      }
    }
  }
}

testLogin();
