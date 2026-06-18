import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth()
    const courseId = params.id

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        exams: {
          where: { isPublished: true },
          include: {
            _count: {
              select: {
                attempts: true,
              },
            },
          },
        },
        _count: {
          select: {
            enrollments: true,
          },
        },
      },
    })

    if (!course) {
      return NextResponse.json(
        { error: 'Cours non trouvé' },
        { status: 404 }
      )
    }

    // Vérifier si l'utilisateur est inscrit
    let isEnrolled = false
    let enrollment = null
    if (session?.user?.id) {
      enrollment = await prisma.courseEnrollment.findUnique({
        where: {
          userId_courseId: {
            userId: session.user.id,
            courseId: courseId,
          },
        },
      })
      isEnrolled = !!enrollment
    }

    return NextResponse.json({
      course: {
        id: course.id,
        title: course.title,
        description: course.description,
        thumbnail: course.thumbnail,
        category: course.category,
        difficulty: course.difficulty,
        estimatedHours: course.estimatedHours,
        enrollments: course._count.enrollments,
        isEnrolled,
        enrollment,
        exams: course.exams.map(exam => ({
          id: exam.id,
          title: exam.title,
          description: exam.description,
          timeLimit: exam.timeLimit,
          passingScore: exam.passingScore,
          totalPoints: exam.totalPoints,
          difficulty: exam.difficulty,
          attempts: exam._count.attempts,
        })),
      },
    })
  } catch (error) {
    console.error('Erreur lors de la récupération du cours:', error)
    return NextResponse.json(
      { error: 'Erreur serveur lors de la récupération du cours' },
      { status: 500 }
    )
  }
}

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

    const courseId = params.id

    // Vérifier si le cours existe
    const course = await prisma.course.findUnique({
      where: { id: courseId },
    })

    if (!course) {
      return NextResponse.json(
        { error: 'Cours non trouvé' },
        { status: 404 }
      )
    }

    // Vérifier si déjà inscrit
    const existingEnrollment = await prisma.courseEnrollment.findUnique({
      where: {
        userId_courseId: {
          userId: session.user.id,
          courseId: courseId,
        },
      },
    })

    if (existingEnrollment) {
      return NextResponse.json(
        { error: 'Déjà inscrit à ce cours' },
        { status: 400 }
      )
    }

    // Créer l'inscription
    const enrollment = await prisma.courseEnrollment.create({
      data: {
        userId: session.user.id,
        courseId: courseId,
      },
    })

    return NextResponse.json({
      success: true,
      enrollment,
    })
  } catch (error) {
    console.error('Erreur lors de l\'inscription au cours:', error)
    return NextResponse.json(
      { error: 'Erreur serveur lors de l\'inscription au cours' },
      { status: 500 }
    )
  }
}
