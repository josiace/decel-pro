# 🚀 Instructions de Configuration - DECEL Pro

## ✅ Corrections Effectuées

### 1. Fichier `.env` créé
- ✅ Fichier `.env` créé avec AUTH_SECRET sécurisé généré automatiquement
- ✅ Configuration par défaut ajoutée

### 2. Boutons de la Page d'Accueil Corrigés
- ✅ "Commencer Gratuitement" → redirige vers `/auth/register`
- ✅ "Voir la Démo" → redirige vers `/dashboard`
- ✅ "Créer un Compte Gratuit" → redirige vers `/auth/register`

## 🔧 Configuration Requise

### Étape 1: Installer et Configurer PostgreSQL

Vous devez d'abord installer PostgreSQL sur votre machine Windows.

#### Option A: Installer PostgreSQL avec l'installeur officiel

1. **Télécharger PostgreSQL**
   - Allez sur https://www.postgresql.org/download/windows/
   - Téléchargez l'installeur pour Windows
   - Exécutez l'installeur

2. **Pendant l'installation:**
   - Port: `5432` (par défaut)
   - Mot de passe: **Choisissez un mot de passe sécurisé** (notez-le!)
   - Utilisateur: `postgres` (par défaut)

3. **Créer la base de données**
   ```powershell
   # Ouvrir PowerShell et se connecter à PostgreSQL
   psql -U postgres
   
   # Créer la base de données
   CREATE DATABASE decel_pro;
   
   # Quitter
   \q
   ```

#### Option B: Utiliser Docker (plus simple)

```powershell
# Installer Docker Desktop si pas déjà fait
# Ensuite lancer PostgreSQL dans un container:

docker run --name decel-postgres -e POSTGRES_PASSWORD=decel123 -e POSTGRES_DB=decel_pro -p 5432:5432 -d postgres:15

# La base de données sera accessible à:
# postgresql://postgres:decel123@localhost:5432/decel_pro
```

### Étape 2: Configurer le fichier `.env`

Le fichier `.env` a été créé automatiquement. **Vous devez modifier la ligne DATABASE_URL** avec vos informations:

```env
# Si vous avez utilisé Docker (Option B):
DATABASE_URL="postgresql://postgres:decel123@localhost:5432/decel_pro"

# Si vous avez installé PostgreSQL (Option A):
DATABASE_URL="postgresql://postgres:VOTRE_MOT_DE_PASSE@localhost:5432/decel_pro"
```

⚠️ **Remplacez `VOTRE_MOT_DE_PASSE` par le mot de passe que vous avez choisi lors de l'installation!**

### Étape 3: Appliquer le Schéma de Base de Données

```powershell
cd E:\CascadeProjects\windsurf-project

# Générer le client Prisma
npx prisma generate

# Pousser le schéma vers la base de données
npx prisma db push

# Peupler la base de données avec des données de test
npm run seed
```

### Étape 4: Lancer l'Application

```powershell
npm run dev
```

Ouvrez votre navigateur à: http://localhost:3000

## 🎯 Comptes de Test (Après le Seed)

Une fois le seed exécuté, vous pouvez vous connecter avec:

### Compte Admin
- **Email:** `admin@decelpro.com`
- **Mot de passe:** `admin123`
- **Rôle:** ADMIN

### Comptes Étudiants
1. **Alice Martin**
   - Email: `alice@example.com`
   - Mot de passe: `password123`

2. **Bob Durant**
   - Email: `bob@example.com`
   - Mot de passe: `password123`

3. **Claire Dubois**
   - Email: `claire@example.com`
   - Mot de passe: `password123`

## 📊 Données Créées par le Seed

Le script de seed créera automatiquement:

- ✅ 1 Administrateur
- ✅ 3 Comptes étudiants de test
- ✅ 9 Badges (différentes raretés)
- ✅ 7 Achievements (succès)
- ✅ 1 Cours complet
- ✅ 5 Examens avec questions à choix multiples
- ✅ Discussions de communauté
- ✅ Groupes d'étude
- ✅ Données de leaderboard

## 🔍 Vérifier que Tout Fonctionne

### Test 1: Page d'Accueil
1. Allez sur http://localhost:3000
2. Cliquez sur "Commencer Gratuitement"
3. Vous devriez être redirigé vers `/auth/register`

### Test 2: Connexion
1. Cliquez sur "Se connecter" dans la navigation
2. Utilisez un compte de test (par exemple: `alice@example.com` / `password123`)
3. Vous devriez être redirigé vers le dashboard

### Test 3: Examen
1. Une fois connecté, allez sur "Examens"
2. Cliquez sur "Commencer l'Examen"
3. Répondez aux questions
4. Soumettez et vérifiez que vous voyez vos résultats

### Test 4: Gamification
1. Après avoir terminé un examen, vérifiez:
   - Votre XP a augmenté (visible dans la navigation)
   - Votre niveau peut avoir augmenté
   - De nouveaux badges peuvent être débloqués

