const express = require('express');
const Comment = require('../models/Comment');
const Post = require('../models/Post');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Get Comments for Post
router.get('/post/:postId', async (req, res) => {
  try {
    const comments = await Comment.find({ post: req.params.postId })
      .populate('author', 'username profile.avatar')
      .sort({ createdAt: -1 });
    
    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching comments', error: error.message });
  }
});

// Create Comment
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { post, content } = req.body;
    
    if (!post || !content) {
      return res.status(400).json({ message: 'Post ID and content are required' });
    }
    
    const postExists = await Post.findById(post);
    if (!postExists) {
      return res.status(404).json({ message: 'Post not found' });
    }
    
    const comment = new Comment({
      post,
      author: req.userId,
      content
    });
    
    await comment.save();
    await comment.populate('author', 'username profile.avatar');
    
    // Add comment to post
    postExists.comments.push(comment._id);
    await postExists.save();
    
    res.status(201).json({ message: 'Comment created', comment });
  } catch (error) {
    res.status(500).json({ message: 'Error creating comment', error: error.message });
  }
});

// Update Comment
router.put('/:commentId', authMiddleware, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }
    
    if (comment.author.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    const { content } = req.body;
    comment.content = content || comment.content;
    
    await comment.save();
    res.json({ message: 'Comment updated', comment });
  } catch (error) {
    res.status(500).json({ message: 'Error updating comment', error: error.message });
  }
});

// Delete Comment
router.delete('/:commentId', authMiddleware, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }
    
    if (comment.author.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    // Remove comment from post
    await Post.findByIdAndUpdate(comment.post, {
      $pull: { comments: comment._id }
    });
    
    await Comment.findByIdAndDelete(req.params.commentId);
    res.json({ message: 'Comment deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting comment', error: error.message });
  }
});

// Like Comment
router.post('/:commentId/like', authMiddleware, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }
    
    if (!comment.likes.includes(req.userId)) {
      comment.likes.push(req.userId);
      await comment.save();
    }
    
    res.json({ message: 'Comment liked', comment });
  } catch (error) {
    res.status(500).json({ message: 'Error liking comment', error: error.message });
  }
});

// Unlike Comment
router.post('/:commentId/unlike', authMiddleware, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }
    
    comment.likes = comment.likes.filter(id => id.toString() !== req.userId.toString());
    await comment.save();
    
    res.json({ message: 'Comment unliked', comment });
  } catch (error) {
    res.status(500).json({ message: 'Error unliking comment', error: error.message });
  }
});

module.exports = router;