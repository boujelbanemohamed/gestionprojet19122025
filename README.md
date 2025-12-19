# Application de Gestion de Projet

Une application complète de gestion de projet construite avec React, Node.js, PostgreSQL et Docker.

## 🚀 Fonctionnalités

### Gestion des Projets
- Création, modification et suppression de projets
- Attribution d'équipes et de membres aux projets
- Suivi de l'avancement avec statistiques en temps réel
- Vue d'ensemble avec indicateurs de performance

### Gestion des Tâches
- Création de tâches avec priorités et deadlines
- Attribution aux membres de l'équipe
- Statuts personnalisables (À faire, En cours, En revue, Terminé)
- Système de commentaires sur les tâches
- Drag & drop pour réorganiser les tâches
- Support des sous-tâches

### Collaboration
- Notifications en temps réel
- Commentaires avec mentions
- Mise à jour instantanée via WebSocket
- Système de permissions (Admin, Manager, Membre, Viewer)

### Tableaux de Bord
- Vue d'ensemble des projets actifs
- Statistiques de performance
- Tâches en retard et à venir
- Activité récente de l'équipe

## 🏗️ Architecture

### Stack Technique

**Frontend**
- React 18
- React Router v6
- Axios pour les appels API
- Socket.io-client pour le temps réel
- Tailwind CSS pour le styling
- Lucide React pour les icônes

**Backend**
- Node.js avec Express
- Sequelize ORM
- JWT pour l'authentification
- Socket.io pour WebSocket
- Winston pour les logs
- Bcrypt pour le hashing des mots de passe

**Base de données**
- PostgreSQL 15
- Relations optimisées avec index
- Triggers pour la mise à jour automatique des timestamps

**Infrastructure**
- Docker & Docker Compose
- Volumes persistants pour les données
- Network isolé pour la sécurité

## 📦 Installation et Démarrage

### Prérequis
- Docker et Docker Compose installés
- Ports 3000, 5000 et 5432 disponibles

### Démarrage rapide

1. **Cloner le projet**
```bash
cd project-management-app
```

2. **Configuration des variables d'environnement**

Backend (`backend/.env`):
```env
NODE_ENV=development
PORT=6000
DATABASE_URL=postgresql://pmuser:pmpassword@postgres:5432/project_management
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=7d
CORS_ORIGIN=http://localhost:2000
```

Frontend (`frontend/.env`):
```env
REACT_APP_API_URL=http://localhost:6000/api
REACT_APP_WS_URL=http://localhost:6000
```

3. **Démarrer l'application avec Docker**
```bash
docker-compose up --build
```

4. **Accéder à l'application**
- Frontend: http://localhost:2000
- Backend API: http://localhost:6000
- Base de données: localhost:5432

### Comptes de démonstration

L'application est livrée avec des comptes de test (mot de passe: `Password123!`):

- **Admin**: admin@example.com
- **Manager**: marie@example.com
- **Développeur**: thomas@example.com
- **Designer**: sophie@example.com
- **Développeur**: pierre@example.com

## 🔧 Développement

### Structure du projet
```
project-management-app/
├── backend/
│   ├── config/          # Configuration (DB, env)
│   ├── controllers/     # Logique métier
│   ├── models/          # Modèles Sequelize
│   ├── routes/          # Routes Express
│   ├── middlewares/     # Auth, validation, errors
│   ├── utils/           # Utilitaires
│   └── server.js        # Point d'entrée
├── frontend/
│   ├── public/          # Fichiers statiques
│   └── src/
│       ├── components/  # Composants React
│       ├── context/     # Context API
│       ├── services/    # API calls
│       └── App.js       # Composant principal
├── database/
│   └── init.sql         # Script d'initialisation
└── docker-compose.yml   # Configuration Docker
```

### Commandes utiles

**Arrêter l'application**
```bash
docker-compose down
```

**Voir les logs**
```bash
docker-compose logs -f
docker-compose logs -f backend
docker-compose logs -f frontend
```

**Reconstruire les images**
```bash
docker-compose up --build
```

**Réinitialiser la base de données**
```bash
docker-compose down -v
docker-compose up --build
```

**Accéder au conteneur**
```bash
docker exec -it pm_backend sh
docker exec -it pm_frontend sh
docker exec -it pm_postgres psql -U pmuser -d project_management
```

## 📚 API Documentation

### Authentification
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `GET /api/auth/me` - Utilisateur courant
- `POST /api/auth/logout` - Déconnexion

### Projets
- `GET /api/projects` - Liste des projets
- `POST /api/projects` - Créer un projet
- `GET /api/projects/:id` - Détails d'un projet
- `PUT /api/projects/:id` - Modifier un projet
- `DELETE /api/projects/:id` - Supprimer un projet
- `GET /api/projects/:id/members` - Membres du projet
- `POST /api/projects/:id/members` - Ajouter un membre
- `GET /api/projects/:id/tasks` - Tâches du projet

### Tâches
- `GET /api/tasks` - Liste des tâches
- `POST /api/tasks` - Créer une tâche
- `GET /api/tasks/:id` - Détails d'une tâche
- `PUT /api/tasks/:id` - Modifier une tâche
- `DELETE /api/tasks/:id` - Supprimer une tâche
- `GET /api/tasks/:id/comments` - Commentaires d'une tâche

### Dashboard
- `GET /api/dashboard/stats` - Statistiques globales
- `GET /api/dashboard/projects/performance` - Performance des projets

### Notifications
- `GET /api/notifications` - Liste des notifications
- `PUT /api/notifications/:id/read` - Marquer comme lu
- `PUT /api/notifications/mark-all-read` - Tout marquer comme lu

## 🔐 Sécurité

- Authentification JWT avec expiration
- Hashing des mots de passe avec bcrypt
- Protection CORS configurée
- Rate limiting sur les endpoints sensibles
- Validation des données côté serveur
- Protection contre les injections SQL (Sequelize ORM)
- Headers de sécurité avec Helmet

## 📊 Base de données

### Tables principales
- `users` - Utilisateurs et authentification
- `projects` - Projets
- `project_members` - Membres des projets
- `tasks` - Tâches
- `comments` - Commentaires
- `notifications` - Notifications
- `activity_logs` - Logs d'activité

## 🎨 Personnalisation

### Changer les couleurs
Modifier `frontend/tailwind.config.js` pour personnaliser le thème.

### Ajouter des fonctionnalités
1. Backend: Créer un nouveau contrôleur et route
2. Frontend: Créer un nouveau composant et l'intégrer
3. Base de données: Ajouter des migrations si nécessaire

## 🐛 Dépannage

### Le frontend ne se connecte pas au backend
- Vérifier que les variables d'environnement sont correctes
- Vérifier que les conteneurs sont tous démarrés: `docker-compose ps`
- Vérifier les logs: `docker-compose logs backend`

### Erreur de connexion à la base de données
- Attendre que PostgreSQL soit complètement démarré (healthcheck)
- Vérifier les credentials dans `docker-compose.yml`
- Réinitialiser les volumes: `docker-compose down -v`

### Les modifications ne sont pas prises en compte
- Le hot-reload devrait fonctionner automatiquement
- Forcer un rebuild: `docker-compose up --build`

## 📝 Licence

MIT License

## 👥 Contribution

Les contributions sont les bienvenues ! N'hésitez pas à ouvrir une issue ou un pull request.

## 📞 Support

Pour toute question ou problème, ouvrez une issue sur GitHub.
