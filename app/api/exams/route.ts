import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const difficulty = searchParams.get('difficulty')
    const search = searchParams.get('search')

    const where: any = {
      isPublished: true,
    }

    // Only filter by category if the field exists in the schema
    if (category && category !== 'Tous') {
      try {
        where.category = category
      } catch (e) {
        // Category field might not exist in database yet
        console.log('Category filter not available')
      }
    }

    if (difficulty && difficulty !== 'Tous') {
      where.difficulty = difficulty
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ]
    }

    const exams = await prisma.exam.findMany({
      where,
      include: {
        questions: true,
        _count: {
          select: {
            attempts: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    // Calculer les statistiques pour chaque examen
    const examsWithStats = await Promise.all(
      exams.map(async (exam) => {
        const attempts = await prisma.examAttempt.findMany({
          where: { examId: exam.id, completedAt: { not: null } },
        })

        const avgScore = attempts.length > 0
          ? attempts.reduce((sum, a) => sum + (a.percentage || 0), 0) / attempts.length
          : 0

        return {
          id: exam.id,
          title: exam.title,
          description: exam.description,
          category: (exam as any).category || 'Général',
          difficulty: exam.difficulty,
          timeLimit: exam.timeLimit,
          questionCount: exam.questions.length,
          totalPoints: exam.totalPoints,
          passingScore: exam.passingScore,
          attempts: exam._count.attempts,
          avgScore: Math.round(avgScore),
          createdAt: exam.createdAt,
        }
      })
    )

    // Statistiques globales
    const totalExams = await prisma.exam.count({ where: { isPublished: true } })
    const totalAttempts = await prisma.examAttempt.count()
    const avgScoreAll = await prisma.examAttempt.aggregate({
      where: { completedAt: { not: null } },
      _avg: { percentage: true },
    })
    const avgTimeAll = await prisma.examAttempt.aggregate({
      where: { completedAt: { not: null } },
      _avg: { timeSpent: true },
    })

    const stats = {
      totalExams,
      totalAttempts,
      avgScore: Math.round(avgScoreAll._avg.percentage || 0),
      avgTime: Math.round((avgTimeAll._avg.timeSpent || 0) / 60), // en minutes
    }

    return NextResponse.json({
      exams: examsWithStats,
      stats,
    })
  } catch (error) {
    console.error('Erreur lors de la récupération des examens:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
