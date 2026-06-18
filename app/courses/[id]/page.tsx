'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { BookOpen, Clock, Users, Star, ArrowLeft, Play } from 'lucide-react'

export default function CourseDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [course, setCourse] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchCourse() {
      try {
        const response = await fetch(`/api/courses/${params.id}`)
        if (!response.ok) throw new Error('Erreur lors de la récupération du cours')
        
        const data = await response.json()
        setCourse(data.course)
      } catch (error) {
        console.error('Erreur:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchCourse()
  }, [params.id])

  const handleEnroll = async () => {
    try {
      const response = await fetch(`/api/courses/${params.id}`, {
        method: 'POST',
      })
      
      if (!response.ok) throw new Error('Erreur lors de l\'inscription')
      
      const data = await response.json()
      if (data.success) {
        setCourse({ ...course, isEnrolled: true })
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

  if (!course) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 px-6 py-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center text-slate-400">Cours non trouvé</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 px-6 py-8">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Header */}
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="text-slate-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour
        </Button>

        {/* Course Header */}
        <Card className="glass-dark border-slate-700/50">
          <CardHeader>
            <div className="flex gap-6">
              <div className="aspect-video w-64 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <BookOpen className="h-16 w-16 text-blue-400" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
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
                <CardTitle className="text-2xl mb-2">{course.title}</CardTitle>
                <CardDescription className="line-clamp-3">
                  {course.description}
                </CardDescription>
                <div className="flex items-center gap-6 mt-4 text-sm text-slate-400">
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {course.estimatedHours}h estimées
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    {course.enrollments} inscrits
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4" />
                    {course.exams.length} examens
                  </div>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {course.isEnrolled ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-slate-400">Progression</div>
                    <div className="text-2xl font-bold">
                      {course.enrollment?.progress || 0}%
                    </div>
                  </div>
                  <Button className="bg-gradient-to-r from-blue-600 to-purple-600">
                    <Play className="h-4 w-4 mr-2" />
                    Continuer
                  </Button>
                </div>
                <Progress value={course.enrollment?.progress || 0} className="h-2" />
              </div>
            ) : (
              <Button
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600"
                onClick={handleEnroll}
              >
                S'inscrire au cours
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Exams Section */}
        <Card className="glass-dark border-slate-700/50">
          <CardHeader>
            <CardTitle>Examens du cours</CardTitle>
            <CardDescription>
              Testez vos connaissances avec ces examens
            </CardDescription>
          </CardHeader>
          <CardContent>
            {course.exams.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                Aucun examen disponible pour ce cours
              </div>
            ) : (
              <div className="space-y-4">
                {course.exams.map((exam: any) => (
                  <div
                    key={exam.id}
                    className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg border border-slate-700"
                  >
                    <div className="flex-1">
                      <div className="font-semibold">{exam.title}</div>
                      <div className="text-sm text-slate-400 mt-1">
                        {exam.description}
                      </div>
                      <div className="flex items-center gap-4 mt-2 text-sm text-slate-500">
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {exam.timeLimit ? `${exam.timeLimit} min` : 'Sans limite'}
                        </div>
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4" />
                          {exam.passingScore}% pour réussir
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          {exam.attempts} tentatives
                        </div>
                      </div>
                    </div>
                    {course.isEnrolled && (
                      <Button
                        variant="outline"
                        className="border-slate-700"
                        onClick={() => router.push(`/exams/${exam.id}/take`)}
                      >
                        <Play className="h-4 w-4 mr-2" />
                        Commencer
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
