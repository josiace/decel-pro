# ⚡ Quick Start - DECEL Pro

## 🚀 Démarrage Rapide en 2 Minutes

### Option 1: Avec Docker (Le Plus Simple) 🐳

```powershell
# 1. Vérifier que Docker Desktop est installé et démarré
docker --version

# 2. Lancer le script automatique (tout en une commande!)
.\setup-database.ps1

# 3. Démarrer l'application
npm run dev

# 4. Ouvrir http://localhost:3000
```

**✅ C'est tout! Le projet est maintenant fonctionnel.**

### Option 2: Sans Docker (Installation Manuelle)

#### Étape 1: Installer PostgreSQL

**Télécharger:** https://www.postgresql.org/download/windows/

Pendant l'installation:
- Port: `5432`
- Utilisateur: `postgres`
- Mot de passe: **choisissez un mot de passe** (notez-le!)

#### Étape 2: Créer la Base de Données

```powershell
# Ouvrir PowerShell et exécuter:
psql -U postgres
```

Dans psql:
```sql
CREATE DATABASE decel_pro;
\q
```

#### Étape 3: Configurer le Fichier .env

Ouvrir le fichier `.env` et modifier la ligne `DATABASE_URL`:

```env
DATABASE_URL="postgresql://postgres:VOTRE_MOT_DE_PASSE@localhost:5432/decel_pro"
```

⚠️ **Remplacez `VOTRE_MOT_DE_PASSE` par votre vrai mot de passe PostgreSQL!**

#### Étape 4: Installer le Projet

```powershell
# Générer le client Prisma
npx prisma generate

# Appliquer le schéma
npx prisma db push

# Peupler la base de données
npm run seed

# Démarrer l'application
npm run dev
```

#### Étape 5: Tester

Ouvrir http://localhost:3000 dans votre navigateur.

---

## 🎯 Comptes de Test

Après avoir exécuté `npm run seed`, vous pouvez vous connecter avec:

### Admin
- **Email:** `admin@decelpro.com`
- **Mot de passe:** `admin123`

### Étudiants
- **Alice:** `alice@example.com` / `password123`
- **Bob:** `bob@example.com` / `password123`
- **Claire:** `claire@example.com` / `password123`

---

## ✅ Vérification Rapide

### Le projet fonctionne si:

1. ✅ `npm run dev` démarre sans erreur
2. ✅ http://localhost:3000 s'ouvre
3. ✅ Vous pouvez cliquer sur "Commencer Gratuitement"
4. ✅ La page d'inscription s'affiche
5. ✅ Vous pouvez vous connecter avec un compte de test

---

## 🐛 Problèmes Courants

### "Environment variable not found: DATABASE_URL"

➡️ **Solution:** Le fichier `.env` n'existe pas ou `DATABASE_URL` est vide.

```powershell
# Vérifier que .env existe
Test-Path .env

# Si non, le créer depuis le template
Copy-Item .en .env

# Puis modifier DATABASE_URL
```

### "Authentication failed against database server"

➡️ **Solution:** Votre mot de passe PostgreSQL est incorrect dans `.env`.

**Avec Docker:**
```env
DATABASE_URL="postgresql://postgres:decel123@localhost:5432/decel_pro"
```

**Sans Docker:**
```env
DATABASE_URL="postgresql://postgres:VOTRE_VRAI_MOT_DE_PASSE@localhost:5432/decel_pro"
```

### "Can't reach database server"

➡️ **Solution:** PostgreSQL n'est pas démarré.

**Avec Docker:**
```powershell
docker-compose up -d
```

**Sans Docker:**
- Ouvrir "Services" Windows
- Chercher "postgresql"
- Démarrer le service

### Les boutons ne marchent pas

➡️ **Solution:** Vider le cache du navigateur.

```
Ctrl + Shift + R  (forcer le rechargement)
```

---

## 📚 Documentation Complète

- **SETUP_INSTRUCTIONS.md** - Guide détaillé d'installation
- **CORRECTIONS_RAPPORT.md** - Rapport complet des corrections
- **README.md** - Vue d'ensemble du projet
- **ARCHITECTURE.md** - Architecture technique

---

## 💡 Commandes Utiles

```powershell
# Démarrer le serveur de développement
npm run dev

# Voir la base de données (interface graphique)
npx prisma studio

# Réinitialiser la base de données
npx prisma migrate reset

# Reconstruire tout
npm run build
```

---

## 🎉 Prochaines Étapes

Une fois le projet fonctionnel:

1. ✅ Explorez le **Dashboard** en vous connectant
2. ✅ Passez un **Examen** pour gagner de l'XP
3. ✅ Vérifiez le **Classement** (Leaderboard)
4. ✅ Collectez des **Badges**
5. ✅ Accédez au **Panel Admin** avec le compte admin

---

**Besoin d'aide?** Consultez `SETUP_INSTRUCTIONS.md` pour le guide complet.
