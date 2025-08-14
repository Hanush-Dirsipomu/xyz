const User = require('../models/User');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini with API Key from environment variables
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

// @desc    Chat with AI Coach
// @route   POST /api/coach/chat
// @access  Private
exports.chatWithCoach = async (req, res) => {
    try {
        const { message } = req.body;
        if (!message) {
            return res.status(400).json({ success: false, error: 'Message is required' });
        }

        // Get user details to provide context to the AI
        const user = await User.findById(req.user.userId);
        if (!user) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }

        // Construct a detailed prompt for Gemini
        const prompt = `
            You are an expert AI Fitness and Nutrition Coach.
            A user is asking for your advice. Here is their profile and their question.
            Your task is to provide a helpful, safe, concise, and encouraging response based on their data.
            Do not give medical advice. If asked about injuries or health conditions, advise them to see a doctor.

            **User Profile:**
            - Height: ${user.height || 'Not provided'} cm
            - Weight: ${user.weight || 'Not provided'} kg
            - Fitness Goals: ${user.goals.join(', ') || 'Not specified'}
            - Activity Level: ${user.activityLevel || 'Not specified'}

            **User's Question:** "${message}"

            Your response:
        `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        res.status(200).json({ success: true, reply: text });

    } catch (err) {
        console.error("AI Coach Error:", err);
        res.status(500).json({ success: false, error: 'Failed to get response from AI Coach' });
    }
};