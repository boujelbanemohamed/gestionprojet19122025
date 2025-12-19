import React, { useState, useEffect } from 'react';
import { Calendar, CheckSquare, Users, BarChart3, Plus, Menu, Search, Bell, LogOut, Settings, FolderKanban, LayoutGrid, AlertCircle, Mail, Clock, TrendingUp, Activity } from 'lucide-react';

// Mock data
const mockProjects = [
  { id: 1, name: 'Refonte Site Web', status: 'active', progress: 65, tasks: 12, members: 5 },
  { id: 2, name: 'Application Mobile', status: 'active', progress: 40, tasks: 18, members: 8 },
  { id: 3, name: 'Migration Cloud', status: 'active', progress: 85, tasks: 8, members: 4 },
];

const mockTasks = [
  { id: 1, title: 'Design Homepage', status: 'done', priority: 'high', project: 'Refonte Site Web', assignee: 'Marie D.', dueDate: '2024-12-20', completed: '2024-12-19' },
  { id: 2, title: 'API Integration', status: 'in-progress', priority: 'urgent', project: 'Application Mobile', assignee: 'Thomas L.', dueDate: '2024-12-22' },
  { id: 3, title: 'Database Setup', status: 'todo', priority: 'medium', project: 'Migration Cloud', assignee: 'Sophie M.', dueDate: '2024-12-15' },
  { id: 4, title: 'User Testing', status: 'in-progress', priority: 'low', project: 'Refonte Site Web', assignee: 'Pierre K.', dueDate: '2024-12-21' },
  { id: 5, title: 'Security Audit', status: 'todo', priority: 'high', project: 'Application Mobile', assignee: 'Marie D.', dueDate: '2024-12-10' },
];

const mockNotifications = [
  { id: 1, type: 'task', message: 'Thomas L. a complété la tâche "API Integration"', time: '5 min', read: false },
  { id: 2, type: 'deadline', message: 'Échéance dans 2 jours : Database Setup', time: '1h', read: false },
  { id: 3, type: 'comment', message: 'Sophie M. a commenté sur "Security Audit"', time: '3h', read: true },
  { id: 4, type: 'assignment', message: 'Vous avez été assigné à "User Testing"', time: '5h', read: true },
];

const mockTeamMembers = [
  { id: 1, name: 'Marie Dupont', role: 'Manager', tasks: 5, hoursPerWeek: 40, tasksCompleted: 12, tasksOnTime: 10, tasksLate: 2 },
  { id: 2, name: 'Thomas Laurent', role: 'Développeur', tasks: 8, hoursPerWeek: 40, tasksCompleted: 25, tasksOnTime: 23, tasksLate: 2 },
  { id: 3, name: 'Sophie Martin', role: 'Designer', tasks: 3, hoursPerWeek: 35, tasksCompleted: 18, tasksOnTime: 17, tasksLate: 1 },
  { id: 4, name: 'Pierre Kouassi', role: 'Développeur', tasks: 6, hoursPerWeek: 40, tasksCompleted: 15, tasksOnTime: 12, tasksLate: 3 },
];

