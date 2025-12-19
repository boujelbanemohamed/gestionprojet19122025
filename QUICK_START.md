# 🚀 Guide de Démarrage Rapide

## Application de Gestion de Projet - Full Stack

Cette application complète de gestion de projet a été développée avec :
- **Frontend** : React 18 + Tailwind CSS
- **Backend** : Node.js + Express + Sequelize
- **Base de données** : PostgreSQL 15
- **Infrastructure** : Docker + Docker Compose

---

## ⚡ Démarrage en 3 étapes

### 1️⃣ Prérequis
- Docker Desktop installé et en cours d'exécution
- Ports 2000, 6000 et 5432 disponibles

### 2️⃣ Démarrage
```bash
cd project-management-app
./start.sh
# ou
docker-compose up --build
```

### 3️⃣ Accès
- **Frontend** : http://localhost:2000
- **Backend** : http://localhost:6000
- **Health Check** : http://localhost:6000/health

---

## 👤 Comptes de Test

Tous les comptes ont le même mot de passe : `Password123!`

| Email | Rôle | Description |
|-------|------|-------------|
| admin@example.com | Admin | Accès complet |
| marie@example.com | Manager | Gestion de projets |
| thomas@example.com | Développeur | Membre d'équipe |
| sophie@example.com | Designer | Membre d'équipe |
| pierre@example.com | Développeur | Membre d'équipe |

---

## 📁 Structure du Projet

```
project-management-app/
├── backend/              # API Node.js + Express
│   ├── config/          # Configuration DB
│   ├── controllers/     # Logique métier
│   ├── models/          # Modèles Sequelize
│   ├── routes/          # Routes API
│   ├── middlewares/     # Auth, validation
│   ├── utils/           # Utilitaires
│   └── server.js        # Point d'entrée
│
├── frontend/            # Application React
│   ├── public/         # Fichiers statiques
│   └── src/
│       ├── components/ # Composants React
│       ├── context/    # Context API (Auth)
│       ├── services/   # API calls
│       └── App.js      # App principale
│
├── database/           # Scripts SQL
│   └── init.sql       # Initialisation + données demo
│
└── docker-compose.yml  # Configuration Docker
```

---

## 🎯 Fonctionnalités Principales

### ✅ Gestion de Projets
- Création, modification, suppression
- Attribution d'équipes
- Suivi de l'avancement
- Statistiques en temps réel

### ✅ Gestion de Tâches
- Kanban avec drag & drop
- Priorités et deadlines
- Attribution aux membres
- Commentaires et discussions
- Statuts personnalisables

### ✅ Collaboration
- Notifications en temps réel
- WebSocket pour mises à jour instantanées
- Système de permissions
- Mentions dans les commentaires

### ✅ Tableaux de Bord
- Vue d'ensemble des projets
- Statistiques de performance
- Tâches en retard
- Activité récente

---

## 🛠️ Commandes Utiles

### Gestion Docker
```bash
# Démarrer
docker-compose up -d

# Voir les logs
docker-compose logs -f
docker-compose logs -f backend

# Arrêter
docker-compose down

# Réinitialiser (avec suppression des données)
docker-compose down -v
docker-compose up --build

# État des conteneurs
docker-compose ps
```

### Accès aux conteneurs
```bash
# Backend shell
docker exec -it pm_backend sh

# Frontend shell
docker exec -it pm_frontend sh

# PostgreSQL
docker exec -it pm_postgres psql -U pmuser -d project_management
```

---

## 🔧 Développement dans Cursor

### Import du projet
1. Ouvrir Cursor
2. File > Open Folder
3. Sélectionner `project-management-app`

### Extensions recommandées
- ESLint
- Prettier
- Docker
- PostgreSQL
- Tailwind CSS IntelliSense

### Workflow de développement
1. Les modifications sont automatiquement rechargées (hot-reload)
2. Backend : nodemon redémarre automatiquement
3. Frontend : React hot-reload actif

### Débuggage
```bash
# Voir les logs en temps réel
docker-compose logs -f backend
docker-compose logs -f frontend

# Accéder à la DB
docker exec -it pm_postgres psql -U pmuser -d project_management
\dt              # Liste des tables
SELECT * FROM users;
```

