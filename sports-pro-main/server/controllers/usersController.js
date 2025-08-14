const User = require('../models/User');

// @desc    Get current logged in user's details
// @route   GET /api/users/me
// @access  Private
exports.getMe = async (req, res) => {
    try {
        // CORRECTED: Using req.user.userId to match your auth middleware
        const user = await User.findById(req.user.userId).select('-password');
        
        if (!user) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }
        
        res.status(200).json({ success: true, data: user });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Update user health and profile details
// @route   PUT /api/users/details
// @access  Private
exports.updateUserDetails = async (req, res) => {
    try {
        const { height, weight, goals, activityLevel } = req.body;
        
        const fieldsToUpdate = { height, weight, goals, activityLevel };

        // CORRECTED: Using req.user.userId to match your auth middleware
        const user = await User.findByIdAndUpdate(req.user.userId, fieldsToUpdate, {
            new: true, // Return the updated document
            runValidators: true // Run schema validators
        }).select('-password');

        if (!user) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }
        
        res.status(200).json({ success: true, data: user });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};