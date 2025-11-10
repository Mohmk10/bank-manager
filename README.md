# 🏦 BankManager - Application de Gestion Bancaire

![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![DaisyUI](https://img.shields.io/badge/DaisyUI-5A0EF8?style=for-the-badge&logo=daisyui&logoColor=white)

Application web fullstack de gestion bancaire permettant la gestion de comptes clients, des transactions (dépôts/retraits), avec des règles métier avancées pour les comptes épargne et chèque.

## 📋 Table des matières

- [Fonctionnalités](#-fonctionnalités)
- [Architecture](#-architecture)
- [Technologies utilisées](#-technologies-utilisées)
- [Prérequis](#-prérequis)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Lancement](#-lancement)
- [Structure du projet](#-structure-du-projet)
- [API Documentation](#-api-documentation)
- [Règles métier](#-règles-métier)
- [Captures d'écran](#-captures-décran)
- [Auteur](#-auteur)

## ✨ Fonctionnalités

### 🔐 Authentification
- Connexion avec email/mot de passe
- Session sécurisée avec JWT
- Protection des routes (frontend + backend)

### 👥 Gestion des Clients
- Création de clients avec informations complètes
- Modification des informations client
- Recherche et consultation des clients

### 💳 Gestion des Comptes
- **Deux types de comptes** :
  - 💰 **Compte Épargne** : Avec période de blocage configurable
  - 💳 **Compte Chèque** : Avec frais de transaction de 0,8%
- Génération automatique des numéros de compte (Format: C + Année + 8 chiffres)
- Création de compte avec association automatique au client
- Visualisation détaillée des comptes
- Modification et suppression (soft delete)
- **Pagination, tri et filtres avancés**

### 💸 Gestion des Transactions
- **Types de transactions** : Dépôt et Retrait
- Génération automatique des ID transaction (Format: T + Année + 6 chiffres)
- Calcul automatique des frais pour comptes chèque
- Validation des règles métier :
  - Vérification du solde suffisant
  - Blocage des retraits sur comptes épargne bloqués
  - Application des frais sur comptes chèque
- Historique complet des transactions
- **Filtres** : Type, statut, période, montant
- **Export CSV** des transactions

### 📊 Tableau de bord
- Statistiques en temps réel :
  - Total des comptes
  - Solde total
  - Transactions du jour
- Vue des comptes récents
- Vue des transactions récentes
- Actions rapides (création compte/transaction)

### 📈 Statistiques par compte
- Total des dépôts
- Total des retraits
- Nombre de transactions
- Date de dernière transaction
- Calcul du solde après chaque transaction

## 🏗 Architecture

Le projet suit une **architecture monorepo** avec séparation claire du frontend et backend :
```
bank-manager/
├── packages/
│   ├── backend/          # API REST + Base de données
│   │   ├── src/
│   │   │   ├── config/           # Configuration (DB, JWT, CORS)
│   │   │   ├── controllers/      # Contrôleurs (logique HTTP)
│   │   │   ├── entities/         # Entités métier
│   │   │   ├── middlewares/      # Middlewares (auth, errors)
│   │   │   ├── repositories/     # Couche d'accès aux données
│   │   │   ├── routes/           # Routes Express
│   │   │   ├── services/         # Logique métier
│   │   │   └── server.ts         # Point d'entrée
│   │   └── prisma/               # Schéma et migrations
│   │
│   └── frontend/         # Application SPA
│       ├── src/
│       │   ├── components/       # Composants réutilisables
│       │   ├── pages/            # Pages de l'application
│       │   ├── services/         # Services API
│       │   ├── router.ts         # Gestion du routing
│       │   └── main.ts           # Point d'entrée
│       └── index.html
│
└── README.md
```

### 🎯 Principes de conception

- **Clean Architecture** : Séparation en couches (Controllers → Services → Repositories → Entities)
- **SOLID** : Respect des principes SOLID (Single Responsibility, Dependency Injection, etc.)
- **DRY** : Code réutilisable et maintenable
- **Type Safety** : TypeScript strict sur frontend et backend
- **API RESTful** : Routes et méthodes HTTP standardisées

## 🛠 Technologies utilisées

### Backend
- **Runtime** : Node.js v18+
- **Framework** : Express.js
- **ORM** : Prisma
- **Base de données** : PostgreSQL
- **Authentification** : JWT (jsonwebtoken)
- **Validation** : Middlewares personnalisés
- **Sécurité** : bcryptjs, CORS, helmet

### Frontend
- **Build Tool** : Vite
- **Langage** : TypeScript
- **Styling** : TailwindCSS + DaisyUI
- **Routing** : Router personnalisé (SPA)
- **Architecture** : Pages orientées composants

### DevOps
- **Package Manager** : npm
- **Version Control** : Git
- **Workspace** : npm workspaces (monorepo)

## 📦 Prérequis

Avant de commencer, assurez-vous d'avoir installé :

- **Node.js** : v18.0.0 ou supérieur
- **PostgreSQL** : v14.0.0 ou supérieur
- **npm** : v9.0.0 ou supérieur
- **Git** : Pour cloner le dépôt

## 🚀 Installation

### 1. Cloner le dépôt
```bash
git clone https://github.com/votre-username/bank-manager.git
cd bank-manager
```

### 2. Installer les dépendances
```bash
npm install
```

Cette commande installera automatiquement les dépendances pour le backend et le frontend grâce aux workspaces.

### 3. Configurer la base de données

Créez une base de données PostgreSQL :
```sql
CREATE DATABASE bankmanager;
```

## ⚙️ Configuration

### Backend

Créez un fichier `.env` dans `packages/backend/` :
```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/bankmanager?schema=public"

# JWT
JWT_SECRET="votre_secret_jwt_super_securise_changez_moi_en_production"

# Server
PORT=3000
NODE_ENV=development

# CORS
FRONTEND_URL=http://localhost:5174
```

### Frontend

Créez un fichier `.env` dans `packages/frontend/` :
```env
VITE_API_URL=http://localhost:3000/api
```

### Initialiser la base de données
```bash
cd packages/backend
npm run prisma:generate
npm run prisma:push
npm run seed
```

Le seed créera un utilisateur par défaut :
- **Email** : `admin@bankmanager.com`
- **Mot de passe** : `Admin123!`

## 🎮 Lancement

### Développement

**Terminal 1 - Backend** :
```bash
cd packages/backend
npm run dev
```
Le backend démarre sur `http://localhost:3000`

**Terminal 2 - Frontend** :
```bash
cd packages/frontend
npm run dev
```
Le frontend démarre sur `http://localhost:5174`

### Production

**Backend** :
```bash
cd packages/backend
npm run build
npm start
```

**Frontend** :
```bash
cd packages/frontend
npm run build
npm run preview
```

## 📁 Structure du projet

### Backend
```
packages/backend/
├── prisma/
│   ├── schema.prisma          # Schéma Prisma
│   └── seed.ts                # Données initiales
├── src/
│   ├── config/
│   │   ├── database.ts        # Configuration Prisma
│   │   └── jwt.ts             # Configuration JWT
│   ├── controllers/           # Contrôleurs HTTP
│   │   ├── AuthController.ts
│   │   ├── ClientController.ts
│   │   ├── CompteController.ts
│   │   ├── DashboardController.ts
│   │   └── TransactionController.ts
│   ├── entities/              # Entités métier
│   │   ├── Client.entity.ts
│   │   ├── Compte.entity.ts
│   │   ├── Transaction.entity.ts
│   │   └── User.entity.ts
│   ├── middlewares/
│   │   ├── auth.middleware.ts
│   │   ├── asyncHandler.middleware.ts
│   │   └── errorHandler.middleware.ts
│   ├── repositories/          # Accès aux données
│   │   ├── interfaces/
│   │   └── implementations/
│   ├── routes/                # Routes Express
│   │   ├── auth.routes.ts
│   │   ├── client.routes.ts
│   │   ├── compte.routes.ts
│   │   ├── dashboard.routes.ts
│   │   └── transaction.routes.ts
│   ├── services/              # Logique métier
│   │   ├── interfaces/
│   │   └── implementations/
│   └── server.ts              # Point d'entrée
└── package.json
```

### Frontend
```
packages/frontend/
├── src/
│   ├── components/            # Composants réutilisables
│   │   ├── ActionButton.ts
│   │   ├── CompteCard.ts
│   │   ├── Navbar.ts
│   │   └── StatCard.ts
│   ├── pages/                 # Pages de l'application
│   │   ├── LoginPage.ts
│   │   ├── DashboardPage.ts
│   │   ├── ComptesPage.ts
│   │   ├── CreateComptePage.ts
│   │   ├── CompteDetailsPage.ts
│   │   ├── TransactionsPage.ts
│   │   ├── CreateTransactionPage.ts
│   │   └── CompteTransactionPage.ts
│   ├── services/              # Services API
│   │   ├── api.ts
│   │   ├── AuthService.ts
│   │   ├── ClientService.ts
│   │   ├── CompteService.ts
│   │   ├── DashboardService.ts
│   │   └── TransactionService.ts
│   ├── router.ts              # Routeur SPA
│   ├── main.ts                # Point d'entrée
│   └── style.css              # Styles globaux
├── index.html
└── package.json
```

## 📡 API Documentation

### Authentification
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@bankmanager.com",
  "password": "Admin123!"
}

Response: { "token": "jwt_token", "user": {...} }
```

### Clients
```http
GET    /api/clients              # Liste tous les clients
GET    /api/clients/:id          # Détails d'un client
POST   /api/clients              # Créer un client
PUT    /api/clients/:id          # Modifier un client
DELETE /api/clients/:id          # Supprimer un client
```

### Comptes
```http
GET    /api/comptes                      # Liste tous les comptes
GET    /api/comptes/paginated            # Comptes paginés
GET    /api/comptes/recent               # Comptes récents
GET    /api/comptes/:id                  # Détails d'un compte
GET    /api/comptes/client/:clientId    # Comptes d'un client
POST   /api/comptes                      # Créer un compte
POST   /api/comptes/create-with-client   # Créer compte + client
POST   /api/comptes/generate-numero      # Générer numéro de compte
PUT    /api/comptes/:id                  # Modifier un compte
DELETE /api/comptes/:id                  # Supprimer (soft delete)
POST   /api/comptes/:id/restore          # Restaurer un compte
```

### Transactions
```http
GET    /api/transactions                 # Liste toutes les transactions
GET    /api/transactions/recent          # Transactions récentes
GET    /api/transactions/:id             # Détails d'une transaction
GET    /api/transactions/compte/:compteId # Transactions d'un compte
POST   /api/transactions                 # Créer une transaction
POST   /api/transactions/generate-id     # Générer ID transaction
```

### Dashboard
```http
GET    /api/dashboard/stats              # Statistiques du dashboard
```

## 📋 Règles métier

### Comptes Épargne

- **Période de blocage** : Les retraits sont bloqués pendant N jours après la création
- **Calcul automatique** : La date de déblocage est calculée automatiquement
- **Statut dynamique** : Le statut affiche "Bloqué (X jours)" avec décrément automatique
- **Déblocage automatique** : Le compte devient "Actif" après la période de blocage

### Comptes Chèque

- **Frais de transaction** : 0,8% sur chaque opération (dépôt ou retrait)
- **Application des frais** :
  - **Dépôt** : Montant crédité = Montant - Frais
  - **Retrait** : Montant débité = Montant + Frais
- **Statut** : Toujours "Actif"

### Transactions

- **Montant minimum** : 1 000 FCFA
- **Validation du solde** : Vérification automatique avant retrait
- **ID auto-généré** : Format T + Année + 6 chiffres séquentiels (ex: T2025000001)
- **Date fixe** : Date de transaction = date du jour (non modifiable)
- **Statut par défaut** : COMPLETE

### Numéros de compte

- **Format** : C + Année + 8 chiffres (ex: C2025000001)
- **Génération automatique** : Incrémentation séquentielle par année
- **Réinitialisation** : Compteur repart à 1 chaque nouvelle année

## 📸 Captures d'écran

### Dashboard
![Dashboard](./screenshots/dashboard.png)
*Vue d'ensemble avec statistiques et actions rapides*

### Liste des comptes
![Liste des comptes](./screenshots/comptes-list.png)
*Pagination, tri et filtres avancés*

### Détails du compte
![Détails du compte](./screenshots/compte-details.png)
*Historique des transactions avec statistiques*

### Nouvelle transaction
![Nouvelle transaction](./screenshots/new-transaction.png)
*Formulaire avec règles métier et calcul des frais*

## 🔒 Sécurité

- **Authentification JWT** : Tokens sécurisés avec expiration
- **Hachage des mots de passe** : bcryptjs avec salt
- **Protection CORS** : Configuration stricte des origines autorisées
- **Validation des données** : Validation côté backend et frontend
- **Soft Delete** : Suppression logique pour traçabilité
- **Protection des routes** : Middleware d'authentification
- **SQL Injection** : Protection par Prisma ORM

## 🧪 Tests
```bash
# Backend
cd packages/backend
npm test

# Frontend
cd packages/frontend
npm test
```

## 📝 TODO / Améliorations futures

- [ ] Tests unitaires et d'intégration
- [ ] Gestion des rôles (Admin, Agent, Client)
- [ ] Notifications en temps réel
- [ ] Rapports PDF des transactions
- [ ] Dashboard avec graphiques (Chart.js)
- [ ] Mode sombre
- [ ] Application mobile (React Native)
- [ ] Virements entre comptes
- [ ] Gestion des prêts
- [ ] API de paiement (Stripe, PayPal)

## 🤝 Contribution

Les contributions sont les bienvenues ! Pour contribuer :

1. Fork le projet
2. Créez votre branche (`git checkout -b feature/AmazingFeature`)
3. Committez vos changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrez une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 👨‍💻 Auteur

**Votre Nom**
- GitHub : [@votre-username](https://github.com/votre-username)
- LinkedIn : [Votre Profil](https://linkedin.com/in/votre-profil)
- Email : votre.email@example.com

## 🙏 Remerciements

- [Express.js](https://expressjs.com/)
- [Prisma](https://www.prisma.io/)
- [Vite](https://vitejs.dev/)
- [TailwindCSS](https://tailwindcss.com/)
- [DaisyUI](https://daisyui.com/)

---

⭐ **Si ce projet vous a plu, n'hésitez pas à lui donner une étoile !** ⭐