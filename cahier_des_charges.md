# Cahier des Charges : Projet de Fin d'Études (PFE)
**Titre du Projet** : Rivulis Cost Optimizer - Plateforme d'Intelligence et de Gestion Financière Agricole.
**Auteur** : Aiman
**Cadre du Projet** : Projet de Fin d'Études (Licence/Master/Ingénierie)
**Année Universitaire** : 2025/2026

---

## 1. Contexte Général et Problématique

### 1.1 Contexte du Projet
Le secteur agricole connait aujourd'hui une transformation numérique majeure (AgriTech). Cependant, si les technologies d'irrigation et de mécanisation ont fortement évolué, la **gestion administrative et financière** quotidienne des petites et moyennes exploitations reste souvent artisanale. La gestion des coûts liés à la main-d'œuvre, aux intrants (engrais, pesticides) et à l'irrigation est encore largement effectuée via des supports physiques ou des tableurs non centralisés.

### 1.2 Problématique
Cette gestion fragmentée engendre plusieurs difficultés majeures pour les agriculteurs et gérants d'exploitation :
1. **Perte de traçabilité** des interventions sur le terrain.
2. **Difficulté à calculer la rentabilité réelle** (ROI) par culture ou par parcelle.
3. **Manque de réactivité** (rupture de stock d'intrants non anticipée, dépassement de budgets alloués).

**Question centrale** : *Comment concevoir et développer une plateforme centralisée et intelligente, capable de transformer les données opérationnelles quotidiennes d'une exploitation agricole en indicateurs financiers fiables d'aide à la décision ?*

---

## 2. Objectifs du Projet (La Solution)

Le projet **"Rivulis Cost Optimizer"** a pour vocation de répondre à cette problématique en numérisant l'ensemble de la chaîne de coûts. Ses principaux objectifs sont :

- **Centralisation** : Offrir un point d'entrée unique pour la saisie des données d'irrigation, de main-d'œuvre et de consommation d'intrants.
- **Analyse et Reporting** : Automatiser le calcul du coût de production détaillé et générer des tableaux de bord interactifs (Dashboard) pour visualiser le ROI en temps réel.
- **Cartographie** : Intégrer une dimension spatiale (SIG) permettant de lier visuellement les coûts à des parcelles géolocalisées.
- **Fiabilité et Audit** : Garantir l'intégrité des données financières grâce à un journal d'audit complet (Audit Trail) pour chaque action utilisateur.

---

## 3. Spécifications Fonctionnelles

Le système doit obligatoirement répondre aux exigences fonctionnelles suivantes :

### 3.1 Gestion de l'Authentification et des Droits (Sécurité)
- Inscription et authentification des utilisateurs (Gérants, Techniciens).
- Gestion des sessions via la technologie JWT (JSON Web Token).
- Protection des routes : redirection automatique des utilisateurs non connectés.

### 3.2 Module "Gestion des Cultures et Parcelles"
- Création, modification et archivage des cultures (Blé, Tomates, etc.).
- Renseignement de la variété, de la date de semis, et de la date prévue de récolte.
- **Optionnel/Avancé** : Visualisation des parcelles sur une carte interactive (Map).

### 3.3 Module "Dépenses et Opérations"
- Saisie catégorisée des coûts (Irrigation, Électricité, Semences, Carburant, etc.).
- Liaison entre une dépense spécifique et une culture précise.

### 3.4 Module "Ressources Humaines" (Main-d'œuvre)
- Gestion des types de contrats (Saisonnier, CDD, CDI).
- Saisie des heures travaillées par employé, affectées à une tâche (Récolte, Entretien).
- Calcul automatique des salaires journaliers ou mensuels en fonction du taux horaire.

### 3.5 Module "Inventaire et Stocks"
- Suivi du catalogue des produits agricoles (Engrais, Produits phytosanitaires).
- **Fonctionnalité d'Alerte** : Détection automatique des produits en rupture de stock critique ou proches de leur date d'expiration.

### 3.6 Module "Dashboard et Analytics" (Cœur de l'application)
- Agrégation des données saisies pour alimenter un tableau de bord exécutif.
- Calcul dynamique du ROI global et par culture.
- Affichage de graphiques d'évolution (KPIs : Coût engagé, Revenu potentiel).

---

## 4. Spécifications Non-Fonctionnelles et Exigences Techniques

Pour assurer la qualité de la solution, l'application doit respecter les contraintes suivantes :

### 4.1 Architecture
- L'architecture logicielle doit être de type **N-Tiers (Client/Serveur)**, assurant un découplage total entre l'interface utilisateur (Frontend) et la logique métier (Backend).

### 4.2 Exigences Frontend (Interface Utilisateur)
- **Framework** : React.js (via Vite pour d'excellentes performances de construction).
- **Langage** : TypeScript, imposant un typage strict pour réduire les erreurs en phase d'exécution.
- **Design et Ergonomie** : Création d'un "Design System" propre basé sur Tailwind CSS. L'interface devra adopter un thème sombre (Dark Mode) qualitatif pour réduire la fatigue oculaire, et inclure des micro-animations (Framer Motion).
- **Responsive Design** : L'interface doit être adaptative (consultable sur ordinateur et tablette).

### 4.3 Exigences Backend (Logique Métier et API)
- **Technologie** : Java 17 avec le framework Spring Boot (v3+).
- **Architecture de l'API** : L'API doit être RESTful avec des réponses au format JSON structuré.
- **ORM** : L'accès aux données doit être géré par Spring Data JPA (Hibernate) pour faciliter les requêtes et les jointures complexes.
- **Sécurité** : Intégration de Spring Security pour le filtrage des requêtes. Les mots de passe devront être obligatoirement hachés (Bcrypt) avant insertion en base.

### 4.4 Persistance des Données
- **SGBD** : PostgreSQL. Choisi pour sa robustesse dans le traitement des données structurées et financières.

### 4.5 Exigences de Déploiement et d'Orchestration
- L'application devra être entièrement **conteneurisée**.
- L'utilisation de **Docker** et **Docker Compose** est requise pour encapsuler indépendamment le serveur web (Frontend), l'application Java (Backend) et le moteur de base de données, garantissant ainsi un déploiement reproductible.

---

## 5. Livrables Attendus

À la fin du projet de stage, l'étudiant devra fournir :
1. **L'application fonctionnelle** ("Rivulis Cost Optimizer") avec son code source intégral (Frontend et Backend).
2. **Les scripts de démarrage** automatisés (fichier `docker-compose.yml`).
3. **Le rapport de fin d'études** détaillant l'analyse, la conception UML, et la justification des choix technologiques.
4. **Une présentation** (Diaporama) accompagnée d'une démonstration pratique (Live Demo) du produit.

---

## 6. Méthodologie de Travail (Agile Scrum)

Pour assurer la réussite de ce PFE et garantir une livraison de qualité répondant aux besoins évolutifs, le projet a été conduit en suivant la **méthodologie Agile Scrum**.

### 6.1 Organisation en Sprints
Le développement a été découpé en cycles courts appelés **Sprints** (généralement de 2 semaines). Chaque sprint visait la livraison d'un module fonctionnel testé et validé (ex: Sprint 1 - Authentification & Base, Sprint 2 - Gestion des Cultures, etc.).

### 6.2 Rituels Scrum
- **Sprint Planning** : Définition des objectifs et sélection des User Stories du Product Backlog.
- **Daily Scrum** : Réunion quotidienne pour faire le point sur l'avancement et lever les blocages techniques.
- **Sprint Review & Retrospective** : Présentation des fonctionnalités terminées et amélioration continue des processus de travail.

### 6.3 Artefacts Scrum
- **Product Backlog** : Liste ordonnée de toutes les fonctionnalités souhaitées.
- **Sprint Backlog** : Liste des tâches à réaliser pour le sprint en cours.
- **Incrément** : Version exploitable de l'application à la fin de chaque itération.

---

## 7. Perspectives (Futures)

Si le temps de développement le permet, le projet a vocation à intégrer des modules d'Intelligence Artificielle (analyse croisée avec la météo pour optimiser les plannings d'irrigation) ou de développement mobile (saisie par QR code pour simplifier le pointage du personnel saisonnier directement dans les champs).
