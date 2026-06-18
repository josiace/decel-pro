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
      include: {
        contributorProfile: true,
      },
    })

    if (!user) {
      return NextResponse.json({ error: 'Utilisateur non trouvé' }, { status: 404 })
    }

    const profile = user.contributorProfile

    const stats = {
      examsCreated: profile?.examsCreated || 0,
      questionsCreated: profile?.questionsCreated || 0,
      publishedContent: profile?.publishedContent || 0,
      acceptanceRate: profile?.acceptanceRate || 0,
      reputation: profile?.reputation || 0,
      totalSubmissions: profile?.totalSubmissions || 0,
      pending: (profile?.totalSubmissions || 0) - (profile?.approvedSubmissions || 0),
      approved: profile?.approvedSubmissions || 0,
      rejected: (profile?.totalSubmissions || 0) - (profile?.approvedSubmissions || 0),
    }

    const recentSubmissions = await prisma.contentSubmission.findMany({
      where: {
        contributorId: profile?.id,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 10,
    })

    return NextResponse.json({
      stats,
      recentSubmissions: recentSubmissions.map(s => ({
        id: s.id,
        title: s.title,
        type: s.type,
        status: s.status,
        submittedAt: new Intl.RelativeTimeFormat('fr', { numeric: 'auto' }).format(
          Math.floor((new Date().getTime() - new Date(s.createdAt).getTime()) / (1000 * 60 * 60 * 24)),
          'day'
        ),
        reviewedAt: s.reviewedAt ? new Intl.RelativeTimeFormat('fr', { numeric: 'auto' }).format(
          Math.floor((new Date().getTime() - new Date(s.reviewedAt).getTime()) / (1000 * 60 * 60 * 24)),
          'day'
        ) : null,
        reviewNotes: s.reviewNotes,
      })),
    })
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
