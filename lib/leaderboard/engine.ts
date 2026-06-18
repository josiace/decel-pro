import { prisma } from '@/lib/prisma'

export class LeaderboardEngine {
  /**
   * Update leaderboard entries for all users
   */
  static async updateLeaderboards() {
    // Update global leaderboard
    await this.updateLeaderboard('GLOBAL')

    // Update weekly leaderboard
    await this.updateLeaderboard('WEEKLY', this.getWeekPeriod())

    // Update monthly leaderboard
    await this.updateLeaderboard('MONTHLY', this.getMonthPeriod())
  }

  /**
   * Update a specific leaderboard
   */
  static async updateLeaderboard(type: 'GLOBAL' | 'WEEKLY' | 'MONTHLY' | 'FRIENDS', period?: string) {
    const users = await prisma.user.findMany({
      where: {
        role: { in: ['STUDENT', 'CONTRIBUTOR'] },
      },
      orderBy: [{ xp: 'desc' }, { level: 'desc' }],
    })

    const entries = await Promise.all(
      users.map(async (user, index) => {
        const existing = await prisma.leaderboardEntry.findUnique({
          where: {
            userId_type_period: {
              userId: user.id,
              type,
              period: period || '',
            },
          },
        })

        if (existing) {
          return await prisma.leaderboardEntry.update({
            where: { id: existing.id },
            data: {
              score: user.xp,
              rank: index + 1,
              previousRank: existing.rank,
            },
          })
        } else {
          return await prisma.leaderboardEntry.create({
            data: {
              userId: user.id,
              type,
              period: period || '',
              score: user.xp,
              rank: index + 1,
            },
          })
        }
      })
    )

    return entries
  }

  /**
   * Get leaderboard entries
   */
  static async getLeaderboard(
    type: 'GLOBAL' | 'WEEKLY' | 'MONTHLY' | 'FRIENDS',
    period?: string,
    limit = 50,
    currentUserId?: string
  ) {
    const where: any = { type }

    if (period) {
      where.period = period
    } else if (type !== 'GLOBAL') {
      where.period = type === 'WEEKLY' ? this.getWeekPeriod() : this.getMonthPeriod()
    }

    const entries = await prisma.leaderboardEntry.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            avatar: true,
            level: true,
            rank: true,
            xp: true,
          },
        },
      },
      orderBy: { rank: 'asc' },
      take: limit,
    })

    // If currentUserId is provided, find their rank even if not in top limit
    let currentUserEntry = null
    if (currentUserId) {
      currentUserEntry = await prisma.leaderboardEntry.findFirst({
        where: {
          type,
          period: period || (type !== 'GLOBAL' ? (type === 'WEEKLY' ? this.getWeekPeriod() : this.getMonthPeriod()) : ''),
          userId: currentUserId,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              username: true,
              avatar: true,
              level: true,
              rank: true,
              xp: true,
            },
          },
        },
      })
    }

    return {
      entries,
      currentUserEntry,
    }
  }

  /**
   * Get friends leaderboard
   */
  static async getFriendsLeaderboard(userId: string) {
    const friendships = await prisma.friendship.findMany({
      where: {
        OR: [{ userId }, { friendId: userId }],
        status: 'accepted',
      },
    })

    const friendIds = friendships.map((f) => (f.userId === userId ? f.friendId : f.userId))
    friendIds.push(userId)

    const users = await prisma.user.findMany({
      where: {
        id: { in: friendIds },
      },
      orderBy: [{ xp: 'desc' }, { level: 'desc' }],
    })

    return users.map((user, index) => ({
      ...user,
      rank: index + 1,
      isCurrentUser: user.id === userId,
    }))
  }

  /**
   * Get user's rank across all leaderboards
   */
  static async getUserRanks(userId: string) {
    const global = await prisma.leaderboardEntry.findFirst({
      where: { userId, type: 'GLOBAL' },
    })

    const weekly = await prisma.leaderboardEntry.findFirst({
      where: { userId, type: 'WEEKLY', period: this.getWeekPeriod() },
    })

    const monthly = await prisma.leaderboardEntry.findFirst({
      where: { userId, type: 'MONTHLY', period: this.getMonthPeriod() },
    })

    return {
      global: global?.rank || null,
      weekly: weekly?.rank || null,
      monthly: monthly?.rank || null,
    }
  }

  /**
   * Get current week period identifier
   */
  private static getWeekPeriod(): string {
    const now = new Date()
    const startOfWeek = new Date(now)
    startOfWeek.setDate(now.getDate() - now.getDay())
    startOfWeek.setHours(0, 0, 0, 0)
    return startOfWeek.toISOString().split('T')[0]
  }

  /**
   * Get current month period identifier
   */
  private static getMonthPeriod(): string {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  }

  /**
   * Get top performers
   */
  static async getTopPerformers(limit = 10) {
    return await prisma.user.findMany({
      where: {
        role: { in: ['STUDENT', 'CONTRIBUTOR'] },
      },
      orderBy: [{ xp: 'desc' }, { level: 'desc' }],
      take: limit,
      select: {
        id: true,
        name: true,
        username: true,
        avatar: true,
        level: true,
        rank: true,
        xp: true,
        examsCompleted: true,
        successRate: true,
      },
    })
  }
}
