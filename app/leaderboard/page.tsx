'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { 
  Trophy, 
  Medal, 
  Crown,
  TrendingUp,
  Users,
  Calendar,
  Award
} from 'lucide-react'

export default function LeaderboardPage() {
  const [leaderboardData, setLeaderboardData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState('GLOBAL')

  useEffect(() => {
    async function fetchLeaderboard() {
      try {
        const response = await fetch(`/api/leaderboard?type=${activeTab}`)
        if (!response.ok) {
          throw new Error('Erreur lors de la récupération du classement')
        }
        const data = await response.json()
        setLeaderboardData(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur inconnue')
      } finally {
        setLoading(false)
      }
    }

    fetchLeaderboard()
  }, [activeTab])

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

  const leaderboard = leaderboardData?.leaderboard || []
  const currentUser = leaderboardData?.currentUser || null

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 px-6 py-8">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Classement</h1>
          <p className="text-slate-400">Concurrencez avec des apprenants du monde entier</p>
        </div>

        {/* User Position */}
        {currentUser && (
          <Card className="glass-dark border-blue-500/50">
            <CardContent className="p-6">
              <div className="flex items-center gap-6">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 text-3xl">
                  {currentUser.avatar || '👤'}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <div className="text-2xl font-bold">#{currentUser.rank}</div>
                    <div>
                      <div className="font-semibold">{currentUser.name}</div>
                      <div className="text-sm text-slate-400">@{currentUser.username}</div>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-blue-400">{currentUser.xp?.toLocaleString() || 0} XP</div>
                  <div className="text-sm text-slate-400">Niveau {currentUser.level || 1}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Leaderboard Tabs */}
        <Tabs value={activeTab.toLowerCase()} onValueChange={(v) => setActiveTab(v.toUpperCase())} className="space-y-6">
          <TabsList className="glass-dark w-full">
            <TabsTrigger value="global" className="flex-1">
              <Trophy className="mr-2 h-4 w-4" />
              Global
            </TabsTrigger>
            <TabsTrigger value="weekly" className="flex-1">
              <Calendar className="mr-2 h-4 w-4" />
              Hebdomadaire
            </TabsTrigger>
            <TabsTrigger value="monthly" className="flex-1">
              <TrendingUp className="mr-2 h-4 w-4" />
              Mensuel
            </TabsTrigger>
            <TabsTrigger value="friends" className="flex-1">
              <Users className="mr-2 h-4 w-4" />
              Amis
            </TabsTrigger>
          </TabsList>

          <TabsContent value="global">
            <LeaderboardTable data={leaderboard} currentUser={currentUser} />
          </TabsContent>

          <TabsContent value="weekly">
            <LeaderboardTable data={leaderboard} currentUser={currentUser} showChange />
          </TabsContent>

          <TabsContent value="monthly">
            <LeaderboardTable data={leaderboard} currentUser={currentUser} showChange />
          </TabsContent>

          <TabsContent value="friends">
            <Card className="glass-dark border-slate-700/50">
              <CardContent className="flex flex-col items-center justify-center p-12">
                <Users className="h-12 w-12 text-slate-400 mb-4" />
                <h3 className="text-lg font-semibold mb-2">Pas Encore d'Amis</h3>
                <p className="text-slate-400 text-center mb-4">
                  Connectez-vous avec d'autres apprenants pour voir le classement de vos amis
                </p>
                <Button className="bg-gradient-to-r from-blue-600 to-purple-600">
                  Trouver des Amis
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

function LeaderboardTable({ data, currentUser, showChange }: { data: any[], currentUser: any, showChange?: boolean }) {
  return (
    <Card className="glass-dark border-slate-700/50">
      <CardHeader>
        <CardTitle>Classements</CardTitle>
        <CardDescription>Meilleurs performeurs de la plateforme</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {data.map((user: any, index: number) => {
            const isCurrentUser = user.username === currentUser.username
            const rankIcon = getRankIcon(user.rank)
            
            return (
              <div
                key={user.username}
                className={`flex items-center gap-4 rounded-lg p-4 transition-all ${
                  isCurrentUser
                    ? 'border border-blue-500/50 bg-blue-500/10'
                    : 'bg-slate-800/50 hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center justify-center w-12">
                  {rankIcon}
                </div>
                
                <Avatar className="h-12 w-12">
                  <AvatarFallback className="text-lg">{user.avatar}</AvatarFallback>
                </Avatar>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <div className="font-semibold truncate">{user.name}</div>
                    {isCurrentUser && (
                      <Badge variant="outline" className="glass text-xs">
                        Vous
                      </Badge>
                    )}
                  </div>
                  <div className="text-sm text-slate-400">@{user.username}</div>
                </div>
                
                <div className="text-right">
                  <div className="font-semibold text-blue-400">{user.xp.toLocaleString()} XP</div>
                  <div className="text-xs text-slate-400">Niveau {user.level}</div>
                </div>
                
                {showChange && (
                  <div className={`text-sm font-medium ${user.change > 0 ? 'text-green-400' : user.change < 0 ? 'text-red-400' : 'text-slate-400'}`}>
                    {user.change > 0 ? '+' : ''}{user.change || '-'}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

function getRankIcon(rank: number) {
  if (rank === 1) {
    return <Crown className="h-6 w-6 text-yellow-400" />
  } else if (rank === 2) {
    return <Medal className="h-6 w-6 text-slate-300" />
  } else if (rank === 3) {
    return <Medal className="h-6 w-6 text-amber-600" />
  } else {
    return <div className="text-lg font-bold text-slate-400">#{rank}</div>
  }
}
