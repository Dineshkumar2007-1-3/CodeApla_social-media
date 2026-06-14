const express = require('express');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Get User Profile
router.get('/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId)
      .populate('followers')
      .populate('following');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching user', error: error.message });
  }
});

// Update Profile
router.put('/:userId', authMiddleware, async (req, res) => {
  try {
    if (req.params.userId !== req.userId.toString()) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    const { bio, avatar, location } = req.body;
    const user = await User.findByIdAndUpdate(
      req.userId,
      { profile: { bio, avatar, location } },
      { new: true }
    );
    
    res.json({ message: 'Profile updated', user });
  } catch (error) {
    res.status(500).json({ message: 'Error updating profile', error: error.message });
  }
});

// Follow User
router.post('/:userId/follow', authMiddleware, async (req, res) => {
  try {
    const targetUser = await User.findById(req.params.userId);
    const currentUser = await User.findById(req.userId);
    
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    if (!currentUser.following.includes(req.params.userId)) {
      currentUser.following.push(req.params.userId);
      targetUser.followers.push(req.userId);
      await currentUser.save();
      await targetUser.save();
    }
    
    res.json({ message: 'User followed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error following user', error: error.message });
  }
});

// Unfollow User
router.post('/:userId/unfollow', authMiddleware, async (req, res) => {
  try {
    const targetUser = await User.findById(req.params.userId);
    const currentUser = await User.findById(req.userId);
    
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    currentUser.following = currentUser.following.filter(id => id.toString() !== req.params.userId);
    targetUser.followers = targetUser.followers.filter(id => id.toString() !== req.userId.toString());
    await currentUser.save();
    await targetUser.save();
    
    res.json({ message: 'User unfollowed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error unfollowing user', error: error.message });
  }
});

module.exports = router;