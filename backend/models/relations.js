const User = require('./User');
const Project = require('./Project');
const Task = require('./Task');
const { Comment, Notification, ProjectMember, ActivityLog } = require('./index');

// User - Project relations
User.hasMany(Project, { foreignKey: 'owner_id', as: 'ownedProjects' });
Project.belongsTo(User, { foreignKey: 'owner_id', as: 'owner' });

// Project - ProjectMember relations
Project.hasMany(ProjectMember, { foreignKey: 'project_id' });
ProjectMember.belongsTo(Project, { foreignKey: 'project_id' });

// User - ProjectMember relations
User.hasMany(ProjectMember, { foreignKey: 'user_id' });
ProjectMember.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Project - Task relations
Project.hasMany(Task, { foreignKey: 'project_id', as: 'tasks' });
Task.belongsTo(Project, { foreignKey: 'project_id', as: 'project' });

// User - Task relations (assigned)
User.hasMany(Task, { foreignKey: 'assigned_to', as: 'assignedTasks' });
Task.belongsTo(User, { foreignKey: 'assigned_to', as: 'assignee' });

// User - Task relations (created)
User.hasMany(Task, { foreignKey: 'created_by', as: 'createdTasks' });
Task.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

// Task - Task relations (subtasks)
Task.hasMany(Task, { foreignKey: 'parent_task_id', as: 'subtasks' });
Task.belongsTo(Task, { foreignKey: 'parent_task_id', as: 'parentTask' });

// Task - Comment relations
Task.hasMany(Comment, { foreignKey: 'task_id' });
Comment.belongsTo(Task, { foreignKey: 'task_id' });

// User - Comment relations
User.hasMany(Comment, { foreignKey: 'user_id' });
Comment.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// User - Notification relations
User.hasMany(Notification, { foreignKey: 'user_id' });
Notification.belongsTo(User, { foreignKey: 'user_id' });

// User - ActivityLog relations
User.hasMany(ActivityLog, { foreignKey: 'user_id' });
ActivityLog.belongsTo(User, { foreignKey: 'user_id' });

module.exports = {
  User,
  Project,
  Task,
  Comment,
  Notification,
  ProjectMember,
  ActivityLog
};
