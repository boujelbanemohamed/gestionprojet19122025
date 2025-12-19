# 🔄 Changement des Ports

## Nouveaux Ports

| Service | Ancien Port | Nouveau Port |
|---------|-------------|--------------|
| Frontend | 3000 | **2000** |
| Backend | 5000 | **6000** |
| PostgreSQL | 5432 | 5432 (inchangé) |

---

## 🌐 URLs d'accès

- **Frontend** : http://localhost:2000
- **Backend API** : http://localhost:6000
- **Health Check** : http://localhost:6000/health
- **PostgreSQL** : localhost:5432

---

## ✅ Fichiers modifiés

Les ports ont été mis à jour dans tous les fichiers suivants :

### Configuration Docker
- ✅ `docker-compose.yml`
- ✅ `backend/Dockerfile`
- ✅ `frontend/Dockerfile`

### Variables d'environnement
- ✅ `backend/.env`
- ✅ `frontend/.env`

### Code source
- ✅ `backend/server.js`
- ✅ `frontend/src/services/api.js`

### Documentation
- ✅ `README.md`
- ✅ `QUICK_START.md`
- ✅ `CURSOR_GUIDE.md`
- ✅ `API_TESTING.md`
- ✅ `start.sh`

---

## 🚀 Pour appliquer les changements

```bash
# Arrêter les conteneurs existants
docker-compose down

# Redémarrer avec les nouveaux ports
docker-compose up --build

# Ou utiliser le script
./start.sh
```

---

## 🧪 Tester les nouveaux ports

### Frontend
```bash
curl http://localhost:2000
```

### Backend Health Check
```bash
curl http://localhost:6000/health
```

### Login API
```bash
curl -X POST http://localhost:6000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "Password123!"
  }'
```

---

## ⚠️ Notes importantes

1. **CORS** : Le backend accepte maintenant les requêtes depuis `http://localhost:2000`
2. **API URL** : Le frontend pointe vers `http://localhost:6000/api`
3. **WebSocket** : Les connexions WebSocket utilisent `http://localhost:6000`
4. **Proxy** : Si vous utilisez un proxy, pensez à le mettre à jour

---

## 🔧 Configuration personnalisée

Si vous souhaitez changer à nouveau les ports :

### Option 1 : Variables d'environnement
Modifiez directement dans `docker-compose.yml` :
```yaml
environment:
  PORT: VOTRE_PORT
  CORS_ORIGIN: http://localhost:VOTRE_PORT_FRONTEND
ports:
  - "VOTRE_PORT:VOTRE_PORT"
```

### Option 2 : Fichiers .env
Éditez `backend/.env` et `frontend/.env` puis reconstruisez :
```bash
docker-compose up --build
```

---

Tous les ports sont maintenant configurés sur **2000** (frontend) et **6000** (backend) ! 🎉
