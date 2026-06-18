# windsuf-project

[![CI](https://github.com/josiace/decel-pro/actions/workflows/ci.yml/badge.svg)](https://github.com/josiace/decel-pro/actions)

Plateforme d'apprentissage DECEL Pro (front-end Next.js + backend). Ce dépôt contient le code source du projet.

## Démarrage rapide

- Installer les dépendances :

```bash
npm install
```

- Lancer en développement :

```bash
npm run dev
```

- Construire :

```bash
npm run build
```

## CI
Un workflow GitHub Actions minimal est inclus pour installer, construire et exécuter les tests.

## Contribuer
Ouvrez une issue ou une pull request pour proposer des changements.

---
Projet poussé sur https://github.com/josiace/decel-pro# DECEL Pro - Educational Ecosystem

A comprehensive educational platform combining education, gamification, community, and achievement tracking to create an addictive learning experience.

## 🚀 Features

### Core Features
- **Student Dashboard** - Personalized learning hub with progress tracking
- **Exams** - Interactive exams with checkbox-based questions
- **Courses** - Structured learning paths
- **Learning Paths** - Guided curriculum progression
- **Community** - Discussions, study groups, and knowledge sharing
- **Leaderboards** - Global, weekly, monthly, and friends rankings
- **Badges** - Collectible badges with rarity tiers (Common, Rare, Epic, Legendary)
- **Contributor System** - Allow students to create content
- **Admin Panel** - Complete administration interface

### Gamification System
- **XP (Experience Points)** - Earn points for every action
- **Levels** - Progress through levels with exponential XP requirements
- **Ranks** - Unlock titles from Novice to Immortal
- **Achievements** - Milestone-based rewards
- **Daily Streaks** - Consistency rewards
- **Progress Tracking** - Visual progress indicators

## 🛠 Tech Stack

### Frontend
- **Next.js 14+** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **shadcn/ui** - Beautiful UI components
- **Lucide React** - Icon library
- **Framer Motion** - Smooth animations
- **Zustand** - State management

### Backend
- **Next.js API Routes** - Server-side logic
- **Prisma ORM** - Database toolkit
- **PostgreSQL** - Database
- **NextAuth.js v5** - Authentication

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- PostgreSQL database
- npm or yarn

### Setup Steps

1. **Clone the repository**
```bash
git clone <repository-url>
cd decel-pro
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/decel_pro"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"
```

4. **Generate Prisma client**
```bash
npx prisma generate
```

5. **Run database migrations**
```bash
npx prisma migrate dev --name init
```

6. **Seed the database (optional)**
```bash
npm run seed
```

7. **Start the development server**
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
decel-pro/
├── app/                      # Next.js App Router
│   ├── api/                 # API routes
│   ├── dashboard/           # Dashboard pages
│   ├── exams/               # Exam pages
│   ├── courses/             # Course pages
│   ├── community/           # Community pages
│   └── globals.css          # Global styles
├── components/              # React components
│   └── ui/                  # shadcn/ui components
├── lib/                     # Utility libraries
│   ├── auth.ts             # NextAuth configuration
│   ├── prisma.ts           # Prisma client
│   ├── gamification/       # Gamification engine
│   ├── exam/               # Exam engine
│   └── leaderboard/        # Leaderboard engine
├── prisma/                  # Prisma files
│   └── schema.prisma       # Database schema
└── public/                  # Static assets
```

## 🎮 Gamification System

### XP Calculation
- Exam completion: 50 XP
- Perfect exam: 100 XP
- Passing exam: 75 XP
- Daily login: 10 XP
- Streak bonus: 20 XP × streak days
- Contribution approved: 100 XP
- Badge earned: 50 XP
- Achievement unlocked: 75 XP

### Level Progression
XP required per level follows exponential growth:
```
Level 1: 0 XP
Level 2: 100 XP
Level 3: 250 XP
Level 4: 475 XP
...
Formula: 100 × 1.5^(level-1)
```

### Ranks
- **Novice** (Level 1-4)
- **Apprentice** (Level 5-9)
- **Scholar** (Level 10-19)
- **Expert** (Level 20-29)
- **Master** (Level 30-49)
- **Grandmaster** (Level 50-74)
- **Legend** (Level 75-99)
- **Immortal** (Level 100+)

### Badge Rarity
- **Common** - Gray
- **Rare** - Blue
- **Epic** - Purple
- **Legendary** - Gold

## 📊 Database Schema

The database includes models for:
- Users & Authentication
- Courses & Learning Paths
- Exams & Questions
- Gamification (XP, Achievements, Badges)
- Leaderboards
- Community (Discussions, Comments, Study Groups)
- Contributor System
- Admin & System Configuration

See `prisma/schema.prisma` for the complete schema.

## 🔐 Authentication

DECEL Pro uses NextAuth.js for authentication with support for:
- Email/Password credentials
- Google OAuth
- GitHub OAuth

Role-based access control:
- **Student** - Default role
- **Contributor** - Can create content
- **Moderator** - Can moderate community
- **Admin** - Full system access
- **Super Admin** - All permissions

## 🎨 Design System

### Theme
- **Dark Theme** - Deep navy background
- **Colors** - Blue and purple gradients
- **Effects** - Glass morphism with careful use
- **Typography** - Premium, modern fonts

### Components
- Built with shadcn/ui
- Fully responsive
- Accessible
- Custom animations

## 🚀 Deployment

### Vercel (Recommended)
1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Other Platforms
The application can be deployed to any platform that supports Next.js:
- AWS
- Google Cloud
- DigitalOcean
- Railway

## 📝 API Structure

### Authentication
- `POST /api/auth/signin` - Sign in
- `POST /api/auth/signout` - Sign out
- `POST /api/auth/register` - Register

### Gamification
- `GET /api/gamification/stats` - Get user stats
- `POST /api/gamification/xp` - Add/remove XP
- `GET /api/gamification/achievements` - Get achievements
- `GET /api/gamification/badges` - Get badges

### Exams
- `GET /api/exams` - List exams
- `GET /api/exams/[id]` - Get exam details
- `POST /api/exams/[id]/start` - Start exam
- `POST /api/exams/attempts/[id]/submit` - Submit exam

### Leaderboard
- `GET /api/leaderboard/global` - Global leaderboard
- `GET /api/leaderboard/weekly` - Weekly leaderboard
- `GET /api/leaderboard/monthly` - Monthly leaderboard
- `GET /api/leaderboard/friends` - Friends leaderboard

## 🤝 Contributing

Contributions are welcome! Please follow these steps:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

Inspired by:
- Duolingo - Gamification
- Discord - Community features
- Notion - Clean design
- Linear - Modern UI
- Coursera - Course structure
- Superhuman - Premium experience

## 📞 Support

For support, email support@decelpro.com or open an issue on GitHub.
