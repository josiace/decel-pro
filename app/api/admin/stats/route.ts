import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await auth()
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    })

    if (!user || (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 403 })
    }

    const totalUsers = await prisma.user.count()
    const activeUsers = await prisma.user.count({
      where: {
        lastActiveDate: {
          gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        },
      },
    })
    const newUsersToday = await prisma.user.count({
      where: {
        createdAt: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
        },
      },
    })
    const totalExams = await prisma.exam.count()
    const publishedExams = await prisma.exam.count({
      where: { isPublished: true },
    })
    const pendingExams = await prisma.exam.count({
      where: { isPublished: false },
    })
    const totalDiscussions = await prisma.discussion.count()
    const pendingSubmissions = await prisma.contentSubmission.count({
      where: { status: 'pending' },
    })
    const totalXP = await prisma.user.aggregate({
      _sum: { xp: true },
    })

    const recentActivity = await prisma.activityLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
    })

    const pendingReviews = await prisma.contentSubmission.findMany({
      where: { status: 'pending' },
      take: 10,
      orderBy: { createdAt: 'desc' },
    })

    const flaggedContent = await prisma.discussion.findMany({
      where: { isLocked: true },
      take: 10,
      orderBy: { updatedAt: 'desc' },
    })

    const stats = {
      totalUsers,
      activeUsers,
      newUsersToday,
      totalExams,
      publishedExams,
      pendingExams,
      totalDiscussions,
      pendingSubmissions,
      totalXP: totalXP._sum.xp || 0,
      avgSessionDuration: '25 min',
    }

    return NextResponse.json({
      stats,
      recentActivity: recentActivity.map(a => ({
        id: a.id,
        type: a.action,
        message: a.metadata?.toString() || a.action,
        time: new Intl.RelativeTimeFormat('fr', { numeric: 'auto' }).format(
          Math.floor((new Date().getTime() - new Date(a.createdAt).getTime()) / (1000 * 60)),
          'minute'
        ),
      })),
      pendingReviews: pendingReviews.map(r => ({
        id: r.id,
        title: r.title,
        type: r.type,
        contributor: r.contributorId,
        submittedAt: new Intl.RelativeTimeFormat('fr', { numeric: 'auto' }).format(
          Math.floor((new Date().getTime() - new Date(r.createdAt).getTime()) / (1000 * 60 * 60)),
          'hour'
        ),
      })),
      flaggedContent: flaggedContent.map(c => ({
        id: c.id,
        title: c.title,
        type: 'discussion',
        reportedBy: 'admin',
        reason: 'Verrouillé',
      })),
    })
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques admin:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
