# DECEL Pro - Documentation Complète

## 📋 Table des matières

1. [Introduction](#introduction)
2. [Architecture Technique](#architecture-technique)
3. [Structure du Projet](#structure-du-projet)
4. [Configuration](#configuration)
5. [Base de Données](#base-de-données)
6. [API Routes](#api-routes)
7. [Pages de l'Application](#pages-de-lapplication)
8. [Composants UI](#composants-ui)
9. [Authentification](#authentification)
10. [Gamification](#gamification)
11. [Déploiement](#déploiement)
12. [Développement](#développement)

---

## 🚀 Introduction

DECEL Pro est une plateforme d'apprentissage en ligne avec un système de gamification avancé. Les utilisateurs peuvent passer des examens, gagner des XP, débloquer des badges, et participer à une communauté d'apprentissage.

### Fonctionnalités principales

- **Examens interactifs** : Quiz à choix multiples avec chronomètre
- **Gamification** : XP, niveaux, rangs, badges, streaks
- **Classements** : Global, hebdomadaire, mensuel, amis
- **Communauté** : Discussions, groupes d'étude, contributeurs
- **Système de contributeurs** : Création et validation de contenu
- **Panel d'administration** : Gestion de la plateforme

---

## 🏗️ Architecture Technique

### Stack technique

- **Framework** : Next.js 14+ (App Router)
- **Langage** : TypeScript
- **Styling** : Tailwind CSS
- **Base de données** : PostgreSQL
- **ORM** : Prisma
- **Authentification** : NextAuth.js
- **UI Components** : Radix UI + shadcn/ui
- **Icons** : Lucide React

### Architecture

```
┌─────────────────────────────────────────┐
│           Frontend (Next.js)            │
├─────────────────────────────────────────┤
│  Pages (app/)                          │
│  ├── page.tsx (Homepage)               │
│  ├── dashboard/page.tsx                │
│  ├── exams/page.tsx                    │
│  ├── community/page.tsx                │
│  ├── leaderboard/page.tsx              │
│  ├── badges/page.tsx                   │
│  ├── contributor/page.tsx              │
│  └── admin/page.tsx                    │
├─────────────────────────────────────────┤
│  API Routes (app/api/)                 │
│  ├── dashboard/stats                   │
│  ├── exams                             │
│  ├── community                         │
│  ├── leaderboard                       │
│  ├── badges                            │
│  ├── contributor/stats                 │
│  └── admin/stats                       │
├─────────────────────────────────────────┤
│  Components (components/)              │
│  ├── navigation.tsx                    │
│  └── ui/ (shadcn/ui components)       │
└─────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────┐
│         Backend (Prisma + PostgreSQL)   │
├─────────────────────────────────────────┤
│  Models (prisma/schema.prisma)         │
│  ├── User                              │
│  ├── Exam                              │
│  ├── Question                          │
│  ├── Badge                             │
│  ├── LeaderboardEntry                   │
│  └── ...                               │
└─────────────────────────────────────────┘
```

---

## 📁 Structure du Projet

```
windsurf-project/
├── app/
│   ├── api/                    # API Routes
│   │   ├── auth/
│   │   │   └── [...nextauth]/
│   │   │       └── route.ts   # Configuration NextAuth
│   │   ├── dashboard/
│   │   │   └── stats/
│   │   │       └── route.ts   # Statistiques utilisateur
│   │   ├── exams/
│   │   │   └── route.ts       # Liste des examens
│   │   ├── community/
│   │   │   └── route.ts       # Discussions communauté
│   │   ├── leaderboard/
│   │   │   └── route.ts       # Classements
│   │   ├── badges/
│   │   │   └── route.ts       # Badges utilisateur
│   │   ├── contributor/
│   │   │   └── stats/
│   │   │       └── route.ts   # Stats contributeur
│   │   └── admin/
│   │       └── stats/
│   │           └── route.ts   # Stats admin
│   ├── dashboard/
│   │   └── page.tsx           # Page tableau de bord
│   ├── exams/
│   │   ├── page.tsx           # Liste des examens
│   │   └── [id]/
│   │       ├── take/
│   │       │   └── page.tsx   # Passer un examen
│   │       └── results/
│   │           └── page.tsx   # Résultats examen
│   ├── community/
│   │   └── page.tsx           # Page communauté
│   ├── leaderboard/
│   │   └── page.tsx           # Page classement
│   ├── badges/
│   │   └── page.tsx           # Page badges
│   ├── contributor/
│   │   └── page.tsx           # Page contributeur
│   ├── admin/
│   │   └── page.tsx           # Page admin
│   ├── layout.tsx             # Layout principal
│   ├── page.tsx               # Page d'accueil
│   └── globals.css            # Styles globaux
├── components/
│   ├── navigation.tsx         # Navigation principale
│   └── ui/                    # Composants UI shadcn/ui
│       ├── button.tsx
│       ├── card.tsx
│       ├── badge.tsx
│       ├── tabs.tsx
│       ├── avatar.tsx
│       ├── checkbox.tsx
│       ├── progress.tsx
│       └── toast.tsx
├── lib/
│   ├── auth.ts                # Configuration NextAuth
│   └── prisma.ts              # Client Prisma
├── prisma/
│   └── schema.prisma          # Schéma base de données
├── public/                    # Assets statiques
├── .env                       # Variables d'environnement
├── package.json               # Dépendances
├── tsconfig.json              # Configuration TypeScript
└── next.config.js             # Configuration Next.js
```

---

## ⚙️ Configuration

### Variables d'environnement

Créez un fichier `.env` à la racine du projet :

```env
# Base de données
DATABASE_URL="postgresql://user:password@localhost:5432/decel_pro"

# NextAuth
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"

# Providers OAuth (optionnel)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
GITHUB_CLIENT_ID="your-github-client-id"
GITHUB_CLIENT_SECRET="your-github-client-secret"
```

### Installation des dépendances

```bash
npm install
```

### Initialisation de la base de données

```bash
# Générer le client Prisma
npx prisma generate

# Créer les tables
npx prisma db push

# (Optionnel) Remplir avec des données de test
npx prisma db seed
```

---

## 🗄️ Base de Données

### Schéma Prisma

Le schéma complet est défini dans `prisma/schema.prisma`. Voici les principaux modèles :

#### User
```prisma
model User {
  id                String    @id @default(cuid())
  email             String    @unique
  name              String?
  username          String?   @unique
  avatar            String?
  role              Role      @default(STUDENT)
  
  // Gamification
  xp                Int       @default(0)
  level             Int       @default(1)
  rank              String?   @default("Novice")
  currentStreak     Int       @default(0)
  longestStreak     Int       @default(0)
  
  // Relations
  userBadges        UserBadge[]
  examAttempts      ExamAttempt[]
  leaderboardEntries LeaderboardEntry[]
  // ...
}
```

#### Exam
```prisma
model Exam {
  id          String   @id @default(cuid())
  title       String
  description String?
  timeLimit   Int?
  passingScore Int     @default(70)
  difficulty  String?
  isPublished Boolean  @default(false)
  
  questions   Question[]
  attempts    ExamAttempt[]
}
```

#### Badge
```prisma
model Badge {
  id          String     @id @default(cuid())
  title       String
  description String
  icon        String?
  rarity      BadgeRarity @default(COMMON)
  xpReward    Int        @default(0)
  requirement Json
  
  userBadges  UserBadge[]
}
```

#### LeaderboardEntry
```prisma
model LeaderboardEntry {
  id          String        @id @default(cuid())
  userId      String
  type        LeaderboardType
  score       Int           @default(0)
  rank        Int
  
  user        User          @relation(fields: [userId], references: [id])
}
```

---

## 🔌 API Routes

### `/api/dashboard/stats`
**Méthode** : GET  
**Authentification** : Optionnelle  
**Description** : Récupère les statistiques de l'utilisateur connecté

**Réponse** :
```json
{
  "user": {
    "id": "string",
    "name": "string",
    "username": "string",
    "xp": 2450,
    "level": 12,
    "rank": "Érudit"
  },
  "stats": {
    "examsCompleted": 23,
    "totalScore": 1840,
    "successRate": 87
  },
  "leaderboardRanks": {
    "global": 142,
    "weekly": 89,
    "monthly": 156
  },
  "badges": {
    "earned": [],
    "total": 50
  }
}
```

### `/api/exams`
**Méthode** : GET  
**Paramètres** : `category`, `difficulty`, `search`  
**Description** : Liste des examens avec filtres

**Réponse** :
```json
{
  "exams": [
    {
      "id": "string",
      "title": "JavaScript Fundamentals",
      "description": "string",
      "category": "Programmation",
      "difficulty": "Débutant",
      "timeLimit": 30,
      "questionCount": 20,
      "attempts": 1234,
      "avgScore": 78
    }
  ],
  "stats": {
    "totalExams": 234,
    "totalAttempts": 12500,
    "avgScore": 72,
    "avgTime": 28
  }
}
```

### `/api/community`
**Méthode** : GET  
**Paramètres** : `category`, `search`  
**Description** : Discussions de la communauté

**Réponse** :
```json
{
  "discussions": [...],
  "categories": [...],
  "topContributors": [...],
  "studyGroups": [...],
  "stats": {
    "totalDiscussions": 1234,
    "activeMembers": 5678,
    "totalStudyGroups": 89,
    "dailyPosts": 45
  }
}
```

### `/api/leaderboard`
**Méthode** : GET  
**Paramètres** : `type` (GLOBAL, WEEKLY, MONTHLY, FRIENDS)  
**Description** : Classements

**Réponse** :
```json
{
  "leaderboard": [
    {
      "rank": 1,
      "name": "Alex Chen",
      "username": "alexchen",
      "xp": 12500,
      "rankTitle": "Grand Maître",
      "change": 2
    }
  ],
  "currentUser": {
    "rank": 142,
    "name": "Jean Dupont",
    "xp": 2450
  }
}
```

### `/api/badges`
**Méthode** : GET  
**Authentification** : Optionnelle  
**Description** : Badges de l'utilisateur

**Réponse** :
```json
{
  "earnedBadges": [...],
  "availableBadges": [...],
  "stats": {
    "totalBadges": 50,
    "earnedBadges": 5,
    "completionRate": 10
  }
}
```

### `/api/contributor/stats`
**Méthode** : GET  
**Authentification** : Requise  
**Description** : Statistiques contributeur

**Réponse** :
```json
{
  "stats": {
    "examsCreated": 12,
    "questionsCreated": 48,
    "acceptanceRate": 87,
    "reputation": 1250
  },
  "recentSubmissions": [...]
}
```

### `/api/admin/stats`
**Méthode** : GET  
**Authentification** : Requise (Admin/Super Admin)  
**Description** : Statistiques admin

**Réponse** :
```json
{
  "stats": {
    "totalUsers": 5678,
    "activeUsers": 2345,
    "pendingSubmissions": 8
  },
  "recentActivity": [...],
  "pendingReviews": [...],
  "flaggedContent": [...]
}
```

---

## 📄 Pages de l'Application

### Page d'accueil (`app/page.tsx`)
- Hero section avec CTA
- Fonctionnalités principales
- Statistiques globales
- Footer

### Tableau de bord (`app/dashboard/page.tsx`)
- Statistiques utilisateur (XP, niveau, streak)
- Progression du niveau
- Réalisations récentes
- Badges gagnés
- Résumé du classement

### Examens (`app/exams/page.tsx`)
- Liste des examens avec filtres
- Recherche par catégorie/difficulté
- Statistiques globales
- Cartes d'examens interactives

### Passage d'examen (`app/exams/[id]/take/page.tsx`)
- Interface de quiz
- Chronomètre
- Navigation entre questions
- Sélection multiple (checkbox)
- Avertissement avant soumission

### Résultats d'examen (`app/exams/[id]/results/page.tsx`)
- Score et pourcentage
- Réponses détaillées
- Explications
- Actions (réessayer, réviser)

### Communauté (`app/community/page.tsx`)
- Discussions avec filtres
- Catégories interactives
- Top contributeurs
- Groupes d'étude
- Statistiques de communauté

### Classement (`app/leaderboard/page.tsx`)
- Onglets (Global, Hebdomadaire, Mensuel, Amis)
- Position de l'utilisateur
- Liste des meilleurs utilisateurs
- Changements de rang

### Badges (`app/badges/page.tsx`)
- Collection de badges
- Progression
- Filtres par rareté
- Badges disponibles à débloquer

### Contributeur (`app/contributor/page.tsx`)
- Statistiques de contribution
- Soumissions récentes
- Taux d'acceptation
- Actions rapides

### Admin (`app/admin/page.tsx`)
- Statistiques globales
- Révisions en attente
- Contenu signalé
- Activité récente
- Santé du système

---

## 🎨 Composants UI

### Composants shadcn/ui utilisés

- **Button** : Boutons avec variants (default, outline, ghost)
- **Card** : Conteneurs avec header et content
- **Badge** : Badges pour catégories et statuts
- **Tabs** : Navigation par onglets
- **Avatar** : Avatars utilisateur
- **Checkbox** : Cases à cocher
- **Progress** : Barres de progression
- **Toast** : Notifications

### Styles personnalisés

- **Glass effect** : `glass` et `glass-dark` classes
- **Gradients** : Dégradés bleu-violet
- **Dark theme** : Thème sombre par défaut

---

## 🔐 Authentification

### Configuration NextAuth

La configuration se trouve dans `lib/auth.ts` :

```typescript
export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  providers: [
    Credentials({ /* ... */ }),
    Google({ /* ... */ }),
    GitHub({ /* ... */ }),
  ],
  callbacks: {
    async jwt({ token, user }) { /* ... */ },
    async session({ session, token }) { /* ... */ },
  },
})
```

### Rôles utilisateurs

- `STUDENT` : Utilisateur standard
- `CONTRIBUTOR` : Peut créer du contenu
- `MODERATOR` : Peut modérer la communauté
- `ADMIN` : Accès admin complet
- `SUPER_ADMIN` : Tous les droits

---

## 🎮 Gamification

### Système XP

- **Examen réussi** : +XP selon le score
- **Streak** : Bonus quotidien
- **Contribution** : +XP pour contenu validé
- **Réalisations** : +XP pour milestones

### Niveaux et Rangs

- **Niveaux** : Calculés selon l'XP total
- **Rangs** : Novice → Érudit → Expert → Maître → Grand Maître

### Badges

- **Raretés** : Common, Rare, Epic, Legendary
- **Déblocage** : Selon critères (XP, examens, contributions)
- **Progression** : Certains badges ont une progression

### Classements

- **Global** : Tous les utilisateurs
- **Hebdomadaire** : XP gagné cette semaine
- **Mensuel** : XP gagné ce mois
- **Amis** : Comparaison avec amis

---

## 🚀 Déploiement

### Déploiement sur Vercel

1. **Configurer les variables d'environnement** dans Vercel
2. **Connecter la base de données** (Supabase, Neon, etc.)
3. **Pusher le code** sur GitHub
4. **Importer le projet** dans Vercel
5. **Déployer**

### Build command

```bash
npm run build
```

### Start command

```bash
npm start
```

---

## 💻 Développement

### Commandes de développement

```bash
# Installer les dépendances
npm install

# Lancer le serveur de développement
npm run dev

# Générer le client Prisma
npx prisma generate

# Créer les tables
npx prisma db push

# Ouvrir l'interface Prisma Studio
npx prisma studio
```

### Structure d'une page

```typescript
'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'

export default function PageName() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      const response = await fetch('/api/endpoint')
      const result = await response.json()
      setData(result)
      setLoading(false)
    }
    fetchData()
  }, [])

  if (loading) return <div>Chargement...</div>

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 px-6 py-8">
      {/* Contenu de la page */}
    </div>
  )
}
```

### Créer une nouvelle API route

```typescript
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const data = await prisma.model.findMany()
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
```

---

## 🌍 Internationalisation

Le site est entièrement traduit en français :
- `lang="fr"` dans le HTML
- Tous les textes utilisateur en français
- Messages d'erreur en français
- Traductions dynamiques (difficultés, catégories)

---

## 📝 Notes importantes

### Gestion des erreurs API

Toutes les API retournent des données par défaut si l'utilisateur n'est pas connecté, pour éviter les erreurs dans l'interface.

### Types TypeScript

Les types sont définis implicitement par Prisma. Pour un typage strict, vous pouvez créer des interfaces TypeScript dans un fichier `types/index.ts`.

### Performance

- Utilisation de `useEffect` pour les appels API
- États de chargement pour meilleure UX
- Pagination pour les grandes listes
- Indexation de la base de données

---

## 🤝 Contribution

Pour contribuer au projet :

1. Fork le projet
2. Créer une branche (`git checkout -b feature/AmazingFeature`)
3. Commit vos changements (`git commit -m 'Add AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

---

## 📄 Licence

Ce projet est sous licence MIT.

---

## 📞 Support

Pour toute question ou problème, contactez l'équipe de développement.

---

**Dernière mise à jour** : Juin 2026
**Version** : 1.0.0
