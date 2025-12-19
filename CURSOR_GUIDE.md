# Guide d'utilisation dans Cursor

## 🎯 Import du projet dans Cursor

### Étape 1 : Ouvrir le projet
1. Ouvrez Cursor
2. File > Open Folder
3. Sélectionnez le dossier `project-management-app`

### Étape 2 : Configuration recommandée

#### Extensions VSCode recommandées
- ESLint
- Prettier
- Docker
- PostgreSQL
- Tailwind CSS IntelliSense
- ES7+ React/Redux/React-Native snippets

#### Settings.json recommandés
```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "tailwindCSS.experimental.classRegex": [
    ["className\\s*=\\s*['\"`]([^'\"`]*)['\"`]", "['\"`]([^'\"`]*)['\"`]"]
  ]
}
```

## 🚀 Démarrage du projet

### Option 1 : Avec Docker (Recommandé)

Dans le terminal de Cursor :
```bash
# Démarrer tous les services
docker-compose up --build

# En mode détaché (background)
docker-compose up -d --build

# Voir les logs
docker-compose logs -f

# Arrêter
docker-compose down
```

### Option 2 : Développement local

**Backend :**
```bash
cd backend
npm install
npm run dev
```

**Frontend :**
```bash
cd frontend
npm install
npm start
```

**Base de données :**
Créer manuellement la base PostgreSQL et exécuter `database/init.sql`

## 🔧 Développement

### Structure pour le développement

```
Workspace recommandé dans Cursor :
├── Terminal 1: docker-compose logs -f backend
├── Terminal 2: docker-compose logs -f frontend
├── Terminal 3: commandes manuelles
└── Éditeur: fichiers de code
```

### Workflow de développement

1. **Modifier le code**
   - Les modifications sont automatiquement rechargées (hot-reload)
   - Backend : nodemon redémarre le serveur
   - Frontend : React hot-reload

2. **Tester les endpoints API**
   - Utiliser l'extension REST Client de Cursor
   - Ou Postman/Insomnia
   - Health check: http://localhost:6000/health

3. **Débugger**
   - Backend : Ajouter des `console.log()` ou utiliser le debugger Node
   - Frontend : Utiliser React DevTools
   - Database : `docker exec -it pm_postgres psql -U pmuser -d project_management`

### Commandes utiles dans Cursor

```bash
# Reconstruire après modification du Dockerfile
docker-compose up --build

# Voir les logs d'un service spécifique
docker-compose logs -f [backend|frontend|postgres]

# Exécuter une commande dans un conteneur
docker exec -it pm_backend npm install nouvelle-package
docker exec -it pm_frontend npm install nouvelle-package

# Accéder au shell d'un conteneur
docker exec -it pm_backend sh
docker exec -it pm_postgres psql -U pmuser -d project_management

# Réinitialiser la base de données
docker-compose down -v
docker-compose up --build

# Voir l'état des conteneurs
docker-compose ps

# Voir l'utilisation des ressources
docker stats
```

## 🎨 Développement Frontend

### Ajouter un nouveau composant

```javascript
// frontend/src/components/MonComposant.js
import React from 'react';

const MonComposant = () => {
  return (
    <div className="p-4">
      Mon composant
    </div>
  );
};

export default MonComposant;
```

### Ajouter un appel API

```javascript
// Dans frontend/src/services/api.js
export const monAPI = {
  getItems: () => api.get('/items'),
  createItem: (data) => api.post('/items', data)
};

// Dans le composant
import { monAPI } from '../services/api';

const data = await monAPI.getItems();
```

### Utiliser le contexte Auth

```javascript
import { useAuth } from '../context/AuthContext';

const MonComposant = () => {
  const { user, isAuthenticated, logout } = useAuth();
  
  return (
    <div>
      {isAuthenticated && <p>Bonjour {user.first_name}</p>}
    </div>
  );
};
```

## 🔙 Développement Backend

### Ajouter une nouvelle route

```javascript
// backend/routes/monRoute.js
const express = require('express');
const router = express.Router();
const { authenticate } = require('../middlewares/auth');

