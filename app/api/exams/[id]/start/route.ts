import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      )
    }

    const examId = params.id

    // Vérifier si l'examen existe
    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      include: {
        questions: {
          include: {
            options: true,
          },
          orderBy: { order: 'asc' },
        },
      },
    })

    if (!exam) {
      return NextResponse.json(
        { error: 'Examen non trouvé' },
        { status: 404 }
      )
    }

    if (!exam.isPublished) {
      return NextResponse.json(
        { error: 'Cet examen n\'est pas publié' },
        { status: 403 }
      )
    }

    // Créer une nouvelle tentative d'examen
    const attempt = await prisma.examAttempt.create({
      data: {
        userId: session.user.id,
        examId: examId,
        startedAt: new Date(),
      },
    })

    return NextResponse.json({
      success: true,
      attempt: {
        id: attempt.id,
        examId: exam.id,
        title: exam.title,
        description: exam.description,
        timeLimit: exam.timeLimit,
        passingScore: exam.passingScore,
        questions: exam.questions.map(q => ({
          id: q.id,
          content: q.content,
          points: q.points,
          order: q.order,
          options: q.options.map(o => ({
            id: o.id,
            content: o.content,
            order: o.order,
          })),
        })),
      },
    })
  } catch (error) {
    console.error('Erreur lors du démarrage de l\'examen:', error)
    return NextResponse.json(
      { error: 'Erreur serveur lors du démarrage de l\'examen' },
      { status: 500 }
    )
  }
}
