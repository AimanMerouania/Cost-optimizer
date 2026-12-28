<div align="center">
  <img src="https://img.shields.io/badge/Spring_Boot-F2F4F9?style=for-the-badge&logo=spring-boot" alt="Spring Boot" />
  <img src="https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind" />
</div>

<h1 align="center">🚜 Rivulis Cost Optimizer</h1>

<p align="center">
  <strong>Solution Digitale Agricole Intégrée</strong><br>
  <em>Optimisation de la rentabilité, suivi des coûts et gestion d'exploitation (PFE)</em>
</p>

---

## 🌟 À Propos du Projet

**Rivulis Cost Optimizer** est une plateforme Full Stack métier destinée aux exploitants agricoles modernes. L'objectif est d'offrir une vision à 360° sur la rentabilité des parcelles agricoles via le suivi granulaire des intrants (eau, engrais), de la main-d'œuvre et de la production.

Ce projet a été développé en tant que **Projet de Fin d'Études (PFE)** avec des exigences de qualité d'architecture logicielle (architecture en couches : contrôleurs, services, repositories) et d'expérience utilisateur (UX/UI).

## 📸 Aperçu de l'Application

*Captures réalisées avec des données d'exemple.*

### Tableau de Bord & ROI
Une vue globale sur les métriques clés de l'exploitation, avec un calcul automatisé du Retour sur Investissement (ROI) par parcelle.
<p align="center">
  <img src=".github/assets/screen_dashboard.png" alt="Dashboard" width="800">
</p>

### Analyse de rentabilité
Comparaison des coûts et des revenus par culture, avec export PDF et Excel.
<p align="center">
  <img src=".github/assets/screen_analyse.png" alt="Analyse de rentabilité" width="800">
</p>

### Gestion Avancée de l'Irrigation & Cartographie
Suivi géographique et quantitatif des ressources hydriques avec intégration de cartes (OpenStreetMap/Leaflet).
<p align="center">
  <img src=".github/assets/screen_irrigation.png" alt="Irrigation Module" width="800">
</p>

## ✨ Fonctionnalités Clés

- 🗺️ **Cartographie Interactive** : Visualisation spatiale des parcelles et cultures via GPS.
- 💰 **Calculateur de ROI** : Algorithmes d'agrégation des coûts (fixes, variables, main-d'œuvre) vs revenus des récoltes.
- 👥 **Module RH & Contrats** : Gestion de la paie, des contrats (Saisonnier, CDI) et des spécificités sociales (CNSS).
- 📦 **Inventaire Proactif** : Gestion des stocks d'intrants avec alertes de péremption.
- 🔐 **API sécurisée** : Backend Java / Spring Boot avec authentification JWT et droits distincts pour l'administrateur et les autres comptes.

## 🏗️ Architecture Technique

<p align="center">
  <img src=".github/assets/diagramme_architecture.png" alt="Architecture" width="700">
</p>

### Stack Backend ⚙️
- **Java 17 / Spring Boot 3**
- **Spring Security (JWT)** pour l'authentification et les habilitations.
- **Spring Data JPA / Hibernate** pour la persistance ORM.
- **PostgreSQL** pour la gestion de base de données relationnelle.

### Stack Frontend 🎨
- **React 19 / Vite** pour des performances optimales.
- **TypeScript** pour la sécurité du code métier client.
- **Tailwind CSS & Framer Motion** pour une interface moderne et fluide.
- **React Context** et **TanStack Query** pour l'état et les données.

## 🚀 Démarrage Rapide (Quick Start)

### Prérequis
- `Node.js` (v20.19+)
- `Java JDK 17+`
- `PostgreSQL` (En local ou via Docker)
- `Maven`

### 1. Configuration
```bash
cp .env.example .env
```
Remplir ensuite `POSTGRES_PASSWORD`, `JWT_SECRET`, `ADMIN_EMAIL` et `ADMIN_PASSWORD` dans `.env`. Le compte administrateur est créé au premier démarrage.

### 2. Base de données
```bash
docker compose up -d db
```

### 3. Backend (API)
```bash
cd backend
mvn spring-boot:run
```
L'API sera disponible sur `http://localhost:8081/api`.

### 4. Frontend (Web)
```bash
cd frontend
npm ci
npm run dev
```
L'interface sera disponible sur `http://localhost:5173`.

## ✅ Tests
```bash
# Backend : tests unitaires, puis tests d'intégration avec PostgreSQL (Docker doit être lancé)
cd backend
mvn test
```

```bash
# Interface : tests Playwright, avec la base, le backend et le frontend démarrés
# ADMIN_EMAIL et ADMIN_PASSWORD doivent avoir les mêmes valeurs que dans .env
cd frontend
npx playwright install chromium
ADMIN_EMAIL=... ADMIN_PASSWORD=... npx playwright test
```
À chaque envoi sur GitHub, le workflow `Tests` lance les tests du backend et construit le frontend.

---

<p align="center">
  Développé avec ❤️ par <a href="https://github.com/AimanMerouania">Aiman Merouania</a> dans le cadre d'un M2 Full Stack Engineering.
</p>
