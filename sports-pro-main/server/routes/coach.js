const express = require('express');
const { chatWithCoach } = require('../controllers/coachController');
const auth = require('../middleware/auth'); // Using your existing auth middleware

const router = express.Router();

router.post('/chat', auth, chatWithCoach);

module.exports = router;