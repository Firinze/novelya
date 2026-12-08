<div align="center">

<h1>NOVELYA</h1>

[![React Router](https://img.shields.io/badge/React_Router-v7.15_SSR-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white)](https://reactrouter.com/)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle_ORM-0.45-C5F74F?style=for-the-badge&logo=drizzle&logoColor=black)](https://orm.drizzle.team/)
[![Neon PostgreSQL](https://img.shields.io/badge/Database-Neon_PostgreSQL-00E599?style=for-the-badge&logo=postgresql&logoColor=black)](https://neon.tech/)
[![Cloudflare Workers](https://img.shields.io/badge/Ingest-Cloudflare_Workers_+_R2-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com/)
[![Live Demo](https://img.shields.io/badge/Live_Demo-novelya.vercel.app-7C4DFF?style=for-the-badge&logo=vercel&logoColor=white)](https://novelya.vercel.app)
[![Author](https://img.shields.io/badge/Author-Firinze_Gbenito_Dossou-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Firinze)

<br />

### Plateforme full-stack de lecture, découverte de romans web et ingestion automatisée

**Découvrez des romans web sérialisés, suivez votre progression sur tous vos appareils, personnalisez votre liseuse et gardez le catalogue à jour grâce à un pipeline Cloudflare Worker et Python.**

<br />

<p align="center">
  <a href="./README.md">English Version (README.md)</a> &nbsp;|&nbsp; <strong>Francais (Actif)</strong> &nbsp;|&nbsp; <a href="./docs/deployment.md">Guide de déploiement</a> &nbsp;|&nbsp; <a href="./database/README.md">Base de données</a>
</p>

</div>

---

> [!NOTE]
> **Application en ligne** : Novelya est déployée sur [novelya.vercel.app](https://novelya.vercel.app). L'application utilise React Router v7 en mode SSR avec Neon Serverless PostgreSQL, tandis que l'ingestion du catalogue repose sur Cloudflare Workers, Cloudflare R2 et un script Python multi-thread pour l'import initial.

---

## Table des matières

1. [Présentation](#1-présentation)
2. [Fonctionnalités principales](#2-fonctionnalités-principales)
3. [Architecture du système](#3-architecture-du-système)
4. [Stack technique](#4-stack-technique)
5. [Routes de l'application](#5-routes-de-lapplication)
6. [Démarrage rapide (Développement local)](#6-démarrage-rapide-développement-local)
7. [Référence des scripts NPM / PNPM](#7-référence-des-scripts-npm--pnpm)
8. [Structure du projet](#8-structure-du-projet)
9. [Documentation complémentaire](#9-documentation-complémentaire)
10. [Auteur](#10-auteur)

---

## 1. Présentation

Novelya est une plateforme complète de lecture de romans en ligne conçue pour offrir une expérience de lecture confortable associée à un backend d'ingestion fiable et idempotent.

L'architecture sépare clairement trois couches :
- **Application Web (`app/`)** : Interface React Router v7 rendue côté serveur (SSR) intégrant authentification, flux de découverte, bibliothèque personnelle, liseuse avancée et statistiques de lecture.
- **Couche Base de données (`database/`)** : Schéma PostgreSQL normalisé géré avec Drizzle ORM et un exécuteur de migrations SQL avec suivi des empreintes SHA-256.
- **Pipeline d'ingestion (`workers/ingest/` et `scripts/`)** : Worker Cloudflare exécuté automatiquement toutes les 3 heures (Cron) accompagné d'un importateur Python local multi-thread pour le chargement initial complet.

---

## 2. Fonctionnalités principales

### Découverte et navigation du catalogue
- **Flux éditoriaux dédiés** : Pages `Home`, `Explore`, `Trending`, `Latest`, `Newly Added`, `Completed` et filtrage par catégorie (`/category/:slug`).
- **Recherche rapide** : Recherche par titre, auteur, genre, tag et métadonnées.
- **Fiches détaillées** : Couverture, synopsis, auteur, note moyenne, nombre de chapitres, tags, avis et liste complète des chapitres.

### Liseuse personnalisable
- **Thèmes de lecture** : Bascule instantanée entre `white`, `sepia`, `night` et `green`.
- **Contrôles typographiques** : Choix de la police (`Lora`, `Merriweather`, `Georgia`, `Inter`, `Literata`), taille du texte (`14px` à `32px`), interligne (`1.20` à `2.60`), largeur de lecture (`480px` à `1040px`) et alignement (`left`, `center`, `justify`).
- **Confort de lecture** : Mode focus, défilement automatique, surlignage de citations et sauvegarde automatique de la progression.

### Bibliothèque, sessions et fonctionnalités sociales
- **Étagères personnelles** : Classement en `reading`, `completed`, `planned`, `dropped` et favoris.
- **Suivi de lecture** : Progression par chapitre, position de scroll, durée des sessions et statistiques quotidiennes (`reading_day_stats`).
- **Communauté et compte** : Profil utilisateur, collections, abonnements entre lecteurs, notifications de nouveaux chapitres, avis, commentaires imbriqués avec balise spoiler et succès (`achievements`).

### Authentification et sécurité
- **Sessions signées** : Cookie `HttpOnly` signé en HMAC-SHA256 (`novelya_session`, durée de 30 jours, `SameSite=Lax`, `Secure` en production) vérifié via `timingSafeEqual`.
- **Parcours complets** : Connexion, inscription, vérification d'email, réinitialisation du mot de passe et onboarding.

### Ingestion automatisée de contenu
- **Cloudflare Worker (`workers/ingest/`)** : Endpoints HTTP sécurisés par Bearer token (`POST /ingest`, `POST /ingest/feed`, `POST /ingest/novelbin`) et tâche planifiée (`0 */3 * * *`) avec stockage d'actifs sur R2 (`novelya-assets`).
- **Importateur Python (`scripts/ingest_complete_novelbin.py`)** : Import concurrent avec reprise sur interruption et rapport JSON détaillé, adapté à l'import initial sans limite de sous-requêtes Worker.
- **Idempotence garantie** : Relancer une ingestion met à jour les romans et chapitres existants sans créer de doublons.

---

## 3. Architecture du système

```mermaid
flowchart TB
  subgraph CLIENT["Navigateur Lecteur (Desktop et Mobile)"]
    UI["Interface React Router v7 + Liseuse personnalisable"]
  end

  subgraph WEB["Application Web (Vercel / Node SSR)"]
    ROUTES["Loaders et Actions SSR (app/routes/)"]
    AUTH["Session Cookie HMAC-SHA256 (session.server.ts)"]
    MODEL["Couche données serveur (novelya.server.ts)"]
  end

  subgraph DB["Neon Serverless PostgreSQL"]
    PG["Schéma Drizzle (20+ tables, upserts idempotents)"]
  end

  subgraph INGEST["Pipeline d'ingestion"]
    WORKER["Cloudflare Worker (Cron toutes les 3h + API Bearer)"]
    R2["Bucket Cloudflare R2 (novelya-assets)"]
    PYTHON["Importateur Python local (Catalogue complet concurrent)"]
  end

  UI --> ROUTES
  ROUTES --> AUTH
  ROUTES --> MODEL
  MODEL --> PG
  WORKER --> PG
  WORKER --> R2
  PYTHON --> PG
```

---

## 4. Stack technique

| Couche | Technologie | Rôle dans le projet |
| :--- | :--- | :--- |
| **Framework** | React Router v7.15 (SSR) + Vite 8 | Routage full-stack, loaders, actions, rendu serveur |
| **Frontend** | React 19, TypeScript 6, CSS Modules | Interface modulaire, navigation desktop et mobile |
| **Icônes et UI** | Tabler Icons, Radix UI, `@dazl/color-scheme` | Composants accessibles et gestion du thème clair/sombre |
| **Formulaires** | React Hook Form + Hookform Resolvers | Validation et gestion d'état des formulaires |
| **ORM et BDD** | Drizzle ORM + `@neondatabase/serverless` | Requêtes typées et connexion PostgreSQL serverless |
| **Worker Edge** | Cloudflare Workers + Wrangler 4 + R2 | Ingestion incrémentale planifiée et stockage d'actifs |
| **Import local** | Python (`requests`, `beautifulsoup4`, `psycopg`) | Ingestion initiale multi-thread du catalogue |

---

## 5. Routes de l'application

| Périmètre | Routes | Rôle |
| :--- | :--- | :--- |
| **Public et Auth** | `/`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`, `/onboarding` | Page d'accueil et cycle de vie du compte |
| **Découverte** | `/home`, `/explore`, `/search`, `/trending`, `/latest`, `/newly-added`, `/completed`, `/category/:slug` | Flux authentifiés et exploration par genre |
| **Roman et Biblio** | `/novel/:slug`, `/novel/:slug/chapters`, `/library`, `/library/:tab` | Fiche roman, index des chapitres, étagères |
| **Liseuse et Profil** | `/reader/:slug/:chapter`, `/notifications`, `/profile`, `/settings`, `/settings/appearance`, `/settings/reader` | Liseuse sans distraction et préférences |
| **Système** | `/offline`, `/maintenance`, `/500`, `*` (404) | Pages d'erreur et états de repli |

---

## 6. Démarrage rapide (Développement local)

### Prérequis
- **Node.js** 20+ (avec `pnpm` ou `npm`)
- Une base **Neon PostgreSQL** (`DATABASE_URL`)
- Optionnel pour l'ingestion : **Python 3.10+** et **Cloudflare Wrangler**

### Étape 1 : Cloner et installer les dépendances

```bash
git clone https://github.com/Firinze/novelya.git
cd novelya
pnpm install
```

### Étape 2 : Configurer les variables d'environnement

Créez un fichier `.env` à la racine du dépôt :

```env
DATABASE_URL=postgresql://user:password@ep-example.neon.tech/neondb?sslmode=require
SESSION_SECRET=remplacer-par-un-secret-aleatoire-long
NOVELYA_SITE_URL=http://localhost:5173
WORKER_INGEST_URL=https://votre-worker.workers.dev/ingest/novelbin
INGEST_AUTH_TOKEN=remplacer-par-un-token-bearer-securise
```

### Étape 3 : Appliquer les migrations de base de données

```bash
pnpm run db:migrate
```

Cette commande exécute [scripts/migrate-database.mjs](./scripts/migrate-database.mjs), applique les fichiers SQL de [database/migrations/](./database/migrations/) et enregistre leur empreinte dans `novelya_internal.migrations`.

### Étape 4 : Lancer le serveur de développement

```bash
pnpm run dev
```

Ouvrez `http://localhost:5173` dans votre navigateur.

---

## 7. Référence des scripts NPM / PNPM

| Script | Commande | Description |
| :--- | :--- | :--- |
| `dev` | `pnpm run dev` | Démarre le serveur React Router v7 avec HMR |
| `build` | `pnpm run build` | Compile les bundles client et serveur SSR |
| `start` | `pnpm run start` | Sert le build de production via `react-router-serve` |
| `typecheck` | `pnpm run typecheck` | Vérifie les types de l'app et du worker |
| `db:generate` | `pnpm run db:generate` | Génère les migrations Drizzle depuis `database/schema.ts` |
| `db:migrate` | `pnpm run db:migrate` | Applique les migrations SQL sur Neon PostgreSQL |
| `worker:dev` | `pnpm run worker:dev` | Lance le worker d'ingestion Cloudflare en local |
| `worker:deploy` | `pnpm run worker:deploy` | Déploie le worker d'ingestion sur Cloudflare |
| `worker:typecheck` | `pnpm run worker:typecheck` | Vérifie les types TypeScript de `workers/ingest/` |
| `ingest:python` | `pnpm run ingest:python` | Lance l'importateur Python concurrent |
| `ingest:worker` | `pnpm run ingest:worker` | Déclenche une synchronisation par lots via le Worker |
| `ingest:local` | `pnpm run ingest:local` | Importe un export local `novels_data` vers le Worker |

---

## 8. Structure du projet

```text
novelya/
|-- app/
|   |-- components/         # Composants partagés (topbar, sidebar, bottom-nav, footer, UI)
|   |-- data/               # Configuration de navigation
|   |-- hooks/              # Hooks responsives (use-mobile)
|   |-- lib/                # Utilitaires serveur (db.server.ts, env.server.ts, session.server.ts)
|   |-- models/             # Requêtes et mutations serveur (novelya.server.ts)
|   |-- routes/             # Routes publiques, authentifiées, liseuse et paramètres
|   |-- styles/             # Styles globaux, reset et thème
|   |-- root.tsx            # Shell HTML, polices, thème et barre de chargement
|   -- routes.ts           # Configuration des routes
|-- database/
|   |-- migrations/         # Migrations SQL PostgreSQL versionnées
|   |-- schema.ts           # Schéma complet Drizzle ORM
|   -- README.md           # Documentation base de données et ingestion
|-- docs/
|   -- deployment.md       # Guide de déploiement Vercel, Worker et ingestion
|-- scripts/                # Exécuteur de migrations, import Python, synchronisation Worker
|-- workers/
|   -- ingest/             # Cloudflare Worker (wrangler.toml + source TypeScript)
|-- drizzle.config.ts
|-- package.json
|-- react-router.config.ts
-- vite.config.ts
```

---

## 9. Documentation complémentaire

- [Guide de déploiement et d'ingestion (docs/deployment.md)](./docs/deployment.md) : Variables Vercel, configuration Cloudflare R2 et secrets du Worker, import Python initial, synchronisation par lots et Cron.
- [Base de données et backend d'ingestion (database/README.md)](./database/README.md) : Vue d'ensemble du schéma Drizzle, migrations et endpoints d'ingestion du Worker.

---

## 10. Auteur

<div align="center">

### Conçu et développé par

**Firinze Gbenito Dossou**

[![GitHub](https://img.shields.io/badge/GitHub-Firinze-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Firinze)
[![Repository](https://img.shields.io/badge/Repository-novelya-7C4DFF?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Firinze/novelya)
[![Live App](https://img.shields.io/badge/Live-novelya.vercel.app-00E599?style=for-the-badge&logo=vercel&logoColor=black)](https://novelya.vercel.app)

</div>
