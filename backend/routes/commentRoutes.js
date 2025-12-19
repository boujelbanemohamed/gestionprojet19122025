// commentRoutes.js
const express = require('express');
const router = express.Router();
const { Comment, Notification } = require('../models');
const User = require('../models/User');
const Task = require('../models/Task');
const { authenticate } = require('../middlewares/auth');
const logger = require('../utils/logger');

router.use(authenticate);

// Create comment
router.post('/', async (req, res) => {
  try {
    const { task_id, content } = req.body;
    
    const task = await Task.findByPk(task_id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    const comment = await Comment.create({
      task_id,
      user_id: req.userId,
      content
    });
    
    // Create notification for task assignee
    if (task.assigned_to && task.assigned_to !== req.userId) {
      await Notification.create({
        user_id: task.assigned_to,
        type: 'comment',
        title: 'Nouveau commentaire',
        content: `${req.user.first_name} a commenté sur "${task.title}"`,
        link: `/tasks/${task_id}`
      });
    }
    
    // Emit socket event
    const io = req.app.get('io');
    io.to(`project_${task.project_id}`).emit('comment_added', { comment });
    
    const createdComment = await Comment.findByPk(comment.id, {
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'first_name', 'last_name', 'avatar_url']
      }]
    });
    
    res.status(201).json({ comment: createdComment });
  } catch (error) {
    logger.error('Create comment error:', error);
    res.status(500).json({ message: 'Error creating comment', error: error.message });
  }
});

// Delete comment
router.delete('/:id', async (req, res) => {
  try {
    const comment = await Comment.findByPk(req.params.id);
    
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }
    
    if (comment.user_id !== req.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }
    
    await comment.destroy();
    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting comment', error: error.message });
  }
});

module.exports = router;
