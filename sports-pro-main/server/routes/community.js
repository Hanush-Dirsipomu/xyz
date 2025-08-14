
const express = require('express');
const auth = require('../middleware/auth');
const CommunityPost = require('../models/CommunityPost');

const router = express.Router();

// @route   GET /api/community/feed
// @desc    Get community feed
// @access  Private
router.get('/feed', auth, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;
    const feed = await CommunityPost.find()
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(Number(limit));
    res.json({ feed });
  } catch (error) {
    console.error('Get feed error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/community/feed
// @desc    Create a community post
// @access  Private
router.post('/feed', auth, async (req, res) => {
  try {
    const { type, content } = req.body;
    const post = new CommunityPost({
      userId: req.user.userId,
      userName: req.user.userName,
      type,
      content
    });
    await post.save();
    res.status(201).json({ post });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/community/feed/:id/like
// @desc    Like a community post
// @access  Private
router.post('/feed/:id/like', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    const post = await CommunityPost.findById(id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    if (post.likes.includes(userId)) {
      return res.status(400).json({ error: 'Already liked' });
    }
    post.likes.push(userId);
    await post.save();
    res.json({ message: 'Post liked' });
  } catch (error) {
    console.error('Like post error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/community/feed/:id/comment
// @desc    Comment on a community post
// @access  Private
router.post('/feed/:id/comment', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    const userId = req.user.userId;
    const userName = req.user.userName;
    const post = await CommunityPost.findById(id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    post.comments.push({ userId, userName, content });
    await post.save();
    res.json({ message: 'Comment added' });
  } catch (error) {
    console.error('Comment post error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;