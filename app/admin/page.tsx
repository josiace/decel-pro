'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  Users, 
  FileText, 
  MessageSquare, 
  TrendingUp,
  Shield,
  Settings,
  AlertTriangle,
  CheckCircle,
  Clock,
  BarChart3,
  Zap
} from 'lucide-react'

export default function AdminDashboard() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchAdminData() {
      try {
        const response = await fetch('/api/admin/stats')
        if (!response.ok) {
          throw new Error('Erreur lors de la récupération des statistiques')
        }
        const result = await response.json()
        setData(result)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur inconnue')
      } finally {
        setLoading(false)
      }
    }

    fetchAdminData()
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

  const stats = data?.stats || {}
  const recentActivity = data?.recentActivity || []
  const pendingReviews = data?.pendingReviews || []
  const flaggedContent = data?.flaggedContent || []

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 px-6 py-8">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Tableau de Bord Admin</h1>
            <p className="text-slate-400">Gérez et surveillez la plateforme</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="glass">
              <Settings className="mr-2 h-4 w-4" />
              Paramètres
            </Button>
            <Button className="bg-gradient-to-r from-blue-600 to-purple-600">
              <Shield className="mr-2 h-4 w-4" />
              Statut du Système
            </Button>
          </div>
        </div>

        {/* Alert Banner */}
        <Card className="border-orange-500/50 bg-orange-500/10">
          <CardContent className="flex items-center gap-4 p-4">
            <AlertTriangle className="h-5 w-5 text-orange-400" />
            <div className="flex-1">
              <div className="font-semibold text-orange-300">8 soumissions de contenu en attente nécessitent une révision</div>
              <div className="text-sm text-orange-400/80">File de révision : 3 examens, 5 questions</div>
            </div>
            <Button variant="outline" className="border-orange-500/30 bg-orange-500/20 hover:bg-orange-500/30">
              Réviser Maintenant
            </Button>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={<Users className="h-6 w-6 text-blue-400" />}
            title="Utilisateurs Totaux"
            value={stats.totalUsers.toLocaleString()}
            subtitle={`${stats.activeUsers.toLocaleString()} actifs`}
            trend="+12%"
          />
          <StatCard
            icon={<FileText className="h-6 w-6 text-green-400" />}
            title="Examens Publiés"
            value={stats.publishedExams}
            subtitle={`${stats.pendingExams} en attente`}
            trend="+5%"
          />
          <StatCard
            icon={<MessageSquare className="h-6 w-6 text-purple-400" />}
            title="Discussions"
            value={stats.totalDiscussions.toLocaleString()}
            subtitle="Communauté active"
            trend="+18%"
          />
          <StatCard
            icon={<Zap className="h-6 w-6 text-yellow-400" />}
            title="XP Total Accordé"
            value={`${(stats.totalXP / 1000000).toFixed(1)}M`}
            subtitle="Sur toute la plateforme"
            trend="+25%"
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Pending Reviews */}
            <Card className="glass-dark border-slate-700/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Révisions de Contenu en Attente
                </CardTitle>
                <CardDescription>Contenu en attente d'approbation</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {pendingReviews.map((review: any) => (
                    <div key={review.id} className="flex items-center gap-4 rounded-lg bg-slate-800/50 p-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-500/20">
                        <Clock className="h-5 w-5 text-orange-400" />
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold">{review.title}</div>
                        <div className="text-sm text-slate-400">
                          {review.type.charAt(0).toUpperCase() + review.type.slice(1)} • by {review.contributor}
                        </div>
                      </div>
                      <div className="text-sm text-slate-400">{review.submittedAt}</div>
                      <Button variant="outline" size="sm" className="glass">
                        Réviser
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card className="glass-dark border-slate-700/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Activité Récente
                </CardTitle>
                <CardDescription>Derniers événements de la plateforme</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentActivity.map((activity: any) => (
                    <div key={activity.id} className="flex items-center gap-4 rounded-lg bg-slate-800/50 p-3">
                      <div className={`flex h-8 w-8 items-center justify-center rounded-full ${getActivityColor(activity.type)}`}>
                        {getActivityIcon(activity.type)}
                      </div>
                      <div className="flex-1">
                        <div className="text-sm">{activity.message}</div>
                      </div>
                      <div className="text-xs text-slate-400">{activity.time}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Flagged Content */}
            <Card className="glass-dark border-slate-700/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-red-400" />
                  Contenu Signalé
                </CardTitle>
                <CardDescription>Contenu nécessitant une attention</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {flaggedContent.map((content: any) => (
                    <div key={content.id} className="rounded-lg bg-red-500/10 border border-red-500/30 p-3">
                      <div className="font-semibold text-sm">{content.title}</div>
                      <div className="text-xs text-slate-400 mt-1">
                        {content.type} • Signalé par {content.reportedBy}
                      </div>
                      <div className="text-xs text-red-400 mt-1">{content.reason}</div>
                      <Button variant="outline" size="sm" className="mt-2 w-full glass">
                        Réviser
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="glass-dark border-slate-700/50">
              <CardHeader>
                <CardTitle>Actions Rapides</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full glass justify-start">
                  <Users className="mr-2 h-4 w-4" />
                  Gérer les Utilisateurs
                </Button>
                <Button variant="outline" className="w-full glass justify-start">
                  <FileText className="mr-2 h-4 w-4" />
                  Modération de Contenu
                </Button>
                <Button variant="outline" className="w-full glass justify-start">
                  <BarChart3 className="mr-2 h-4 w-4" />
                  Voir les Analyses
                </Button>
                <Button variant="outline" className="w-full glass justify-start">
                  <Settings className="mr-2 h-4 w-4" />
                  Configuration Système
                </Button>
              </CardContent>
            </Card>

            {/* System Health */}
            <Card className="glass-dark border-slate-700/50">
              <CardHeader>
                <CardTitle>Santé du Système</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-400">Base de données</span>
                    <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
                      <CheckCircle className="mr-1 h-3 w-3" />
                      En bonne santé
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-400">Serveur API</span>
                    <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
                      <CheckCircle className="mr-1 h-3 w-3" />
                      En bonne santé
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-400">Cache</span>
                    <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
                      <CheckCircle className="mr-1 h-3 w-3" />
                      En bonne santé
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-400">Temps de fonctionnement</span>
                    <span className="text-sm font-semibold">99.9%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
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
          <Badge variant="outline" className="glass text-green-400">
            {trend}
          </Badge>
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

function getActivityIcon(type: string) {
  switch (type) {
    case 'user':
      return <Users className="h-4 w-4 text-blue-400" />
    case 'exam':
      return <FileText className="h-4 w-4 text-green-400" />
    case 'discussion':
      return <MessageSquare className="h-4 w-4 text-purple-400" />
    case 'system':
      return <Zap className="h-4 w-4 text-yellow-400" />
    default:
      return <Clock className="h-4 w-4" />
  }
}

function getActivityColor(type: string) {
  switch (type) {
    case 'user':
      return 'bg-blue-500/20'
    case 'exam':
      return 'bg-green-500/20'
    case 'discussion':
      return 'bg-purple-500/20'
    case 'system':
      return 'bg-yellow-500/20'
    default:
      return 'bg-slate-500/20'
  }
}