## 🛠 Commandes Utiles

```powershell
# Démarrer le serveur de développement
npm run dev

# Construire pour la production
npm run build

# Démarrer en production
npm start

# Ouvrir Prisma Studio (interface graphique pour la base de données)
npx prisma studio

# Réinitialiser la base de données
npx prisma migrate reset

# Voir les logs de la base de données
npx prisma db push --preview-feature
```

## 🐛 Dépannage

### Erreur: "Environment variable not found: DATABASE_URL"
➡️ Le fichier `.env` n'existe pas ou la variable n'est pas définie
- Vérifiez que le fichier `.env` existe dans le dossier racine
- Vérifiez que DATABASE_URL est correctement défini

### Erreur: "Authentication failed against database server"
➡️ Les identifiants de base de données sont incorrects
- Vérifiez votre mot de passe PostgreSQL
- Vérifiez que PostgreSQL est démarré
- Vérifiez le port (par défaut 5432)

### Erreur: "Can't reach database server"
➡️ PostgreSQL n'est pas démarré
- Démarrez PostgreSQL:
  ```powershell
  # Avec Docker:
  docker start decel-postgres
  
  # Avec l'installation native:
  # Vérifiez que le service PostgreSQL est démarré dans les Services Windows
  ```

### Les boutons ne fonctionnent toujours pas
➡️ Cache du navigateur
- Faites Ctrl+Shift+R pour forcer le rechargement
- Ou videz le cache du navigateur

## 📚 Structure du Projet

```
windsurf-project/
├── app/                      # Pages et routes Next.js
│   ├── api/                 # API endpoints
│   ├── auth/                # Pages d'authentification
│   ├── dashboard/           # Dashboard étudiant
│   ├── exams/               # Pages d'examens
│   ├── community/           # Communauté et discussions
│   ├── leaderboard/         # Classements
│   ├── badges/              # Collection de badges
│   ├── profile/             # Profil utilisateur
│   ├── settings/            # Paramètres
│   ├── admin/               # Panel administrateur
│   └── contributor/         # Interface contributeur
├── components/              # Composants React réutilisables
│   ├── ui/                 # Composants UI de base
│   └── navigation.tsx      # Navigation principale
├── lib/                     # Bibliothèques et utilitaires
│   ├── auth.ts             # Configuration NextAuth
│   ├── prisma.ts           # Client Prisma
│   ├── gamification/       # Moteur de gamification
│   ├── exam/               # Moteur d'examens
│   └── leaderboard/        # Moteur de classement
├── prisma/                  # Configuration Prisma
│   ├── schema.prisma       # Schéma de base de données
│   └── seed.ts             # Script de peuplement
└── .env                     # Variables d'environnement (créé)
```

## 🎮 Système de Gamification

### Gains d'XP
- **Connexion quotidienne:** 10 XP
- **Série de connexions:** 20 XP × nombre de jours
- **Examen terminé:** 50 XP
- **Examen réussi:** 75 XP
- **Examen parfait (100%):** 100 XP
- **Badge débloqué:** 50 XP
- **Achievement débloqué:** 75 XP
- **Contribution approuvée:** 100 XP

### Niveaux et Rangs
- **Novice:** Niveau 1-4
- **Apprentice:** Niveau 5-9
- **Scholar:** Niveau 10-19
- **Expert:** Niveau 20-29
- **Master:** Niveau 30-49
- **Grandmaster:** Niveau 50-74
- **Legend:** Niveau 75-99
- **Immortal:** Niveau 100+

### Raretés de Badges
- **Commun:** Gris
- **Rare:** Bleu
- **Épique:** Violet
- **Légendaire:** Or

## ✅ Checklist de Vérification

Avant de signaler un problème, vérifiez que:

- [ ] PostgreSQL est installé et démarré
- [ ] Le fichier `.env` existe avec les bonnes valeurs
- [ ] La base de données `decel_pro` est créée
- [ ] `npx prisma generate` a été exécuté
- [ ] `npx prisma db push` a réussi
- [ ] `npm run seed` a réussi
- [ ] `npm run dev` démarre sans erreur
- [ ] Le navigateur peut accéder à http://localhost:3000

## 🎉 Prochaines Étapes

Une fois tout configuré:

1. **Explorez le Dashboard** - Connexion avec un compte de test
2. **Passez un Examen** - Testez le système de gamification
3. **Collectez des Badges** - Débloquez des achievements
4. **Rejoignez la Communauté** - Explorez les discussions
5. **Vérifiez le Leaderboard** - Comparez vos scores
6. **Accédez au Panel Admin** - Avec le compte admin

---

**Besoin d'aide?** Consultez les fichiers de documentation:
- `README.md` - Vue d'ensemble du projet
- `ARCHITECTURE.md` - Architecture technique
- `DOCUMENTATION.md` - Documentation complète
