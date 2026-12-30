# Cost Optimizer

[![Tests](https://github.com/AimanMerouania/Cost-optimizer/actions/workflows/tests.yml/badge.svg)](https://github.com/AimanMerouania/Cost-optimizer/actions/workflows/tests.yml)

Application web qui aide un exploitant agricole à suivre ses coûts et à savoir quelles cultures sont rentables. Projet de fin d'études réalisé chez Rivulis Irrigation en 2026.

**Backend :** Java 17, Spring Boot 3, Spring Security (JWT), Spring Data JPA, PostgreSQL
**Frontend :** React 19, TypeScript, Vite, Tailwind CSS, TanStack Query

*Toutes les captures montrent des données d'exemple.*

<p align="center">
  <img src=".github/assets/screen_dashboard.png" alt="Tableau de bord avec les coûts, les revenus et le retour sur investissement" width="800">
</p>

## Fonctionnalités

- **Rentabilité :** retour sur investissement calculé à partir des coûts et des récoltes, comparaison par culture, export PDF et Excel
- **Budgets :** alerte quand les dépenses de l'année approchent ou dépassent le budget
- **Stocks :** suivi des intrants, alertes de stock bas et de péremption
- **Main-d'œuvre :** ouvriers, types de contrat, avances et cotisations CNSS
- **Irrigation et carte :** quantités d'eau et parcelles placées sur une carte OpenStreetMap
- **Comptes :** droits différents pour l'administrateur et les autres utilisateurs, journal des actions

| Analyse de rentabilité | Irrigation |
| :---: | :---: |
| <img src=".github/assets/screen_analyse.png" alt="Comparaison des coûts et des revenus par culture" width="400"> | <img src=".github/assets/screen_irrigation.png" alt="Suivi de l'irrigation" width="400"> |

## Architecture

<p align="center">
  <img src=".github/assets/diagramme_architecture.png" alt="Schéma de l'architecture" width="700">
</p>

Le backend est organisé en couches : les contrôleurs reçoivent les requêtes, les services portent les règles métier et les repositories accèdent à la base.

Pour entrer dans le code :

| Sujet | Fichier |
| --- | --- |
| Connexion et sécurité | [`SecurityConfig.java`](backend/src/main/java/com/rivulis/costoptimizer/config/SecurityConfig.java), [`JwtAuthenticationFilter.java`](backend/src/main/java/com/rivulis/costoptimizer/security/JwtAuthenticationFilter.java) |
| Calcul de la rentabilité | [`StatisticsService.java`](backend/src/main/java/com/rivulis/costoptimizer/service/StatisticsService.java) |
| Test des droits d'accès | [`AccessControlIntegrationTest.java`](backend/src/test/java/com/rivulis/costoptimizer/security/AccessControlIntegrationTest.java) |
| Test des fichiers exportés | [`exports.spec.ts`](frontend/tests/exports.spec.ts) |

## Lancer le projet

Il faut Node.js 20.19 ou plus, un JDK 17 ou plus, Maven et Docker.

**1. Configuration**

```bash
cp .env.example .env
```

Remplir ensuite `POSTGRES_PASSWORD`, `JWT_SECRET`, `ADMIN_EMAIL` et `ADMIN_PASSWORD` dans `.env`. Le compte administrateur est créé au premier démarrage.

**2. Base de données**

```bash
docker compose up -d db
```

**3. API**, sur `http://localhost:8081/api`

```bash
cd backend
mvn spring-boot:run
```

**4. Interface**, sur `http://localhost:5173`

```bash
cd frontend
npm ci
npm run dev
```

## Tests

Backend : tests unitaires, puis tests d'intégration sur un PostgreSQL démarré par Testcontainers (Docker doit être lancé).

```bash
cd backend
mvn test
```

Interface : tests Playwright, avec la base, l'API et l'interface démarrées. `ADMIN_EMAIL` et `ADMIN_PASSWORD` doivent avoir les mêmes valeurs que dans `.env`.

```bash
cd frontend
npx playwright install chromium
ADMIN_EMAIL=... ADMIN_PASSWORD=... npx playwright test
```

À chaque envoi sur GitHub, le workflow `Tests` lance les tests du backend et construit l'interface. Les tests Playwright se lancent à la main.

## Utilisation de l'IA

En décembre 2026, j'ai nettoyé ce dépôt avec l'aide de Claude Code : tests des droits d'accès et des exports, mise à jour des bibliothèques, retrait des valeurs factices. Les commits concernés le mentionnent.

## Auteur

[Aiman Merouania](https://github.com/AimanMerouania)
