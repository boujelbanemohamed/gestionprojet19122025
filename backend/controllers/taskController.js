const Task = require('../models/Task');
const User = require('../models/User');
const Project = require('../models/Project');
const { Comment, Notification } = require('../models');
const { Op } = require('sequelize');
const logger = require('../utils/logger');

// Get all tasks (with filters)
exports.getAllTasks = async (req, res) => {
  try {
    const { status, priority, assigned_to, project_id, search, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    
    if (status) whereClause.status = status;
    if (priority) whereClause.priority = priority;
    if (assigned_to) whereClause.assigned_to = assigned_to;
    if (project_id) whereClause.project_id = project_id;
    
    if (search) {
      whereClause[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const { count, rows: tasks } = await Task.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      include: [
        {
          model: User,
          as: 'assignee',
          attributes: ['id', 'first_name', 'last_name', 'email', 'avatar_url']
        },
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'first_name', 'last_name']
        },
        {
          model: Project,
          as: 'project',
          attributes: ['id', 'name', 'color']
        }
      ],
      order: [['position', 'ASC'], ['created_at', 'DESC']]
    });

    res.json({
      tasks,
      pagination: {
        total: count,
        page: parseInt(page),
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    logger.error('Get tasks error:', error);
    res.status(500).json({ message: 'Error fetching tasks', error: error.message });
  }
};

// Create a new task
exports.createTask = async (req, res) => {
  try {
    const {
      project_id,
      title,
      description,
      status,
      priority,
      assigned_to,
      parent_task_id,
      due_date,
      estimated_hours
    } = req.body;

    // Verify project exists and user has access
    const project = await Project.findByPk(project_id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const task = await Task.create({
      project_id,
      title,
      description,
      status: status || 'todo',
      priority: priority || 'medium',
      assigned_to,
      created_by: req.userId,
      parent_task_id,
      due_date,
      estimated_hours
    });

    // Create notification for assigned user
    if (assigned_to && assigned_to !== req.userId) {
      await Notification.create({
        user_id: assigned_to,
        type: 'task_assigned',
        title: 'Nouvelle tâche assignée',
        content: `Vous avez été assigné à la tâche: ${title}`,
        link: `/tasks/${task.id}`
      });
    }

    // Emit socket event
    const io = req.app.get('io');
    io.to(`project_${project_id}`).emit('task_created', { task });

    logger.info(`Task created: ${task.id} by user ${req.userId}`);

    const createdTask = await Task.findByPk(task.id, {
      include: [
        {
          model: User,
          as: 'assignee',
          attributes: ['id', 'first_name', 'last_name', 'avatar_url']
        },
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'first_name', 'last_name']
        }
      ]
    });

    res.status(201).json({ task: createdTask });
  } catch (error) {
    logger.error('Create task error:', error);
    res.status(500).json({ message: 'Error creating task', error: error.message });
  }
};

// Get task by ID
exports.getTaskById = async (req, res) => {
  try {
    const { id } = req.params;

    const task = await Task.findByPk(id, {
      include: [
        {
          model: User,
          as: 'assignee',
          attributes: ['id', 'first_name', 'last_name', 'email', 'avatar_url']
        },
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'first_name', 'last_name']
        },
        {
          model: Project,
          as: 'project',
          attributes: ['id', 'name', 'color']
        }
      ]
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json({ task });
  } catch (error) {
    logger.error('Get task error:', error);
    res.status(500).json({ message: 'Error fetching task', error: error.message });
  }
};

// Update task
exports.updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const task = await Task.findByPk(id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const oldStatus = task.status;
    const oldAssignee = task.assigned_to;

    await task.update(updates);

    // Handle status change to done
    if (updates.status === 'done' && oldStatus !== 'done') {
      await task.update({ completed_at: new Date() });
    }

    // Create notification for new assignee
    if (updates.assigned_to && updates.assigned_to !== oldAssignee && updates.assigned_to !== req.userId) {
      await Notification.create({
        user_id: updates.assigned_to,
        type: 'task_assigned',
        title: 'Tâche assignée',
        content: `Vous avez été assigné à la tâche: ${task.title}`,
        link: `/tasks/${id}`
      });
    }

    // Create notification for status change
    if (updates.status && updates.status !== oldStatus && task.assigned_to && task.assigned_to !== req.userId) {
      const statusLabels = {
        todo: 'À faire',
        in_progress: 'En cours',
        review: 'En revue',
        done: 'Terminé'
      };
      
      await Notification.create({
        user_id: task.assigned_to,
        type: 'task_status_changed',
        title: 'Statut de tâche modifié',
        content: `Le statut de "${task.title}" a été changé en: ${statusLabels[updates.status]}`,
        link: `/tasks/${id}`
      });
    }

    // Emit socket event
    const io = req.app.get('io');
    io.to(`project_${task.project_id}`).emit('task_updated', { task });

    logger.info(`Task updated: ${id} by user ${req.userId}`);

    const updatedTask = await Task.findByPk(id, {
      include: [
        {
          model: User,
          as: 'assignee',
          attributes: ['id', 'first_name', 'last_name', 'avatar_url']
        },
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'first_name', 'last_name']
        }
      ]
    });

    res.json({ task: updatedTask });
  } catch (error) {
    logger.error('Update task error:', error);
    res.status(500).json({ message: 'Error updating task', error: error.message });
  }
};

// Delete task
exports.deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    const task = await Task.findByPk(id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check if user is creator or project owner
    const project = await Project.findByPk(task.project_id);
    
    if (task.created_by !== req.userId && project.owner_id !== req.userId) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }

    await task.destroy();

    // Emit socket event
    const io = req.app.get('io');
    io.to(`project_${task.project_id}`).emit('task_deleted', { taskId: id });

    logger.info(`Task deleted: ${id} by user ${req.userId}`);

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    logger.error('Delete task error:', error);
    res.status(500).json({ message: 'Error deleting task', error: error.message });
  }
};

// Get task comments
exports.getTaskComments = async (req, res) => {
  try {
    const { id } = req.params;

    const comments = await Comment.findAll({
      where: { task_id: id },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'first_name', 'last_name', 'avatar_url']
        }
      ],
      order: [['created_at', 'ASC']]
    });

    res.json({ comments });
  } catch (error) {
    logger.error('Get task comments error:', error);
    res.status(500).json({ message: 'Error fetching comments', error: error.message });
  }
};
