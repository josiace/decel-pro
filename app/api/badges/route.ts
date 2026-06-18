import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const session = await (await import('@/lib/auth')).auth()

    let earnedBadges: any[] = []
    let availableBadges: any[] = []
    let stats: any = {
      totalBadges: 0,
      earnedBadges: 0,
      common: 0,
      rare: 0,
      epic: 0,
      legendary: 0,
      completionRate: 0,
    }

    if (session?.user?.email) {
      const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        include: {
          userBadges: {
            include: {
              badge: true,
            },
          },
        },
      })

      if (user) {
        const allBadges = await prisma.badge.findMany()

        earnedBadges = user.userBadges.map(ub => ({
          id: ub.badge.id,
          title: ub.badge.title,
          icon: ub.badge.icon,
          rarity: ub.badge.rarity,
          unlockedAt: new Intl.RelativeTimeFormat('fr', { numeric: 'auto' }).format(
            Math.floor((new Date().getTime() - ub.unlockedAt.getTime()) / (1000 * 60 * 60 * 24)),
            'day'
          ),
          progress: 100,
        }))

        const earnedBadgeIds = user.userBadges.map(ub => ub.badgeId)
        availableBadges = allBadges
          .filter(b => !earnedBadgeIds.includes(b.id))
          .map(b => ({
            id: b.id,
            title: b.title,
            icon: b.icon,
            rarity: b.rarity,
            requirement: JSON.stringify(b.requirement),
            progress: 0,
          }))

        stats = {
          totalBadges: allBadges.length,
          earnedBadges: earnedBadges.length,
          common: earnedBadges.filter(b => b.rarity === 'COMMON').length,
          rare: earnedBadges.filter(b => b.rarity === 'RARE').length,
          epic: earnedBadges.filter(b => b.rarity === 'EPIC').length,
          legendary: earnedBadges.filter(b => b.rarity === 'LEGENDARY').length,
          completionRate: Math.round((earnedBadges.length / allBadges.length) * 100),
        }
      }
    }

    return NextResponse.json({
      earnedBadges,
      availableBadges,
      stats,
    })
  } catch (error) {
    console.error('Erreur lors de la récupération des badges:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
