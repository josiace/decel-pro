'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select } from '@/components/ui/select'
import { BookOpen, Clock, Users, Star } from 'lucide-react'

export default function CoursesPage() {
  const [courses, setCourses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    category: 'Tous',
    difficulty: 'Tous',
  })

  useEffect(() => {
    async function fetchCourses() {
      try {
        const params = new URLSearchParams()
        if (filters.category !== 'Tous') params.append('category', filters.category)
        if (filters.difficulty !== 'Tous') params.append('difficulty', filters.difficulty)

        const response = await fetch(`/api/courses?${params}`)
        if (!response.ok) throw new Error('Erreur lors de la récupération des cours')
        
        const data = await response.json()
        setCourses(data.courses || [])
      } catch (error) {
        console.error('Erreur:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchCourses()
  }, [filters])

  const handleEnroll = async (courseId: string) => {
    try {
      const response = await fetch(`/api/courses/${courseId}`, {
        method: 'POST',
      })
      
      if (!response.ok) throw new Error('Erreur lors de l\'inscription')
      
      // Refresh courses
      const data = await response.json()
      if (data.success) {
        setCourses(courses.map((c: any) => 
          c.id === courseId ? { ...c, isEnrolled: true } : c
        ))
      }
    } catch (error) {
      console.error('Erreur:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 px-6 py-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center text-slate-400">Chargement...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 px-6 py-8">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Cours</h1>
          <p className="text-slate-400">Explorez nos cours et améliorez vos compétences</p>
        </div>

        {/* Filters */}
        <div className="flex gap-4">
          <div className="flex-1">
            <select
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              className="w-full px-3 py-2 bg-slate-800/50 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Tous">Toutes les catégories</option>
              <option value="Développement">Développement</option>
              <option value="Design">Design</option>
              <option value="Business">Business</option>
              <option value="Marketing">Marketing</option>
            </select>
          </div>
          <div className="flex-1">
            <select
              value={filters.difficulty}
              onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })}
              className="w-full px-3 py-2 bg-slate-800/50 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Tous">Tous les niveaux</option>
              <option value="beginner">Débutant</option>
              <option value="intermediate">Intermédiaire</option>
              <option value="advanced">Avancé</option>
            </select>
          </div>
        </div>

        {/* Courses Grid */}
        {courses.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="h-16 w-16 mx-auto text-slate-600 mb-4" />
            <p className="text-slate-400">Aucun cours trouvé</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {courses.map((course: any) => (
              <Card key={course.id} className="glass-dark border-slate-700/50 hover:border-blue-500/50 transition-all">
                <CardHeader>
                  <div className="aspect-video bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-lg mb-4 flex items-center justify-center">
                    <BookOpen className="h-12 w-12 text-blue-400" />
                  </div>
                  <CardTitle className="text-lg">{course.title}</CardTitle>
                  <CardDescription className="line-clamp-2">
                    {course.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4 text-sm text-slate-400">
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {course.estimatedHours}h
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {course.enrollments}
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4" />
                      {course.examsCount} examens
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="glass">
                      {course.category}
                    </Badge>
                    <Badge 
                      className={
                        course.difficulty === 'beginner' ? 'bg-green-500/20 text-green-400' :
                        course.difficulty === 'intermediate' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-red-500/20 text-red-400'
                      }
                    >
                      {course.difficulty}
                    </Badge>
                  </div>

                  <Button
                    className="w-full"
                    variant={course.isEnrolled ? "outline" : "default"}
                    onClick={() => handleEnroll(course.id)}
                    disabled={course.isEnrolled}
                  >
                    {course.isEnrolled ? 'Inscrit' : 'S\'inscrire'}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
