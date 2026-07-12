const fs = require('fs');

const diagrams = {
  'diagramme_use_case.mmd': `flowchart LR
    Admin(["🧑‍🌾 Administrateur (Gérant)"])
    
    subgraph Système Rivulis Cost Optimizer
        UC1(["(UC1) S'authentifier"])
        UC2(["(UC2) Gérer les Cultures"])
        UC3(["(UC3) Gérer les Coûts"])
        UC4(["(UC4) Enregistrer les Récoltes"])
        UC5(["(UC5) Gérer les Ouvriers"])
        UC6(["(UC6) Gérer l'Inventaire"])
        UC7(["(UC7) Suivre l'Irrigation"])
        UC8(["(UC8) Gérer les Budgets"])
        UC9(["(UC9) Consulter le Tableau de Bord"])
        UC10(["(UC10) Planifier les Tâches"])
        UC11(["(UC11) Consulter le Journal d'Audit"])
    end
    
    Admin --- UC1
    Admin --- UC2
    Admin --- UC3
    Admin --- UC4
    Admin --- UC5
    Admin --- UC6
    Admin --- UC7
    Admin --- UC8
    Admin --- UC9
    Admin --- UC10
    Admin --- UC11
    
    UC2 -. "<<include>>" .-> UC1
    UC3 -. "<<include>>" .-> UC1
    UC4 -. "<<include>>" .-> UC1
    UC5 -. "<<include>>" .-> UC1
    UC6 -. "<<include>>" .-> UC1
    UC7 -. "<<include>>" .-> UC1
    UC8 -. "<<include>>" .-> UC1
    UC9 -. "<<include>>" .-> UC1
    UC10 -. "<<include>>" .-> UC1
    UC11 -. "<<include>>" .-> UC1
    
    UC3 -. "<<extend>>" .-> UC8`,

  'diagramme_activite.mmd': `stateDiagram-v2
    [*] --> SaisieDepense
    SaisieDepense : Saisir Dépense (Montant, Catégorie, Culture)
    
    state "Validation Métier" as Valid
    SaisieDepense --> Valid
    
    state if_valid <<choice>>
    Valid --> if_valid
    if_valid --> Erreur : Données Invalides
    Erreur --> SaisieDepense
    
    if_valid --> EnregistrementDB : Valide
    EnregistrementDB : Persister dans PostgreSQL
    
    EnregistrementDB --> VerificationBudget
    VerificationBudget : Comparer au Budget Alloué
    
    state if_budget <<choice>>
    VerificationBudget --> if_budget
    if_budget --> AlerteBudget : Dépassement détecté
    if_budget --> MiseAJourROI : Dans le budget
    AlerteBudget --> MiseAJourROI
    
    MiseAJourROI : Recalculer Bilan & ROI
    MiseAJourROI --> Succes
    Succes : Afficher confirmation
    Succes --> [*]`,

  'diagramme_sequence_auth.mmd': `sequenceDiagram
    autonumber
    actor Gerant as Gérant
    participant Front as Frontend (React)
    participant AuthCtrl as AuthController
    participant AuthSvc as AuthService
    participant UserDet as CustomUserDetailsService
    participant JWT as JwtUtil
    participant DB as PostgreSQL
    
    Gerant->>Front: Saisir Email & Mot de Passe
    Front->>AuthCtrl: POST /api/auth/login (LoginRequest)
    AuthCtrl->>AuthSvc: authenticate(email, password)
    AuthSvc->>UserDet: loadUserByUsername(email)
    UserDet->>DB: findByEmail(email)
    DB-->>UserDet: User Entity
    UserDet-->>AuthSvc: UserDetails
    AuthSvc->>AuthSvc: Vérifier Mot de passe (BCrypt)
    AuthSvc->>JWT: generateToken(user)
    JWT-->>AuthSvc: Token String (JWT)
    AuthSvc-->>AuthCtrl: AuthResponse(token, user)
    AuthCtrl-->>Front: 200 OK + AuthResponse
    Front->>Front: Stocker JWT (LocalStorage)
    Front-->>Gerant: Redirection vers Dashboard`,

  'diagramme_sequence_cost.mmd': `sequenceDiagram
    autonumber
    actor Gerant as Gérant
    participant Front as Frontend
    participant CostCtrl as CostController
    participant CostSvc as CostService
    participant BudgetSvc as BudgetService
    participant DB as Repository (DB)
    
    Gerant->>Front: Valider formulaire dépense
    Front->>CostCtrl: POST /api/costs (CostRequest) + JWT
    CostCtrl->>CostSvc: createCost(request, userId)
    
    CostSvc->>DB: findCropById(request.cropId)
    DB-->>CostSvc: Crop Entity
    
    CostSvc->>CostSvc: Calculer logique métier (OPEX/CAPEX, Amortissement)
    
    CostSvc->>BudgetSvc: checkBudgetLimit(userId, categorie, montant)
    BudgetSvc->>DB: findBudget(userId, categorie)
    DB-->>BudgetSvc: Budget
    BudgetSvc-->>CostSvc: Statut (OK/Dépassement)
    
    CostSvc->>DB: save(Cost Entity)
    DB-->>CostSvc: Saved Cost Entity
    
    CostSvc-->>CostCtrl: CostResponse
    CostCtrl-->>Front: 201 Created
    Front-->>Gerant: Notification de succès`,

  'diagramme_sequence_budget.mmd': `sequenceDiagram
    autonumber
    actor Gerant as Gérant
    participant Front as Frontend
    participant BudCtrl as BudgetController
    participant BudSvc as BudgetService
    participant DB as Repository (DB)
    
    Gerant->>Front: Définir enveloppe budget
    Front->>BudCtrl: POST /api/budgets (BudgetRequest)
    BudCtrl->>BudSvc: createBudget(request, userId)
    BudSvc->>DB: save(Budget)
    DB-->>BudSvc: Saved Budget
    BudSvc-->>BudCtrl: BudgetResponse
    BudCtrl-->>Front: 201 Created
    Front-->>Gerant: Budget alloué`,

  'diagramme_sequence_roi.mmd': `sequenceDiagram
    autonumber
    actor Gerant as Gérant
    participant Front as Frontend
    participant StatCtrl as StatisticsController
    participant StatSvc as StatisticsService
    participant CostDB as CostRepository
    participant HarvDB as HarvestRepository
    
    Gerant->>Front: Accéder Dashboard
    Front->>StatCtrl: GET /api/statistics/summary
    StatCtrl->>StatSvc: getSummary(userId)
    
    par Requêtes Parallèles
        StatSvc->>CostDB: sumByUserIdAndType(OPEX)
        CostDB-->>StatSvc: Total OPEX
    and
        StatSvc->>CostDB: sumAmortizedCapex(userId)
        CostDB-->>StatSvc: Total CAPEX Amorti
    and
        StatSvc->>HarvDB: sumRevenueByUserId(userId)
        HarvDB-->>StatSvc: Revenu Total
    end
    
    StatSvc->>StatSvc: Calculer Bénéfice = Revenu - OPEX - CAPEX
    StatSvc->>StatSvc: Calculer ROI = (Bénéfice / Charges) * 100
    
    StatSvc-->>StatCtrl: Summary (JSON)
    StatCtrl-->>Front: 200 OK + Summary
    Front-->>Gerant: Afficher Graphiques et KPIs`,

  'diagramme_classes.mmd': `classDiagram
    class Utilisateur {
        +Long id
        +String email
        +String nom
        +Role role
        +authentifier()
    }
    class Culture {
        +Long id
        +String variete
        +Double surface
        +Statut statut
        +calculerRendement()
    }
    class Cout {
        +Long id
        +TypeCout type
        +Double montant
        +Categorie categorie
        +Integer amortissement
        +calculerMontantVO()
    }
    class Recolte {
        +Long id
        +Double quantite
        +Double prixUnitaire
        +calculerRevenu()
    }
    class Ouvrier {
        +Long id
        +String nom
        +TypeContrat type
    }
    class Irrigation {
        +Long id
        +Double volumeEauM3
        +Double coutEnergie
    }
    class Budget {
        +Long id
        +Categorie categorie
        +Double montantLimite
        +verifierDepassement()
    }
    class ArticleInventaire {
        +Long id
        +String nom
        +Double quantite
        +Double seuilMinimum
    }
    class Tache {
        +Long id
        +String titre
        +Statut statut
    }
    class JournalAudit {
        +Long id
        +String action
        +LocalDateTime date
    }
    
    Utilisateur "1" *-- "*" Culture
    Utilisateur "1" *-- "*" Ouvrier
    Utilisateur "1" *-- "*" Budget
    Utilisateur "1" *-- "*" ArticleInventaire
    Utilisateur "1" *-- "*" JournalAudit
    
    Culture "1" *-- "*" Cout
    Culture "1" *-- "*" Recolte
    Culture "1" *-- "*" Irrigation
    Culture "1" *-- "*" Tache
    
    Ouvrier "1" -- "*" Tache`,

  'diagramme_deploiement.mmd': `flowchart TD
    subgraph Client [Environnement Client]
        Nav([Navigateur Web / Interface React])
    end
    
    subgraph Server [Hébergement Docker]
        direction TB
        subgraph ConteneurFront [Frontend Web NGINX]
            UI[Fichiers Statiques UI]
        end
        subgraph ConteneurBack [Backend Java/Spring Boot]
            API[API REST 8080]
            Sec[Spring Security]
            JPA[Hibernate ORM]
            API --- Sec
            Sec --- JPA
        end
        subgraph ConteneurDB [PostgreSQL 15]
            DB[(Base de Données agriecoste)]
        end
        
        ConteneurFront -. "Réseau Interne" .- ConteneurBack
        ConteneurBack -. "TCP/IP 5432" .- ConteneurDB
    end
    
    Nav == "HTTPS" ==> ConteneurFront
    Nav == "REST/JSON" ==> ConteneurBack`
};

for (const [filename, content] of Object.entries(diagrams)) {
  fs.writeFileSync(filename, content);
  console.log('Created ' + filename);
}