---

## 📡 API Endpoints

### Authentification
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `GET /api/auth/me` - Utilisateur courant

### Projets
- `GET /api/projects` - Liste des projets
- `POST /api/projects` - Créer un projet
- `GET /api/projects/:id` - Détails
- `PUT /api/projects/:id` - Modifier
- `DELETE /api/projects/:id` - Supprimer

### Tâches
- `GET /api/tasks` - Liste des tâches
- `POST /api/tasks` - Créer une tâche
- `PUT /api/tasks/:id` - Modifier
- `DELETE /api/tasks/:id` - Supprimer

### Dashboard
- `GET /api/dashboard/stats` - Statistiques
- `GET /api/dashboard/projects/performance` - Performance

*Voir `API_TESTING.md` pour les exemples complets de requêtes curl*

---

## 🔐 Sécurité

- ✅ Authentification JWT avec expiration
- ✅ Hashing des mots de passe (bcrypt)
- ✅ Protection CORS
- ✅ Validation des données
- ✅ Protection contre les injections SQL (Sequelize)
- ✅ Headers sécurisés (Helmet)

---

## 📊 Base de Données

### Tables principales
- `users` - Utilisateurs
- `projects` - Projets
- `project_members` - Membres des projets
- `tasks` - Tâches
- `comments` - Commentaires
- `notifications` - Notifications
- `activity_logs` - Logs d'activité

### Schéma
Le schéma complet est défini dans `database/init.sql` avec :
- Relations entre tables
- Index pour les performances
- Triggers pour les timestamps
- Données de démonstration

---

## 🐛 Dépannage

### Le frontend ne démarre pas
```bash
docker-compose logs frontend
# Vérifier les erreurs npm
```

### Erreur de connexion à la DB
```bash
# Attendre que PostgreSQL démarre complètement
docker-compose logs postgres

# Réinitialiser si nécessaire
docker-compose down -v
docker-compose up --build
```

### Port déjà utilisé
```bash
# Trouver le processus utilisant le port
lsof -i :2000
lsof -i :6000

# Ou modifier les ports dans docker-compose.yml
```

---

## 📚 Documentation Complète

- `README.md` - Documentation principale
- `CURSOR_GUIDE.md` - Guide détaillé pour Cursor
- `API_TESTING.md` - Exemples de requêtes API

---

## 🎨 Personnalisation

### Couleurs du thème
Modifier `frontend/tailwind.config.js`

### Ajouter des fonctionnalités

**Backend** :
1. Créer un nouveau modèle dans `backend/models/`
2. Créer un contrôleur dans `backend/controllers/`
3. Ajouter des routes dans `backend/routes/`
4. Importer dans `server.js`

**Frontend** :
1. Créer un composant dans `frontend/src/components/`
2. Ajouter les appels API dans `frontend/src/services/api.js`
3. Intégrer dans l'App

---

## 🚀 Prochaines Étapes

### Fonctionnalités à ajouter
- [ ] Upload de fichiers
- [ ] Notifications par email
- [ ] Calendrier interactif
- [ ] Export PDF des rapports
- [ ] Mode sombre
- [ ] Recherche avancée
- [ ] Filtres sauvegardés
- [ ] 2FA (authentification à 2 facteurs)

### Optimisations
- [ ] Cache avec Redis
- [ ] Compression des images
- [ ] Code splitting
- [ ] Service Worker (PWA)

---

## 💡 Support

**Problème ?** Consultez :
1. Les logs : `docker-compose logs -f`
2. La documentation : README.md
3. Le guide API : API_TESTING.md

**Besoin d'aide ?**
- Vérifier l'état des conteneurs : `docker-compose ps`
- Réinitialiser : `docker-compose down -v && docker-compose up --build`

---

## ✨ Crédits

Application développée avec :
- React, Node.js, PostgreSQL
- Docker pour la containerisation
- Tailwind CSS pour le design
- Sequelize pour l'ORM

---

**Bon développement ! 🎉**
