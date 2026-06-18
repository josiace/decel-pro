'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  Award, 
  Star, 
  Lock,
  TrendingUp,
  Filter
} from 'lucide-react'

export default function BadgesPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchBadges() {
      try {
        const response = await fetch('/api/badges')
        if (!response.ok) {
          throw new Error('Erreur lors de la récupération des badges')
        }
        const result = await response.json()
        setData(result)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur inconnue')
      } finally {
        setLoading(false)
      }
    }

    fetchBadges()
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

  const earnedBadges = data?.earnedBadges || []
  const availableBadges = data?.availableBadges || []
  const stats = data?.stats || {}

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 px-6 py-8">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Collection de Badges</h1>
            <p className="text-slate-400">Collectez des badges en atteignant des jalons</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="glass">
              <Filter className="mr-2 h-4 w-4" />
              Filtrer
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-5">
          <StatCard label="Total Badges" value={stats.totalBadges} icon={<Award className="h-5 w-5" />} />
          <StatCard label="Gagnés" value={stats.earnedBadges} icon={<Star className="h-5 w-5" />} />
          <StatCard label="Commun" value={stats.common} icon={<Award className="h-5 w-5 text-gray-400" />} />
          <StatCard label="Rare" value={stats.rare} icon={<Award className="h-5 w-5 text-blue-400" />} />
          <StatCard label="Épique" value={stats.epic} icon={<Award className="h-5 w-5 text-purple-400" />} />
        </div>

        {/* Progress */}
        <Card className="glass-dark border-slate-700/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-lg font-semibold">Progression de la Collection</div>
                <div className="text-sm text-slate-400">{stats.earnedBadges} sur {stats.totalBadges} badges gagnés</div>
              </div>
              <div className="text-3xl font-bold text-blue-400">{stats.completionRate}%</div>
            </div>
            <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all" style={{ width: `${stats.completionRate}%` }} />
            </div>
          </CardContent>
        </Card>

        {/* Earned Badges */}
        <div>
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <Star className="h-6 w-6 text-yellow-400" />
            Badges Gagnés
          </h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {earnedBadges.map((badge: any) => (
              <BadgeCard key={badge.id} badge={badge} earned />
            ))}
          </div>
        </div>

        {/* Available Badges */}
        <div>
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <Lock className="h-6 w-6 text-slate-400" />
            Badges Disponibles
          </h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {availableBadges.map((badge: any) => (
              <BadgeCard key={badge.id} badge={badge} />
            ))}
          </div>
        </div>

        {/* Load More */}
        <div className="flex justify-center">
          <Button variant="outline" className="glass">
            Charger Plus de Badges
          </Button>
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value, icon }: any) {
  return (
    <div className="glass-dark rounded-lg border border-slate-700/50 p-4">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-500/20 text-blue-400">
          {icon}
        </div>
        <div>
          <div className="text-2xl font-bold">{value}</div>
          <div className="text-sm text-slate-400">{label}</div>
        </div>
      </div>
    </div>
  )
}

function BadgeCard({ badge, earned = false }: { badge: any, earned?: boolean }) {
  return (
    <Card className={`glass-dark border-slate-700/50 transition-all hover:border-blue-500/50 ${getRarityBorderClass(badge.rarity)}`}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className={`flex h-16 w-16 items-center justify-center rounded-2xl text-4xl ${getRarityBgClass(badge.rarity)}`}>
            {badge.icon}
          </div>
          <Badge variant="outline" className={getRarityBadgeClass(badge.rarity)}>
            {badge.rarity}
          </Badge>
        </div>
        <CardTitle className="text-lg">{badge.title}</CardTitle>
        {earned ? (
          <CardDescription>Débloqué {badge.unlockedAt}</CardDescription>
        ) : (
          <CardDescription>{badge.requirement}</CardDescription>
        )}
      </CardHeader>
      <CardContent>
        {!earned && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-400">Progression</span>
              <span className="text-slate-300">{badge.progress}%</span>
            </div>
            <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all" 
                style={{ width: `${badge.progress}%` }} 
              />
            </div>
          </div>
        )}
        {earned && (
          <div className="flex items-center gap-2 text-sm text-green-400">
            <Star className="h-4 w-4" />
            Gagné
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function getRarityBorderClass(rarity: string) {
  switch (rarity) {
    case 'COMMON':
      return 'border-gray-500/30'
    case 'RARE':
      return 'border-blue-500/30'
    case 'EPIC':
      return 'border-purple-500/30'
    case 'LEGENDARY':
      return 'border-amber-500/30'
    default:
      return 'border-slate-700/50'
  }
}

function getRarityBgClass(rarity: string) {
  switch (rarity) {
    case 'COMMON':
      return 'bg-gray-500/20'
    case 'RARE':
      return 'bg-blue-500/20'
    case 'EPIC':
      return 'bg-purple-500/20'
    case 'LEGENDARY':
      return 'bg-amber-500/20'
    default:
      return 'bg-slate-500/20'
  }
}

function getRarityBadgeClass(rarity: string) {
  switch (rarity) {
    case 'COMMON':
      return 'border-gray-500/30 text-gray-300'
    case 'RARE':
      return 'border-blue-500/30 text-blue-300'
    case 'EPIC':
      return 'border-purple-500/30 text-purple-300'
    case 'LEGENDARY':
      return 'border-amber-500/30 text-amber-300'
    default:
      return 'border-slate-500/30'
  }
}
