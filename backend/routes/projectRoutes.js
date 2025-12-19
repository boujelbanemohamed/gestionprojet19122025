const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const { authenticate } = require('../middlewares/auth');

// All routes require authentication
router.use(authenticate);

router.get('/', projectController.getAllProjects);
router.post('/', projectController.createProject);
router.get('/:id', projectController.getProjectById);
router.put('/:id', projectController.updateProject);
router.delete('/:id', projectController.deleteProject);

// Project members
router.get('/:id/members', projectController.getProjectMembers);
router.post('/:id/members', projectController.addProjectMember);
router.delete('/:id/members/:userId', projectController.removeProjectMember);

// Project tasks
router.get('/:id/tasks', projectController.getProjectTasks);

// Project statistics
router.get('/:id/stats', projectController.getProjectStats);

module.exports = router;
