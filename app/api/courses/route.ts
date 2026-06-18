import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const session = await auth()
    
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const difficulty = searchParams.get('difficulty')

    const where: any = {
      isPublished: true,
    }

    if (category && category !== 'Tous') {
      where.category = category
    }

    if (difficulty && difficulty !== 'Tous') {
      where.difficulty = difficulty
    }

    const courses = await prisma.course.findMany({
      where,
      include: {
        _count: {
          select: {
            enrollments: true,
            exams: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    // Si l'utilisateur est connecté, récupérer ses inscriptions
    let enrolledCourseIds: string[] = []
    if (session?.user?.id) {
      const enrollments = await prisma.courseEnrollment.findMany({
        where: { userId: session.user.id },
        select: { courseId: true },
      })
      enrolledCourseIds = enrollments.map(e => e.courseId)
    }

    const coursesWithEnrollment = courses.map(course => ({
      id: course.id,
      title: course.title,
      description: course.description,
      thumbnail: course.thumbnail,
      category: course.category,
      difficulty: course.difficulty,
      estimatedHours: course.estimatedHours,
      enrollments: course._count.enrollments,
      examsCount: course._count.exams,
      isEnrolled: enrolledCourseIds.includes(course.id),
      createdAt: course.createdAt,
    }))

    return NextResponse.json({
      courses: coursesWithEnrollment,
    })
  } catch (error) {
    console.error('Erreur lors de la récupération des cours:', error)
    return NextResponse.json(
      { error: 'Erreur serveur lors de la récupération des cours' },
      { status: 500 }
    )
  }
}
