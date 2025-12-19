#!/bin/bash

# Script de démarrage rapide pour l'application de gestion de projet

echo "🚀 Démarrage de l'application de gestion de projet..."
echo ""

# Vérifier si Docker est installé
if ! command -v docker &> /dev/null; then
    echo "❌ Docker n'est pas installé. Veuillez installer Docker et Docker Compose."
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose n'est pas installé. Veuillez installer Docker Compose."
    exit 1
fi

echo "✅ Docker et Docker Compose sont installés"
echo ""

# Arrêter les conteneurs existants
echo "🛑 Arrêt des conteneurs existants..."
docker-compose down

echo ""
echo "🔨 Construction et démarrage des conteneurs..."
docker-compose up --build -d

echo ""
echo "⏳ Attente du démarrage des services..."
sleep 10

# Vérifier l'état des conteneurs
echo ""
echo "📊 État des services:"
docker-compose ps

echo ""
echo "✅ Application démarrée avec succès!"
echo ""
echo "📍 URLs d'accès:"
echo "   - Frontend: http://localhost:2000"
echo "   - Backend API: http://localhost:6000"
echo "   - Health Check: http://localhost:6000/health"
echo ""
echo "👤 Comptes de test (mot de passe: Password123!):"
echo "   - Admin: admin@example.com"
echo "   - Manager: marie@example.com"
echo "   - Développeur: thomas@example.com"
echo ""
echo "📝 Pour voir les logs:"
echo "   docker-compose logs -f"
echo ""
echo "🛑 Pour arrêter l'application:"
echo "   docker-compose down"
echo ""
