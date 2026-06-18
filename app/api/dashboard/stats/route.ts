import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await auth()
    
    let stats: any = {
      user: {
        id: '',
        name: '',
        username: '',
        avatar: '',
        xp: 0,
        level: 1,
        rank: 'Novice',
        currentStreak: 0,
        longestStreak: 0,
      },
      stats: {
        examsCompleted: 0,
        totalScore: 0,
        successRate: 0,
      },
      leaderboardRanks: {
        global: null,
        weekly: null,
        monthly: null,
      },
      badges: {
        earned: [],
        total: 0,
      },
      achievements: [],
      recentAttempts: [],
      nextUnlockableBadge: null,
    }

    if (session?.user?.email) {
      const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        include: {
          userBadges: {
            include: {
              badge: true
            }
          },
          userAchievements: {
            include: {
              achievement: true
            }
          },
          examAttempts: {
            orderBy: { completedAt: 'desc' },
            take: 5
          }
        }
      })

      if (user) {
        // Calculer les rangs de classement
        const globalRank = await prisma.leaderboardEntry.findFirst({
          where: {
            userId: user.id,
            type: 'GLOBAL'
          }
        })

        const weeklyRank = await prisma.leaderboardEntry.findFirst({
          where: {
            userId: user.id,
            type: 'WEEKLY'
          }
        })

        const monthlyRank = await prisma.leaderboardEntry.findFirst({
          where: {
            userId: user.id,
            type: 'MONTHLY'
          }
        })

        // Trouver le prochain badge à débloquer
        const nextBadge = await prisma.badge.findFirst({
          where: {
            NOT: {
              id: {
                in: user.userBadges.map(ub => ub.badgeId)
              }
            }
          },
          orderBy: [
            { rarity: 'asc' }
          ]
        })

        stats = {
          user: {
            id: user.id,
            name: user.name,
            username: user.username,
            avatar: user.avatar,
            xp: user.xp,
            level: user.level,
            rank: user.rank,
            currentStreak: user.currentStreak,
            longestStreak: user.longestStreak,
          },
          stats: {
            examsCompleted: user.examsCompleted,
            totalScore: user.totalScore,
            successRate: user.successRate,
          },
          leaderboardRanks: {
            global: globalRank?.rank || null,
            weekly: weeklyRank?.rank || null,
            monthly: monthlyRank?.rank || null,
          },
          badges: {
            earned: user.userBadges,
            total: await prisma.badge.count(),
          },
          achievements: user.userAchievements,
          recentAttempts: user.examAttempts,
          nextUnlockableBadge: nextBadge ? {
            title: nextBadge.title,
            rarity: nextBadge.rarity,
            progress: 0,
          } : null,
        }
      }
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
