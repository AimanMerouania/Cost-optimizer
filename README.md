# Rivulis Cost Optimizer 🚜💨

**Rivulis Cost Optimizer** est une solution digitale de pointe conçue pour les exploitants agricoles modernes. Elle permet d'optimiser la rentabilité des parcelles grâce à un suivi précis des intrants, de l'irrigation et de la main-d'œuvre, avec un focus spécifique sur le marché marocain.

---

## ✨ Fonctionnalités Clés

### 🗺️ Cartographie & GPS (Nouveauté !)
- **Visualisation Interactive** : Dessinez et visualisez vos parcelles sur une carte satellite OpenStreetMap/Leaflet.
- **Gestion Spatiale** : Suivez vos cultures directement dans leur contexte géographique réel.

### 🔍 Recherche & Filtres Intelligents
- **Cultures** : Recherche par nom/variété, filtrage par statut et tri par surface/coût.
- **Coûts** : Filtrage multicritères (catégories, dates) avec calcul de sous-total dynamique.
- **Inventaire** : Alertes automatiques pour les stocks bas et produits expirants.

### 💼 Module Métier "Premium"
- **Main-d'œuvre** : Gestion complète des contrats (Saisonnier, CDD, CDI) avec calcul des charges sociales (CNSS).
- **Paramètres Personnalisés** : Configurez vos taux de charges, salaires journaliers et budgets annuels pour une précision maximale.

### 📊 Analyse de Rentabilité
- **Tableau de Bord** : KPI en temps réel et analyse du ROI (Retour sur Investissement) par culture.

---

## 🛠️ Structure du Projet

- `backend/` : API Spring Boot robuste (Java 17+, PostgreSQL).
- `frontend/` : Interface utilisateur fluide (React 18, Vite, Framer Motion, Tailwind CSS).

---

## 🚀 Démarrage Rapide

### 1. Pré-requis
- **Node.js** (v18+)
- **JDK 17**
- **PostgreSQL** (Port 5432, User/Pass: `postgres`/`postgres`)
- Base de données : `rivulis_cost_optimizer`

### 2. Installation & Lancement

```bash
# Lancement de la base de données (si Docker installé)
docker-compose up -d

# Lancer le Backend
cd backend
mvn spring-boot:run

# Lancer le Frontend
cd frontend
npm install
npm run dev
```

Accédez à l'application via [http://localhost:5173](http://localhost:5173).

---

## 📄 Documentation Technique
Retrouvez les diagrammes (Classe, Séquence, Gantt) et l'architecture détaillée dans [diagrammes-techniques.md](./brain/5ae207c7-8c54-4949-b9f8-61565b1f7e45/diagrammes-techniques.md).
