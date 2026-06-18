'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { 
  Trophy, 
  Flame, 
  Target, 
  Zap, 
  TrendingUp, 
  Award,
  BookOpen,
  Clock,
  Star,
  ArrowUp,
  ArrowDown
} from 'lucide-react'

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchStats() {
      try {
        const response = await fetch('/api/dashboard/stats')
        if (!response.ok) {
          throw new Error('Erreur lors de la récupération des statistiques')
        }
        const data = await response.json()
        setStats(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur inconnue')
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 px-6 py-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center text-slate-400">Chargement...</div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 px-6 py-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center text-red-400">Erreur: {error}</div>
        </div>
      </div>
    )
  }

  const userStats = {
    xp: stats?.user?.xp || 0,
    level: stats?.user?.level || 1,
    rank: stats?.user?.rank || 'Novice',
    currentStreak: stats?.user?.currentStreak || 0,
    longestStreak: stats?.user?.longestStreak || 0,
    examsCompleted: stats?.stats?.examsCompleted || 0,
    successRate: stats?.stats?.successRate || 0,
    levelProgress: {
      currentLevelXP: Math.floor((stats?.user?.xp || 0) * 0.7),
      nextLevelXP: (stats?.user?.level || 1) * 1000,
      progress: (stats?.user?.xp || 0) % 1000,
      needed: 1000 - ((stats?.user?.xp || 0) % 1000),
      percentage: ((stats?.user?.xp || 0) % 1000) / 10,
    },
    recentAchievements: stats?.achievements?.map((a: any) => ({
      id: a.id,
      title: a.achievement.title,
      icon: a.achievement.icon,
      unlockedAt: new Intl.RelativeTimeFormat('fr', { numeric: 'auto' }).format(
        Math.floor((new Date().getTime() - new Date(a.unlockedAt).getTime()) / (1000 * 60 * 60 * 24)),
        'day'
      ),
    })) || [],
    badges: stats?.badges?.earned?.map((b: any) => ({
      id: b.id,
      title: b.title,
      rarity: b.rarity,
      icon: b.icon,
    })) || [],
    recommendedLearning: [],
    nextUnlockableBadge: stats?.nextUnlockableBadge || null,
    leaderboardRanks: {
      global: stats?.leaderboardRanks?.global || null,
      weekly: stats?.leaderboardRanks?.weekly || null,
      monthly: stats?.leaderboardRanks?.monthly || null,
    },
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 px-6 py-8">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Bon retour, {userStats.rank} !</h1>
            <p className="text-slate-400">Continuez votre parcours d'apprentissage</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="glass rounded-lg px-4 py-2">
              <div className="flex items-center gap-2">
                <Flame className="h-5 w-5 text-orange-500" />
                <span className="text-2xl font-bold">{userStats.currentStreak}</span>
                <span className="text-slate-400 text-sm">jours de suite</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Stats Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={<Zap className="h-6 w-6 text-yellow-400" />}
            title="XP Total"
            value={userStats.xp.toLocaleString()}
            subtitle="+150 aujourd'hui"
            trend="up"
          />
          <StatCard
            icon={<Target className="h-6 w-6 text-blue-400" />}
            title="Niveau"
            value={userStats.level}
            subtitle={userStats.rank}
            trend="up"
          />
          <StatCard
            icon={<BookOpen className="h-6 w-6 text-green-400" />}
            title="Examens Complétés"
            value={userStats.examsCompleted}
            subtitle={`${userStats.successRate}% de réussite`}
            trend="up"
          />
          <StatCard
            icon={<Trophy className="h-6 w-6 text-purple-400" />}
            title="Classement Global"
            value={userStats.leaderboardRanks.global ? `#${userStats.leaderboardRanks.global}` : 'N/A'}
            subtitle={userStats.leaderboardRanks.global ? 'Top 5%' : 'Non classé'}
            trend="down"
          />
        </div>

        {/* Level Progress */}
        <Card className="glass-dark border-slate-700/50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Progression du Niveau</CardTitle>
              <Badge variant="outline" className="glass">
                Niveau {userStats.level} - {userStats.rank}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">
                  {userStats.levelProgress.currentLevelXP.toLocaleString()} XP
                </span>
                <span className="text-slate-400">
                  {userStats.levelProgress.nextLevelXP.toLocaleString()} XP
                </span>
              </div>
              <Progress 
                value={userStats.levelProgress.percentage} 
                className="h-3 xp-glow"
              />
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">
                  {userStats.levelProgress.progress.toLocaleString()} / {userStats.levelProgress.needed.toLocaleString()} XP
                </span>
                <span className="text-blue-400 font-semibold">
                  {userStats.levelProgress.percentage.toFixed(0)}%
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Two Column Layout */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Recent Achievements */}
          <Card className="glass-dark border-slate-700/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5" />
                Réalisations Récentes
              </CardTitle>
              <CardDescription>Vos dernières réussites</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {userStats.recentAchievements.map((achievement: any) => (
                  <div key={achievement.id} className="flex items-center gap-4 rounded-lg bg-slate-800/50 p-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-yellow-500/20 to-orange-500/20 text-2xl">
                      {achievement.icon}
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold">{achievement.title}</div>
                      <div className="text-sm text-slate-400">{achievement.unlockedAt}</div>
                    </div>
                    <Zap className="h-5 w-5 text-yellow-400" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Badge Collection */}
          <Card className="glass-dark border-slate-700/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="h-5 w-5" />
                Collection de Badges
              </CardTitle>
              <CardDescription>Vos badges gagnés</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                {userStats.badges.map((badge: any) => (
                  <div key={badge.id} className={`rounded-lg p-4 text-center ${getBadgeRarityClass(badge.rarity)}`}>
                    <div className="mb-2 text-3xl">{badge.icon}</div>
                    <div className="text-sm font-semibold">{badge.title}</div>
                    <div className="text-xs text-slate-400">{badge.rarity}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Next Unlockable Badge */}
        <Card className="glass-dark border-slate-700/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Prochain Badge à Débloquer
            </CardTitle>
          </CardHeader>
          <CardContent>
            {userStats.nextUnlockableBadge ? (
              <div className={`rounded-lg p-6 ${getBadgeRarityClass(userStats.nextUnlockableBadge.rarity)}`}>
                <div className="flex items-center gap-6">
                  <div className="text-5xl">{userStats.nextUnlockableBadge.icon}</div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold">{userStats.nextUnlockableBadge.title}</h3>
                    <p className="text-slate-400">Badge {userStats.nextUnlockableBadge.rarity}</p>
                    <div className="mt-4">
                      <Progress value={userStats.nextUnlockableBadge.progress} className="h-2" />
                      <div className="mt-2 text-sm text-slate-400">
                        {userStats.nextUnlockableBadge.progress}% complété
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-lg p-6 bg-slate-800/50">
                <p className="text-slate-400">Tous les badges débloqués !</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recommended Learning */}
        <Card className="glass-dark border-slate-700/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Apprentissage Recommandé
            </CardTitle>
            <CardDescription>Continuez votre parcours</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {userStats.recommendedLearning.map((course: any) => (
                <div key={course.id} className="flex items-center gap-4 rounded-lg bg-slate-800/50 p-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-500/20">
                    <BookOpen className="h-6 w-6 text-blue-400" />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold">{course.title}</div>
                    <div className="text-sm text-slate-400">{course.category}</div>
                    <Progress value={course.progress} className="mt-2 h-2" />
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-blue-400">{course.progress}%</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Leaderboard Summary */}
        <Card className="glass-dark border-slate-700/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5" />
              Vos Classements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <RankCard
                title="Global"
                rank={userStats.leaderboardRanks.global}
                change={-5}
              />
              <RankCard
                title="Hebdomadaire"
                rank={userStats.leaderboardRanks.weekly}
                change={12}
              />
              <RankCard
                title="Mensuel"
                rank={userStats.leaderboardRanks.monthly}
                change={-3}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function StatCard({ icon, title, value, subtitle, trend }: any) {
  return (
    <Card className="glass-dark border-slate-700/50 transition-all hover:border-blue-500/50">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-500/20">
            {icon}
          </div>
          {trend === 'up' ? (
            <ArrowUp className="h-5 w-5 text-green-400" />
          ) : (
            <ArrowDown className="h-5 w-5 text-red-400" />
          )}
        </div>
        <div className="mt-4">
          <div className="text-2xl font-bold">{value}</div>
          <div className="text-sm text-slate-400">{title}</div>
          <div className="text-xs text-slate-500 mt-1">{subtitle}</div>
        </div>
      </CardContent>
    </Card>
  )
}

function RankCard({ title, rank, change }: any) {
  return (
    <div className="rounded-lg bg-slate-800/50 p-4">
      <div className="text-sm text-slate-400">{title}</div>
      <div className="mt-2 flex items-center gap-2">
        <span className="text-3xl font-bold">#{rank}</span>
        <span className={`text-sm ${change > 0 ? 'text-green-400' : 'text-red-400'}`}>
          {change > 0 ? '+' : ''}{change}
        </span>
      </div>
    </div>
  )
}

function getBadgeRarityClass(rarity: string) {
  switch (rarity) {
    case 'COMMON':
      return 'bg-gray-500/10 border border-gray-500/30'
    case 'RARE':
      return 'bg-blue-500/10 border border-blue-500/30'
    case 'EPIC':
      return 'bg-purple-500/10 border border-purple-500/30'
    case 'LEGENDARY':
      return 'bg-amber-500/10 border border-amber-500/30'
    default:
      return 'bg-gray-500/10 border border-gray-500/30'
  }
}