const App = () => {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [showSidebar, setShowSidebar] = useState(true);
  const [tasks, setTasks] = useState(mockTasks);
  const [showNewTaskModal, setShowNewTaskModal] = useState(false);
  const [notifications, setNotifications] = useState(mockNotifications);
  const [showNotifPanel, setShowNotifPanel] = useState(false);

  const statusColors = {
    todo: 'bg-gray-200 text-gray-700',
    'in-progress': 'bg-blue-100 text-blue-700',
    done: 'bg-green-100 text-green-700',
    review: 'bg-yellow-100 text-yellow-700'
  };

  const priorityColors = {
    low: 'bg-gray-100 text-gray-600',
    medium: 'bg-blue-100 text-blue-600',
    high: 'bg-orange-100 text-orange-600',
    urgent: 'bg-red-100 text-red-600'
  };

  const statusLabels = {
    todo: 'À faire',
    'in-progress': 'En cours',
    done: 'Terminé',
    review: 'En revue'
  };

  const getLateTasks = () => {
    const today = new Date();
    return tasks.filter(task => {
      if (task.status === 'done') return false;
      const dueDate = new Date(task.dueDate);
      return dueDate < today;
    });
  };

  const calculatePerformance = (member) => {
    const total = member.tasksCompleted;
    if (total === 0) return 0;
    return Math.round((member.tasksOnTime / total) * 100);
  };

  const calculateWorkload = (member) => {
    const avgHoursPerTask = 8;
    const totalHoursNeeded = member.tasks * avgHoursPerTask;
    const availableHours = member.hoursPerWeek * 4;
    return Math.round((totalHoursNeeded / availableHours) * 100);
  };

  // Dashboard Page
  const DashboardPage = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">Tableau de bord</h1>
        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
          <Plus size={20} />
          Nouveau Projet
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Projets Actifs</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">12</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-lg">
              <FolderKanban className="text-blue-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Tâches en cours</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">48</p>
            </div>
            <div className="bg-yellow-100 p-3 rounded-lg">
              <CheckSquare className="text-yellow-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Membres d'équipe</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">24</p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <Users className="text-green-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Tâches en retard</p>
              <p className="text-2xl font-bold text-red-600 mt-1">{getLateTasks().length}</p>
            </div>
            <div className="bg-red-100 p-3 rounded-lg">
              <AlertCircle className="text-red-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">Projets Récents</h2>
        </div>
        <div className="p-6 space-y-4">
          {mockProjects.map(project => (
            <div key={project.id} className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold text-gray-800">{project.name}</h3>
                <span className="px-3 py-1 bg-green-100 text-green-700 text-sm rounded-full">Actif</span>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <span>{project.tasks} tâches</span>
                  <span>{project.members} membres</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${project.progress}%` }}></div>
                </div>
                <div className="text-sm text-gray-600">{project.progress}% complété</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // Projects Page
  const ProjectsPage = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">Projets</h1>
        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
          <Plus size={20} />
          Nouveau Projet
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {mockProjects.map(project => (
          <div key={project.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-shadow cursor-pointer">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">{project.name}</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Statut</span>
                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full">Actif</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Tâches</span>
                <span className="font-medium text-gray-800">{project.tasks}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Membres</span>
                <span className="font-medium text-gray-800">{project.members}</span>
              </div>
              <div className="pt-2">
                <div className="w-full bg-gray-200 rounded-full h-2 mb-1">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${project.progress}%` }}></div>
                </div>
                <div className="text-sm text-gray-600">{project.progress}% complété</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // Tasks Page
  const TasksPage = () => {
    const groupedTasks = {
      todo: tasks.filter(t => t.status === 'todo'),
      'in-progress': tasks.filter(t => t.status === 'in-progress'),
      done: tasks.filter(t => t.status === 'done'),
    };

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-800">Tâches</h1>
          <button 
            onClick={() => setShowNewTaskModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            <Plus size={20} />
            Nouvelle Tâche
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Object.entries(groupedTasks).map(([status, taskList]) => (
            <div key={status} className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-700">{statusLabels[status]}</h3>
                <span className="bg-gray-200 text-gray-600 px-2 py-1 rounded text-sm">{taskList.length}</span>
              </div>
              <div className="space-y-3">
                {taskList.map(task => (
                  <div key={task.id} className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 cursor-move hover:shadow-md transition-shadow">
                    <h4 className="font-medium text-gray-800 mb-2">{task.title}</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-1 rounded text-xs ${priorityColors[task.priority]}`}>
                          {task.priority.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">{task.project}</p>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">{task.assignee}</span>
                        <span className="text-gray-500">{task.dueDate}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Team Page
  const TeamPage = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">Équipe</h1>
        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
          <Plus size={20} />
          Inviter un membre
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6">
          <div className="space-y-4">
            {mockTeamMembers.map((member) => (
              <div key={member.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                    {member.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-800">{member.name}</h3>
                    <p className="text-sm text-gray-600">{member.role}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-600">{member.tasks} tâches actives</span>
                  <button className="text-gray-400 hover:text-gray-600">
                    <Settings size={20} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  // Calendar Page
  const CalendarPage = () => (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Calendrier</h1>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
        <div className="text-center py-20">
          <Calendar size={64} className="mx-auto text-gray-400 mb-4" />
          <h2 className="text-2xl font-semibold text-gray-600">Vue Calendrier</h2>
          <p className="text-gray-500 mt-2">Fonctionnalité en développement</p>
        </div>
      </div>
    </div>
  );

  // Reports Page
  const ReportsPage = () => {
    const lateTasks = getLateTasks();

    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-800">Rapports & Analytics</h1>

        {/* Late Tasks Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200 flex items-center gap-3">
            <AlertCircle className="text-red-600" size={24} />
            <h2 className="text-xl font-semibold text-gray-800">Tâches en Retard</h2>
            <span className="ml-auto bg-red-100 text-red-600 px-3 py-1 rounded-full font-semibold">
              {lateTasks.length}
            </span>
          </div>
          <div className="p-6">
            {lateTasks.length > 0 ? (
              <div className="space-y-3">
                {lateTasks.map(task => (
                  <div key={task.id} className="p-4 border border-red-200 bg-red-50 rounded-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-semibold text-gray-800">{task.title}</h4>
                        <p className="text-sm text-gray-600 mt-1">{task.project}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-600">Assigné à: {task.assignee}</p>
                        <p className="text-sm text-red-600 font-medium mt-1">Échéance: {task.dueDate}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">Aucune tâche en retard</p>
            )}
          </div>
        </div>

        {/* Team Performance Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200 flex items-center gap-3">
            <TrendingUp className="text-blue-600" size={24} />
            <h2 className="text-xl font-semibold text-gray-800">Performance de l'Équipe</h2>
          </div>
          <div className="p-6">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Membre</th>
                    <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">Tâches Actives</th>
                    <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">À faire</th>
                    <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">En cours</th>
                    <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">Terminées</th>
                    <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">Respect délais</th>
                    <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">Charge</th>
                  </tr>
                </thead>
                <tbody>
                  {mockTeamMembers.map(member => {
                    const performance = calculatePerformance(member);
                    const workload = calculateWorkload(member);
                    const todoTasks = tasks.filter(t => t.assignee === member.name.split(' ')[0] + ' ' + member.name.split(' ')[1][0] + '.' && t.status === 'todo').length;
                    const inProgressTasks = tasks.filter(t => t.assignee === member.name.split(' ')[0] + ' ' + member.name.split(' ')[1][0] + '.' && t.status === 'in-progress').length;
                    const doneTasks = tasks.filter(t => t.assignee === member.name.split(' ')[0] + ' ' + member.name.split(' ')[1][0] + '.' && t.status === 'done').length;

                    return (
                      <tr key={member.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                              {member.name.split(' ').map(n => n[0]).join('')}
                            </div>
                            <div>
                              <p className="font-medium text-gray-800">{member.name}</p>
                              <p className="text-xs text-gray-500">{member.role}</p>
                            </div>
                          </div>
                        </td>
                        <td className="text-center py-3 px-4">
                          <span className="font-semibold text-gray-800">{member.tasks}</span>
                        </td>
                        <td className="text-center py-3 px-4">
                          <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-sm">{todoTasks}</span>
                        </td>
                        <td className="text-center py-3 px-4">
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-sm">{inProgressTasks}</span>
                        </td>
                        <td className="text-center py-3 px-4">
                          <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-sm">{doneTasks}</span>
                        </td>
                        <td className="text-center py-3 px-4">
                          <div className="flex items-center justify-center gap-2">
                            <div className="w-16 bg-gray-200 rounded-full h-2">
                              <div 
                                className={`h-2 rounded-full ${performance >= 80 ? 'bg-green-500' : performance >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
                                style={{ width: `${performance}%` }}
                              ></div>
                            </div>
                            <span className="text-sm font-medium text-gray-700">{performance}%</span>
                          </div>
                        </td>
                        <td className="text-center py-3 px-4">
                          <div className="flex flex-col items-center gap-1">
                            <div className="w-20 bg-gray-200 rounded-full h-2">
                              <div 
                                className={`h-2 rounded-full ${workload > 100 ? 'bg-red-500' : workload > 80 ? 'bg-yellow-500' : 'bg-green-500'}`}
                                style={{ width: `${Math.min(workload, 100)}%` }}
                              ></div>
                            </div>
                            <span className={`text-xs font-medium ${workload > 100 ? 'text-red-600' : workload > 80 ? 'text-yellow-600' : 'text-green-600'}`}>
                              {workload}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Workload Details */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200 flex items-center gap-3">
            <Activity className="text-purple-600" size={24} />
            <h2 className="text-xl font-semibold text-gray-800">Charge de Travail Mensuelle</h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {mockTeamMembers.map(member => {
                const workload = calculateWorkload(member);
                const availableHours = member.hoursPerWeek * 4;
                const usedHours = Math.round((workload / 100) * availableHours);
                const remainingHours = availableHours - usedHours;

                return (
                  <div key={member.id} className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold text-gray-800">{member.name}</h4>
                      <span className="text-sm text-gray-600">{member.hoursPerWeek}h/semaine</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Heures utilisées:</span>
                        <span className="font-medium text-gray-800">{usedHours}h / {availableHours}h</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Disponibilité:</span>
                        <span className={`font-medium ${remainingHours > 40 ? 'text-green-600' : remainingHours > 0 ? 'text-yellow-600' : 'text-red-600'}`}>
                          {remainingHours > 0 ? `${remainingHours}h disponibles` : 'Surchargé'}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3 mt-2">
                        <div 
                          className={`h-3 rounded-full ${workload > 100 ? 'bg-red-500' : workload > 80 ? 'bg-yellow-500' : 'bg-green-500'}`}
                          style={{ width: `${Math.min(workload, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Notifications Page
  const NotificationsPage = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">Notifications</h1>
        <button className="px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg">
          Tout marquer comme lu
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="divide-y divide-gray-200">
          {notifications.map(notif => (
            <div key={notif.id} className={`p-4 hover:bg-gray-50 cursor-pointer ${!notif.read ? 'bg-blue-50' : ''}`}>
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-lg ${notif.type === 'deadline' ? 'bg-red-100' : 'bg-blue-100'}`}>
                  {notif.type === 'deadline' ? <Clock className="text-red-600" size={20} /> : <Bell className="text-blue-600" size={20} />}
                </div>
                <div className="flex-1">
                  <p className="text-gray-800">{notif.message}</p>
                  <p className="text-sm text-gray-500 mt-1">{notif.time}</p>
                </div>
                {!notif.read && <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // Settings Page
  const SettingsPage = () => {
    const [emailNotifs, setEmailNotifs] = useState(true);
    const [inAppNotifs, setInAppNotifs] = useState(true);
    const [taskAssignmentNotifs, setTaskAssignmentNotifs] = useState(true);
    const [deadlineNotifs, setDeadlineNotifs] = useState(true);

    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-800">Paramètres</h1>

        {/* Email Settings */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200 flex items-center gap-3">
            <Mail className="text-blue-600" size={24} />
            <h2 className="text-xl font-semibold text-gray-800">Configuration Email</h2>
          </div>
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Serveur SMTP</label>
              <input type="text" defaultValue="smtp.gmail.com" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Port</label>
                <input type="number" defaultValue="587" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input type="email" defaultValue="notifications@projecthub.com" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              Sauvegarder
            </button>
          </div>
        </div>

        {/* Notification Preferences */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200 flex items-center gap-3">
            <Bell className="text-purple-600" size={24} />
            <h2 className="text-xl font-semibold text-gray-800">Préférences de Notifications</h2>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div>
                <h4 className="font-medium text-gray-800">Notifications par Email</h4>
                <p className="text-sm text-gray-600">Recevoir des notifications par email</p>
              </div>
              <button 
                onClick={() => setEmailNotifs(!emailNotifs)}
                className={`w-12 h-6 rounded-full transition-colors ${emailNotifs ? 'bg-blue-600' : 'bg-gray-300'}`}
              >
                <div className={`w-5 h-5 bg-white rounded-full transition-transform ${emailNotifs ? 'translate-x-6' : 'translate-x-1'}`}></div>
              </button>
            </div>

            <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div>
                <h4 className="font-medium text-gray-800">Notifications In-App</h4>
                <p className="text-sm text-gray-600">Recevoir des notifications dans l'application</p>
              </div>
              <button 
                onClick={() => setInAppNotifs(!inAppNotifs)}
                className={`w-12 h-6 rounded-full transition-colors ${inAppNotifs ? 'bg-blue-600' : 'bg-gray-300'}`}
              >
                <div className={`w-5 h-5 bg-white rounded-full transition-transform ${inAppNotifs ? 'translate-x-6' : 'translate-x-1'}`}></div>
              </button>
            </div>

            <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div>
                <h4 className="font-medium text-gray-800">Assignation de Tâches</h4>
                <p className="text-sm text-gray-600">Être notifié lors de l'assignation d'une tâche</p>
              </div>
              <button 
                onClick={() => setTaskAssignmentNotifs(!taskAssignmentNotifs)}
                className={`w-12 h-6 rounded-full transition-colors ${taskAssignmentNotifs ? 'bg-blue-600' : 'bg-gray-300'}`}
              >
                <div className={`w-5 h-5 bg-white rounded-full transition-transform ${taskAssignmentNotifs ? 'translate-x-6' : 'translate-x-1'}`}></div>
              </button>
            </div>

            <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div>
                <h4 className="font-medium text-gray-800">Rappels d'Échéance</h4>
                <p className="text-sm text-gray-600">Recevoir des rappels avant les échéances</p>
              </div>
              <button 
                onClick={() => setDeadlineNotifs(!deadlineNotifs)}
                className={`w-12 h-6 rounded-full transition-colors ${deadlineNotifs ? 'bg-blue-600' : 'bg-gray-300'}`}
              >
                <div className={`w-5 h-5 bg-white rounded-full transition-transform ${deadlineNotifs ? 'translate-x-6' : 'translate-x-1'}`}></div>
              </button>
            </div>
          </div>
        </div>

        {/* Work Hours Configuration */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200 flex items-center gap-3">
            <Clock className="text-green-600" size={24} />
            <h2 className="text-xl font-semibold text-gray-800">Heures de Travail</h2>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {mockTeamMembers.map(member => (
                <div key={member.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                      {member.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-800">{member.name}</h4>
                      <p className="text-sm text-gray-600">{member.role}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input 
                      type="number" 
                      defaultValue={member.hoursPerWeek}
                      className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-600">heures/semaine</span>
                  </div>
                </div>
              ))}
            </div>
            <button className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              Sauvegarder les modifications
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      {showSidebar && (
        <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-200">
            <h1 className="text-xl font-bold text-blue-600">ProjectHub</h1>
          </div>
          
          <nav className="flex-1 p-4 space-y-2">
            <button
              onClick={() => setCurrentPage('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                currentPage === 'dashboard' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <LayoutGrid size={20} />
              <span className="font-medium">Tableau de bord</span>
            </button>
            
            <button
              onClick={() => setCurrentPage('projects')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                currentPage === 'projects' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <FolderKanban size={20} />
              <span className="font-medium">Projets</span>
            </button>
            
            <button
              onClick={() => setCurrentPage('tasks')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                currentPage === 'tasks' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <CheckSquare size={20} />
              <span className="font-medium">Tâches</span>
            </button>
            
            <button
              onClick={() => setCurrentPage('team')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                currentPage === 'team' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Users size={20} />
              <span className="font-medium">Équipe</span>
            </button>
            
            <button
              onClick={() => setCurrentPage('calendar')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                currentPage === 'calendar' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Calendar size={20} />
              <span className="font-medium">Calendrier</span>
            </button>
            
            <button
              onClick={() => setCurrentPage('reports')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                currentPage === 'reports' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <BarChart3 size={20} />
              <span className="font-medium">Rapports</span>
            </button>

            <button
              onClick={() => setCurrentPage('notifications')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                currentPage === 'notifications' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Bell size={20} />
              <span className="font-medium">Notifications</span>
              {notifications.filter(n => !n.read).length > 0 && (
                <span className="ml-auto bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                  {notifications.filter(n => !n.read).length}
                </span>
              )}
            </button>

            <button
              onClick={() => setCurrentPage('settings')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                currentPage === 'settings' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Settings size={20} />
              <span className="font-medium">Paramètres</span>
            </button>
          </nav>

          <div className="p-4 border-t border-gray-200">
            <div className="flex items-center gap-3 px-4 py-3">
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                JD
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-800">John Doe</p>
                <p className="text-sm text-gray-600">Admin</p>
              </div>
              <button className="text-gray-400 hover:text-gray-600">
                <LogOut size={20} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setShowSidebar(!showSidebar)}
              className="text-gray-600 hover:text-gray-800"
            >
              <Menu size={24} />
            </button>
            
            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Rechercher..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <button 
                onClick={() => setShowNotifPanel(!showNotifPanel)}
                className="relative text-gray-600 hover:text-gray-800"
              >
                <Bell size={24} />
                {notifications.filter(n => !n.read).length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-white text-xs flex items-center justify-center">
                    {notifications.filter(n => !n.read).length}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-6">
          {currentPage === 'dashboard' && <DashboardPage />}
          {currentPage === 'projects' && <ProjectsPage />}
          {currentPage === 'tasks' && <TasksPage />}
          {currentPage === 'team' && <TeamPage />}
          {currentPage === 'calendar' && <CalendarPage />}
          {currentPage === 'reports' && <ReportsPage />}
          {currentPage === 'notifications' && <NotificationsPage />}
          {currentPage === 'settings' && <SettingsPage />}
        </div>
      </div>

      {/* Notification Panel */}
      {showNotifPanel && (
        <div className="fixed top-16 right-4 w-96 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="font-semibold text-gray-800">Notifications</h3>
            <button onClick={() => setShowNotifPanel(false)} className="text-gray-400 hover:text-gray-600">
              ×
            </button>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {notifications.slice(0, 5).map(notif => (
              <div key={notif.id} className={`p-4 border-b border-gray-100 hover:bg-gray-50 ${!notif.read ? 'bg-blue-50' : ''}`}>
                <p className="text-sm text-gray-800">{notif.message}</p>
                <p className="text-xs text-gray-500 mt-1">{notif.time}</p>
              </div>
            ))}
          </div>
          <div className="p-3 border-t border-gray-200">
            <button 
              onClick={() => setCurrentPage('notifications')}
              className="w-full text-center text-sm text-blue-600 hover:text-blue-700"
            >
              Voir toutes les notifications
            </button>
          </div>
        </div>
      )}

      {/* New Task Modal */}
      {showNewTaskModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Nouvelle Tâche</h2>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Titre de la tâche"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <textarea
                placeholder="Description"
                rows="3"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option>Sélectionner un projet</option>
                {mockProjects.map(p => <option key={p.id}>{p.name}</option>)}
              </select>
              <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option>Priorité</option>
                <option>Basse</option>
                <option>Moyenne</option>
                <option>Haute</option>
                <option>Urgente</option>
              </select>
              <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option>Assigner à</option>
                {mockTeamMembers.map(m => <option key={m.id}>{m.name}</option>)}
              </select>
              <input
                type="date"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="flex gap-3">
                <button
                  onClick={() => setShowNewTaskModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Annuler
                </button>
                <button
                  onClick={() => setShowNewTaskModal(false)}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Créer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;