<div align="center">
  <img src="https://img.shields.io/badge/Spring_Boot-F2F4F9?style=for-the-badge&logo=spring-boot" alt="Spring Boot" />
  <img src="https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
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

Ce projet a été développé en tant que **Projet de Fin d'Études (PFE)** avec des exigences de qualité d'architecture logicielle (Clean Architecture) et d'expérience utilisateur (UX/UI).

## 📸 Aperçu de l'Application

### Tableau de Bord & ROI
Une vue globale sur les métriques clés de l'exploitation, avec un calcul automatisé du Retour sur Investissement (ROI) par parcelle.
<p align="center">
  <img src=".github/assets/screen_dashboard.png" alt="Dashboard" width="800">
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
- 📊 **Architecture Scalable** : Backend Java/Spring Boot robuste, prêt pour l'intégration de capteurs IoT (irrigation).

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
- **React 18 / Vite** pour des performances optimales.
- **TypeScript** pour la sécurité du code métier client.
- **Tailwind CSS & Framer Motion** pour une interface moderne et fluide.
- **Zustand / React Context** pour le state management.

## 🚀 Démarrage Rapide (Quick Start)

### Prérequis
- `Node.js` (v18+)
- `Java JDK 17+`
- `PostgreSQL` (En local ou via Docker)
- `Maven`

### 1. Base de données
```bash
# Via Docker-Compose
docker-compose up -d
```

### 2. Backend (API)
```bash
cd backend
mvn spring-boot:run
```
L'API sera disponible sur `http://localhost:8080/api`.

### 3. Frontend (Web)
```bash
cd frontend
npm install
npm run dev
```
L'interface sera disponible sur `http://localhost:5173`.

---

<p align="center">
  Développé avec ❤️ par <a href="https://github.com/AimanMerouania">Aiman Merouania</a> dans le cadre d'un M2 Full Stack Engineering.
</p>
