const Project = require('../models/Project');
const User = require('../models/User');
const Task = require('../models/Task');
const { ProjectMember } = require('../models');
const { Op } = require('sequelize');
const logger = require('../utils/logger');

// Get all projects for the current user
exports.getAllProjects = async (req, res) => {
  try {
    const { status, search, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    
    if (status) {
      whereClause.status = status;
    }

    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } }
      ];
    }

    // Get projects where user is owner or member
    const projectIds = await ProjectMember.findAll({
      where: { user_id: req.userId },
      attributes: ['project_id']
    });

    const memberProjectIds = projectIds.map(pm => pm.project_id);

    whereClause[Op.or] = [
      { owner_id: req.userId },
      { id: { [Op.in]: memberProjectIds } }
    ];

    const { count, rows: projects } = await Project.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['created_at', 'DESC']],
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'first_name', 'last_name', 'email', 'avatar_url']
        }
      ]
    });

    // Get task counts for each project
    const projectsWithStats = await Promise.all(
      projects.map(async (project) => {
        const taskCount = await Task.count({ where: { project_id: project.id } });
        const completedTasks = await Task.count({ 
          where: { project_id: project.id, status: 'done' } 
        });
        const memberCount = await ProjectMember.count({ where: { project_id: project.id } });
        
        return {
          ...project.toJSON(),
          taskCount,
          completedTasks,
          memberCount,
          progress: taskCount > 0 ? Math.round((completedTasks / taskCount) * 100) : 0
        };
      })
    );

    res.json({
      projects: projectsWithStats,
      pagination: {
        total: count,
        page: parseInt(page),
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    logger.error('Get projects error:', error);
    res.status(500).json({ message: 'Error fetching projects', error: error.message });
  }
};

// Create a new project
exports.createProject = async (req, res) => {
  try {
    const { name, description, status, start_date, end_date, budget, color } = req.body;

    const project = await Project.create({
      name,
      description,
      status: status || 'active',
      start_date,
      end_date,
      budget,
      color: color || '#3B82F6',
      owner_id: req.userId
    });

    // Add creator as project member
    await ProjectMember.create({
      project_id: project.id,
      user_id: req.userId,
      role: 'owner'
    });

    // Emit socket event
    const io = req.app.get('io');
    io.emit('project_created', { project });

    logger.info(`Project created: ${project.id} by user ${req.userId}`);

    res.status(201).json({ project });
  } catch (error) {
    logger.error('Create project error:', error);
    res.status(500).json({ message: 'Error creating project', error: error.message });
  }
};

// Get project by ID
exports.getProjectById = async (req, res) => {
  try {
    const { id } = req.params;

    const project = await Project.findByPk(id, {
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'first_name', 'last_name', 'email', 'avatar_url']
        }
      ]
    });

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user has access
    const isMember = await ProjectMember.findOne({
      where: { project_id: id, user_id: req.userId }
    });

    if (!isMember && project.owner_id !== req.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Get project statistics
    const taskCount = await Task.count({ where: { project_id: id } });
    const completedTasks = await Task.count({ where: { project_id: id, status: 'done' } });
    const memberCount = await ProjectMember.count({ where: { project_id: id } });

    res.json({
      project: {
        ...project.toJSON(),
        taskCount,
        completedTasks,
        memberCount,
        progress: taskCount > 0 ? Math.round((completedTasks / taskCount) * 100) : 0
      }
    });
  } catch (error) {
    logger.error('Get project error:', error);
    res.status(500).json({ message: 'Error fetching project', error: error.message });
  }
};

// Update project
exports.updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const project = await Project.findByPk(id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user is owner or manager
    const member = await ProjectMember.findOne({
      where: { project_id: id, user_id: req.userId }
    });

    if (project.owner_id !== req.userId && (!member || !['owner', 'manager'].includes(member.role))) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }

    await project.update(updates);

    // Emit socket event
    const io = req.app.get('io');
    io.to(`project_${id}`).emit('project_updated', { project });

    logger.info(`Project updated: ${id} by user ${req.userId}`);

    res.json({ project });
  } catch (error) {
    logger.error('Update project error:', error);
    res.status(500).json({ message: 'Error updating project', error: error.message });
  }
};

