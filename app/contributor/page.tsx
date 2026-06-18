'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { 
  FileText, 
  CheckCircle, 
  Clock, 
  XCircle,
  TrendingUp,
  Award,
  Plus,
  BarChart3
} from 'lucide-react'

export default function ContributorDashboard() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchContributorData() {
      try {
        const response = await fetch('/api/contributor/stats')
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

    fetchContributorData()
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
  const recentSubmissions = data?.recentSubmissions || []

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 px-6 py-8">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Tableau de Bord des Contributeurs</h1>
            <p className="text-slate-400">Créez et partagez du contenu éducatif</p>
          </div>
          <Button className="bg-gradient-to-r from-blue-600 to-purple-600">
            <Plus className="mr-2 h-4 w-4" />
            Nouvelle Soumission
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={<FileText className="h-6 w-6 text-blue-400" />}
            title="Contenu Créé"
            value={stats.publishedContent}
            subtitle={`${stats.examsCreated} examens, ${stats.questionsCreated} questions`}
          />
          <StatCard
            icon={<CheckCircle className="h-6 w-6 text-green-400" />}
            title="Taux d'Acceptation"
            value={`${stats.acceptanceRate}%`}
            subtitle={`${stats.approved}/${stats.totalSubmissions} approuvés`}
          />
          <StatCard
            icon={<Award className="h-6 w-6 text-yellow-400" />}
            title="Réputation"
            value={stats.reputation.toLocaleString()}
            subtitle="Top 10% des contributeurs"
          />
          <StatCard
            icon={<Clock className="h-6 w-6 text-orange-400" />}
            title="En Attente de Révision"
            value={stats.pending}
            subtitle="En attente d'approbation"
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Recent Submissions */}
          <div className="lg:col-span-2">
            <Card className="glass-dark border-slate-700/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Soumissions Récentes
                </CardTitle>
                <CardDescription>Vos soumissions de contenu et leur statut</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentSubmissions.map((submission: any) => (
                    <div key={submission.id} className="flex items-center gap-4 rounded-lg bg-slate-800/50 p-4">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-full ${getStatusColor(submission.status)}`}>
                        {getStatusIcon(submission.status)}
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold">{submission.title}</div>
                        <div className="text-sm text-slate-400">
                          {submission.type.charAt(0).toUpperCase() + submission.type.slice(1)} • {submission.submittedAt}
                        </div>
                        {submission.reviewNotes && (
                          <div className="mt-1 text-sm text-red-400">{submission.reviewNotes}</div>
                        )}
                      </div>
                      <Badge variant="outline" className={`glass ${getStatusBadgeClass(submission.status)}`}>
                        {submission.status.charAt(0).toUpperCase() + submission.status.slice(1)}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Submission Breakdown */}
            <Card className="glass-dark border-slate-700/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Statistiques de Soumission
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="mb-2 flex items-center justify-between text-sm">
                      <span className="text-slate-400">Approuvé</span>
                      <span className="text-green-400">{stats.approved}</span>
                    </div>
                    <Progress value={(stats.approved / stats.totalSubmissions) * 100} className="h-2" />
                  </div>
                  <div>
                    <div className="mb-2 flex items-center justify-between text-sm">
                      <span className="text-slate-400">En Attente</span>
                      <span className="text-orange-400">{stats.pending}</span>
                    </div>
                    <Progress value={(stats.pending / stats.totalSubmissions) * 100} className="h-2" />
                  </div>
                  <div>
                    <div className="mb-2 flex items-center justify-between text-sm">
                      <span className="text-slate-400">Rejeté</span>
                      <span className="text-red-400">{stats.rejected}</span>
                    </div>
                    <Progress value={(stats.rejected / stats.totalSubmissions) * 100} className="h-2" />
                  </div>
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
                  <Plus className="mr-2 h-4 w-4" />
                  Créer un Examen
                </Button>
                <Button variant="outline" className="w-full glass justify-start">
                  <Plus className="mr-2 h-4 w-4" />
                  Ajouter une Question
                </Button>
                <Button variant="outline" className="w-full glass justify-start">
                  <TrendingUp className="mr-2 h-4 w-4" />
                  Voir les Analyses
                </Button>
              </CardContent>
            </Card>

            {/* Guidelines */}
            <Card className="glass-dark border-slate-700/50">
              <CardHeader>
                <CardTitle>Directives de Contenu</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-slate-400">
                  <li>• Créez un contenu précis et bien recherché</li>
                  <li>• Fournissez des explications claires</li>
                  <li>• Utilisez des niveaux de difficulté appropriés</li>
                  <li>• Incluez des exemples pertinents</li>
                  <li>• Suivez nos directives de style</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({ icon, title, value, subtitle }: any) {
  return (
    <Card className="glass-dark border-slate-700/50 transition-all hover:border-blue-500/50">
      <CardContent className="p-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-500/20">
          {icon}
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

function getStatusIcon(status: string) {
  switch (status) {
    case 'approved':
      return <CheckCircle className="h-5 w-5 text-green-400" />
    case 'pending':
      return <Clock className="h-5 w-5 text-orange-400" />
    case 'rejected':
      return <XCircle className="h-5 w-5 text-red-400" />
    default:
      return <Clock className="h-5 w-4" />
  }
}

function getStatusColor(status: string) {
  switch (status) {
    case 'approved':
      return 'bg-green-500/20'
    case 'pending':
      return 'bg-orange-500/20'
    case 'rejected':
      return 'bg-red-500/20'
    default:
      return 'bg-slate-500/20'
  }
}

function getStatusBadgeClass(status: string) {
  switch (status) {
    case 'approved':
      return 'border-green-500/30 text-green-300'
    case 'pending':
      return 'border-orange-500/30 text-orange-300'
    case 'rejected':
      return 'border-red-500/30 text-red-300'
    default:
      return 'border-slate-500/30'
  }
}
