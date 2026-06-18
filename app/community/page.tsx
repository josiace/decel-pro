'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  MessageSquare, 
  Users, 
  TrendingUp, 
  Clock,
  Eye,
  ThumbsUp,
  Search,
  Plus
} from 'lucide-react'

export default function CommunityPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedCategory, setSelectedCategory] = useState('Tous les Sujets')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    async function fetchData() {
      try {
        const params = new URLSearchParams()
        if (selectedCategory !== 'Tous les Sujets') params.append('category', selectedCategory)
        if (searchQuery) params.append('search', searchQuery)

        const response = await fetch(`/api/community?${params.toString()}`)
        if (!response.ok) {
          throw new Error('Erreur lors de la récupération des discussions')
        }
        const result = await response.json()
        setData(result)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur inconnue')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [selectedCategory, searchQuery])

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

  const discussions = data?.discussions || []
  const categories = data?.categories || []
  const topContributors = data?.topContributors || []
  const studyGroups = data?.studyGroups || []
  const stats = data?.stats || {}

  const allCategories = ['Tous les Sujets', ...categories.map((c: any) => c.name)]

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 px-6 py-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Communauté</h1>
            <p className="text-slate-400">Connectez-vous, apprenez et grandissez ensemble</p>
          </div>
          <Button className="bg-gradient-to-r from-blue-600 to-purple-600">
            <Plus className="mr-2 h-4 w-4" />
            Nouvelle Discussion
          </Button>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="glass-dark relative rounded-lg border border-slate-700/50">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher des discussions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent py-3 pl-12 pr-4 text-slate-200 placeholder-slate-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Categories */}
            <div className="flex flex-wrap gap-2">
              {allCategories.map((cat: string) => (
                <Badge 
                  key={cat} 
                  variant="outline" 
                  className={`glass cursor-pointer hover:bg-blue-500/20 ${selectedCategory === cat ? 'bg-blue-500/20 border-blue-500/50' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat} {cat !== 'Tous les Sujets' && `(${categories.find((c: any) => c.name === cat)?.count || 0})`}
                </Badge>
              ))}
            </div>

            {/* Discussions */}
            <div className="space-y-4">
              {discussions.map((discussion: any) => (
                <Card key={discussion.id} className="glass-dark border-slate-700/50 transition-all hover:border-blue-500/50">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="mb-2 flex items-center gap-2">
                          {discussion.isPinned && (
                            <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30">
                              Épinglé
                            </Badge>
                          )}
                          <Badge variant="outline" className="glass">
                            {discussion.category}
                          </Badge>
                        </div>
                        <CardTitle className="text-xl">{discussion.title}</CardTitle>
                        <CardDescription className="mt-2 line-clamp-2">
                          {discussion.content}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 text-sm text-slate-400">
                        <div className="flex items-center gap-2">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 text-sm">
                            {discussion.author.name.charAt(0)}
                          </div>
                          <span>{discussion.author.name}</span>
                          <Badge variant="outline" className="glass text-xs">
                            Niv {discussion.author.level}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {discussion.createdAt}
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-slate-400">
                        <div className="flex items-center gap-1">
                          <Eye className="h-4 w-4" />
                          {discussion.views}
                        </div>
                        <div className="flex items-center gap-1">
                          <ThumbsUp className="h-4 w-4" />
                          {discussion.likes}
                        </div>
                        <div className="flex items-center gap-1">
                          <MessageSquare className="h-4 w-4" />
                          {discussion.comments}
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {discussion.tags.map((tag: any) => (
                        <Badge key={tag} variant="outline" className="glass text-xs">
                          #{tag}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Load More */}
            <div className="flex justify-center">
              <Button variant="outline" className="glass">
                Charger Plus de Discussions
              </Button>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Top Contributors */}
            <Card className="glass-dark border-slate-700/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Meilleurs Contributeurs
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {topContributors.map((contributor: any, index: number) => (
                    <div key={contributor.username} className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 text-lg">
                        {contributor.avatar}
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold">{contributor.name}</div>
                        <div className="text-sm text-slate-400">
                          Niveau {contributor.level} • {contributor.contributions} contributions
                        </div>
                      </div>
                      <Badge variant="outline" className="glass">
                        #{index + 1}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Study Groups */}
            <Card className="glass-dark border-slate-700/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Groupes d'Étude
                </CardTitle>
                <CardDescription>Rejoignez ou créez des groupes d'étude</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {studyGroups.slice(0, 3).map((group: any) => (
                    <div key={group.id} className="rounded-lg bg-slate-800/50 p-3">
                      <div className="font-semibold">{group.name}</div>
                      <div className="text-sm text-slate-400">{group.members} membres • {group.isPrivate ? 'Privé' : 'Public'}</div>
                    </div>
                  ))}
                  {studyGroups.length === 0 && (
                    <div className="text-sm text-slate-400">Aucun groupe disponible</div>
                  )}
                </div>
                <Button variant="outline" className="mt-4 w-full glass">
                  <Plus className="mr-2 h-4 w-4" />
                  Créer un Groupe
                </Button>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card className="glass-dark border-slate-700/50">
              <CardHeader>
                <CardTitle>Statistiques de la Communauté</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Total des Discussions</span>
                    <span className="font-semibold">{stats.totalDiscussions || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Membres Actifs</span>
                    <span className="font-semibold">{stats.activeMembers || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Groupes d'Étude</span>
                    <span className="font-semibold">{stats.totalStudyGroups || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Publications Quotidiennes</span>
                    <span className="font-semibold">{stats.dailyPosts || 0}</span>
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