// Delete project
exports.deleteProject = async (req, res) => {
  try {
    const { id } = req.params;

    const project = await Project.findByPk(id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Only owner can delete
    if (project.owner_id !== req.userId) {
      return res.status(403).json({ message: 'Only project owner can delete the project' });
    }

    await project.destroy();

    // Emit socket event
    const io = req.app.get('io');
    io.to(`project_${id}`).emit('project_deleted', { projectId: id });

    logger.info(`Project deleted: ${id} by user ${req.userId}`);

    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    logger.error('Delete project error:', error);
    res.status(500).json({ message: 'Error deleting project', error: error.message });
  }
};

// Get project members
exports.getProjectMembers = async (req, res) => {
  try {
    const { id } = req.params;

    const members = await ProjectMember.findAll({
      where: { project_id: id },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'first_name', 'last_name', 'email', 'avatar_url', 'role']
        }
      ]
    });

    res.json({ members });
  } catch (error) {
    logger.error('Get project members error:', error);
    res.status(500).json({ message: 'Error fetching members', error: error.message });
  }
};

// Add project member
exports.addProjectMember = async (req, res) => {
  try {
    const { id } = req.params;
    const { user_id, role } = req.body;

    // Check if project exists
    const project = await Project.findByPk(id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user has permission to add members
    const requesterMember = await ProjectMember.findOne({
      where: { project_id: id, user_id: req.userId }
    });

    if (project.owner_id !== req.userId && (!requesterMember || !['owner', 'manager'].includes(requesterMember.role))) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }

    // Check if user exists
    const user = await User.findByPk(user_id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if already a member
    const existingMember = await ProjectMember.findOne({
      where: { project_id: id, user_id }
    });

    if (existingMember) {
      return res.status(400).json({ message: 'User is already a member' });
    }

    const member = await ProjectMember.create({
      project_id: id,
      user_id,
      role: role || 'member'
    });

    // Emit socket event
    const io = req.app.get('io');
    io.to(`project_${id}`).emit('member_added', { member });

    logger.info(`Member added to project ${id}: user ${user_id}`);

    res.status(201).json({ member });
  } catch (error) {
    logger.error('Add project member error:', error);
    res.status(500).json({ message: 'Error adding member', error: error.message });
  }
};

// Remove project member
exports.removeProjectMember = async (req, res) => {
  try {
    const { id, userId } = req.params;

    const project = await Project.findByPk(id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check permissions
    const requesterMember = await ProjectMember.findOne({
      where: { project_id: id, user_id: req.userId }
    });

    if (project.owner_id !== req.userId && (!requesterMember || !['owner', 'manager'].includes(requesterMember.role))) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }

    // Can't remove owner
    if (project.owner_id === userId) {
      return res.status(400).json({ message: 'Cannot remove project owner' });
    }

    const member = await ProjectMember.findOne({
      where: { project_id: id, user_id: userId }
    });

    if (!member) {
      return res.status(404).json({ message: 'Member not found' });
    }

    await member.destroy();

    // Emit socket event
    const io = req.app.get('io');
    io.to(`project_${id}`).emit('member_removed', { userId });

    logger.info(`Member removed from project ${id}: user ${userId}`);

    res.json({ message: 'Member removed successfully' });
  } catch (error) {
    logger.error('Remove project member error:', error);
    res.status(500).json({ message: 'Error removing member', error: error.message });
  }
};

// Get project tasks
exports.getProjectTasks = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, priority, assigned_to } = req.query;

    const whereClause = { project_id: id };
    
    if (status) whereClause.status = status;
    if (priority) whereClause.priority = priority;
    if (assigned_to) whereClause.assigned_to = assigned_to;

    const tasks = await Task.findAll({
      where: whereClause,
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
      ],
      order: [['position', 'ASC'], ['created_at', 'DESC']]
    });

    res.json({ tasks });
  } catch (error) {
    logger.error('Get project tasks error:', error);
    res.status(500).json({ message: 'Error fetching tasks', error: error.message });
  }
};

// Get project statistics
exports.getProjectStats = async (req, res) => {
  try {
    const { id } = req.params;

    const totalTasks = await Task.count({ where: { project_id: id } });
    const completedTasks = await Task.count({ where: { project_id: id, status: 'done' } });
    const inProgressTasks = await Task.count({ where: { project_id: id, status: 'in_progress' } });
    const todoTasks = await Task.count({ where: { project_id: id, status: 'todo' } });

    const today = new Date();
    const overdueTasks = await Task.count({
      where: {
        project_id: id,
        status: { [Op.ne]: 'done' },
        due_date: { [Op.lt]: today }
      }
    });

    const memberCount = await ProjectMember.count({ where: { project_id: id } });

    res.json({
      stats: {
        totalTasks,
        completedTasks,
        inProgressTasks,
        todoTasks,
        overdueTasks,
        memberCount,
        progress: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
      }
    });
  } catch (error) {
    logger.error('Get project stats error:', error);
    res.status(500).json({ message: 'Error fetching statistics', error: error.message });
  }
};
