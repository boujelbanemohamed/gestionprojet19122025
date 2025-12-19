// dashboardRoutes.js
const express = require('express');
const router = express.Router();
const { authenticate } = require('../middlewares/auth');
const Project = require('../models/Project');
const Task = require('../models/Task');
const User = require('../models/User');
const { ProjectMember } = require('../models');
const { Op } = require('sequelize');
const { sequelize } = require('../config/database');

router.use(authenticate);

// Get dashboard statistics
router.get('/stats', async (req, res) => {
  try {
    // Get user's projects
    const projectIds = await ProjectMember.findAll({
      where: { user_id: req.userId },
      attributes: ['project_id']
    });
    
    const memberProjectIds = projectIds.map(pm => pm.project_id);
    
    const userProjects = await Project.findAll({
      where: {
        [Op.or]: [
          { owner_id: req.userId },
          { id: { [Op.in]: memberProjectIds } }
        ]
      }
    });
    
    const userProjectIds = userProjects.map(p => p.id);
    
    // Total active projects
    const totalProjects = await Project.count({
      where: {
        [Op.or]: [
          { owner_id: req.userId },
          { id: { [Op.in]: memberProjectIds } }
        ],
        status: 'active'
      }
    });
    
    // Total tasks
    const totalTasks = await Task.count({
      where: { project_id: { [Op.in]: userProjectIds } }
    });
    
    // Tasks by status
    const tasksByStatus = await Task.findAll({
      where: { project_id: { [Op.in]: userProjectIds } },
      attributes: [
        'status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['status'],
      raw: true
    });
    
    // My assigned tasks
    const myTasks = await Task.count({
      where: { assigned_to: req.userId }
    });
    
    const myTasksInProgress = await Task.count({
      where: { assigned_to: req.userId, status: 'in_progress' }
    });
    
    // Overdue tasks
    const today = new Date();
    const overdueTasks = await Task.count({
      where: {
        project_id: { [Op.in]: userProjectIds },
        status: { [Op.ne]: 'done' },
        due_date: { [Op.lt]: today }
      }
    });
    
    // Tasks due soon (next 7 days)
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    
    const tasksDueSoon = await Task.count({
      where: {
        project_id: { [Op.in]: userProjectIds },
        status: { [Op.ne]: 'done' },
        due_date: {
          [Op.between]: [today, nextWeek]
        }
      }
    });
    
    // Team members count
    const teamMembers = await User.count({
      where: { is_active: true }
    });
    
    // Recent activity
    const recentTasks = await Task.findAll({
      where: { project_id: { [Op.in]: userProjectIds } },
      limit: 10,
      order: [['updated_at', 'DESC']],
      include: [
        {
          model: User,
          as: 'assignee',
          attributes: ['id', 'first_name', 'last_name']
        },
        {
          model: Project,
          as: 'project',
          attributes: ['id', 'name']
        }
      ]
    });
    
    res.json({
      stats: {
        totalProjects,
        totalTasks,
        myTasks,
        myTasksInProgress,
        overdueTasks,
        tasksDueSoon,
        teamMembers,
        tasksByStatus: tasksByStatus.reduce((acc, item) => {
          acc[item.status] = parseInt(item.count);
          return acc;
        }, {
          todo: 0,
          in_progress: 0,
          review: 0,
          done: 0
        })
      },
      recentActivity: recentTasks
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ message: 'Error fetching dashboard stats', error: error.message });
  }
});

// Get project performance metrics
router.get('/projects/performance', async (req, res) => {
  try {
    const projectIds = await ProjectMember.findAll({
      where: { user_id: req.userId },
      attributes: ['project_id']
    });
    
    const memberProjectIds = projectIds.map(pm => pm.project_id);
    
    const projects = await Project.findAll({
      where: {
        [Op.or]: [
          { owner_id: req.userId },
          { id: { [Op.in]: memberProjectIds } }
        ],
        status: 'active'
      }
    });
    
    const performanceData = await Promise.all(
      projects.map(async (project) => {
        const totalTasks = await Task.count({ where: { project_id: project.id } });
        const completedTasks = await Task.count({ 
          where: { project_id: project.id, status: 'done' } 
        });
        
        const today = new Date();
        const overdueTasks = await Task.count({
          where: {
            project_id: project.id,
            status: { [Op.ne]: 'done' },
            due_date: { [Op.lt]: today }
          }
        });
        
        return {
          id: project.id,
          name: project.name,
          totalTasks,
          completedTasks,
          overdueTasks,
          progress: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
        };
      })
    );
    
    res.json({ projects: performanceData });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching project performance', error: error.message });
  }
});

module.exports = router;