router.get('/', authenticate, async (req, res) => {
  try {
    // Logique ici
    res.json({ message: 'Success' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

// Dans server.js
const monRoute = require('./routes/monRoute');
app.use('/api/mon-endpoint', monRoute);
```

### Créer un nouveau modèle

```javascript
// backend/models/MonModele.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const MonModele = sequelize.define('MonModele', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  nom: {
    type: DataTypes.STRING,
    allowNull: false
  }
}, {
  tableName: 'mon_modele',
  timestamps: true,
  underscored: true
});

module.exports = MonModele;
```

## 🗄️ Gestion de la base de données

### Accéder à PostgreSQL

```bash
# Via Docker
docker exec -it pm_postgres psql -U pmuser -d project_management

# Commandes PostgreSQL utiles
\dt              # Liste des tables
\d users         # Structure de la table users
\d+ users        # Structure détaillée
SELECT * FROM users LIMIT 5;
\q               # Quitter
```

### Ajouter une migration

1. Modifier `database/init.sql`
2. Réinitialiser la base :
```bash
docker-compose down -v
docker-compose up --build
```

## 🐛 Debugging dans Cursor

### Backend Debugging

1. Ajouter des breakpoints dans Cursor
2. Configuration de debug (`.vscode/launch.json`) :

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "attach",
      "name": "Docker: Attach to Node",
      "port": 9229,
      "address": "localhost",
      "localRoot": "${workspaceFolder}/backend",
      "remoteRoot": "/app",
      "protocol": "inspector"
    }
  ]
}
```

### Frontend Debugging

- Utiliser les React DevTools
- Console du navigateur
- Breakpoints dans Cursor avec Chrome debugger

## 📝 Tests

### Tester manuellement

1. **Authentification**
```bash
curl -X POST http://localhost:6000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"Password123!"}'
```

2. **Projets** (avec token)
```bash
curl -X GET http://localhost:6000/api/projects \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Ajouter des tests automatisés

Backend :
```bash
cd backend
npm test
```

Frontend :
```bash
cd frontend
npm test
```

## 🚢 Déploiement

### Build pour production

```bash
# Frontend
cd frontend
npm run build

# Backend
cd backend
npm start
```

### Variables d'environnement en production

- Changer `JWT_SECRET` avec une vraie clé secrète
- Configurer les SMTP pour les emails
- Utiliser une base de données PostgreSQL de production
- Configurer les CORS pour votre domaine

## 💡 Astuces Cursor

### Utiliser Cursor AI

1. **Complétion de code** : Ctrl+Space
2. **Chat AI** : Cmd/Ctrl+K
3. **Expliquer le code** : Sélectionner + Cmd/Ctrl+L
4. **Générer des tests** : Demander à Cursor AI
5. **Refactoring** : Sélectionner le code et demander des améliorations

### Snippets utiles

React composant :
```
rfc + Tab
```

API endpoint :
```
api + Tab
```

## 🔗 Ressources

- Documentation React : https://react.dev
- Documentation Express : https://expressjs.com
- Documentation Sequelize : https://sequelize.org
- Documentation PostgreSQL : https://www.postgresql.org/docs/
- Documentation Docker : https://docs.docker.com

## ⚡ Performance

### Optimisations recommandées

1. **Backend**
   - Ajouter du caching avec Redis
   - Optimiser les requêtes SQL
   - Pagination sur tous les endpoints

2. **Frontend**
   - Code splitting
   - Lazy loading des composants
   - Optimiser les images

3. **Database**
   - Ajouter des index sur les colonnes fréquemment recherchées
   - Utiliser des vues matérialisées pour les statistiques

## 🎓 Prochaines étapes

1. **Ajouter des fonctionnalités**
   - Upload de fichiers
   - Notifications par email
   - Calendrier avec événements
   - Rapports exportables (PDF)

2. **Améliorer l'UI**
   - Mode sombre
   - Thèmes personnalisables
   - Animations

3. **Sécurité avancée**
   - 2FA (authentification à deux facteurs)
   - Logs d'audit détaillés
   - Rate limiting plus strict

Bon développement dans Cursor ! 🚀
