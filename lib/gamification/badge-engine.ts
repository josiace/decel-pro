import { prisma } from '@/lib/prisma'
import { GamificationEngine } from './engine'

export class BadgeEngine {
  /**
   * Create a new badge
   */
  static async createBadge(data: {
    title: string
    description: string
    icon?: string
    rarity: 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY'
    xpReward: number
    requirement: any
    category?: string
  }) {
    return await prisma.badge.create({
      data,
    })
  }

  /**
   * Award a badge to a user
   */
  static async awardBadge(userId: string, badgeId: string) {
    const existing = await prisma.userBadge.findUnique({
      where: {
        userId_badgeId: {
          userId,
          badgeId,
        },
      },
    })

    if (existing) return null

    const badge = await prisma.badge.findUnique({
      where: { id: badgeId },
    })

    if (!badge) throw new Error('Badge not found')

    const userBadge = await prisma.userBadge.create({
      data: {
        userId,
        badgeId,
        progress: 100,
      },
    })

    // Award XP for badge
    if (badge.xpReward > 0) {
      await GamificationEngine.addXP(userId, badge.xpReward, 'badge', `Badge: ${badge.title}`)
    }

    return userBadge
  }

  /**
   * Update badge progress
   */
  static async updateBadgeProgress(userId: string, badgeId: string, progress: number) {
    const userBadge = await prisma.userBadge.findUnique({
      where: {
        userId_badgeId: {
          userId,
          badgeId,
        },
      },
    })

    if (!userBadge) {
      // Create if doesn't exist
      return await prisma.userBadge.create({
        data: {
          userId,
          badgeId,
          progress,
        },
      })
    }

    const updated = await prisma.userBadge.update({
      where: {
        userId_badgeId: {
          userId,
          badgeId,
        },
      },
      data: {
        progress: Math.min(100, progress),
      },
    })

    // Award badge if progress reaches 100
    if (updated.progress >= 100) {
      await this.awardBadge(userId, badgeId)
    }

    return updated
  }

  /**
   * Check and award badges based on user activity
   */
  static async checkBadges(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        userBadges: {
          include: { badge: true },
        },
        examAttempts: true,
      },
    })

    if (!user) throw new Error('User not found')

    const earnedBadgeIds = user.userBadges.map((ub) => ub.badgeId)
    const allBadges = await prisma.badge.findMany()

    for (const badge of allBadges) {
      if (earnedBadgeIds.includes(badge.id)) continue

      const requirement = badge.requirement as any
      let shouldAward = false
      let progress = 0

      switch (requirement.type) {
        case 'exams_completed':
          progress = (user.examsCompleted / requirement.count) * 100
          shouldAward = user.examsCompleted >= requirement.count
          break

        case 'level_reached':
          progress = (user.level / requirement.level) * 100
          shouldAward = user.level >= requirement.level
          break

        case 'streak_achieved':
          progress = (user.currentStreak / requirement.days) * 100
          shouldAward = user.currentStreak >= requirement.days
          break

        case 'xp_earned':
          progress = (user.xp / requirement.xp) * 100
          shouldAward = user.xp >= requirement.xp
          break

        case 'perfect_exam':
          // Check for perfect exam attempts
          const perfectAttempts = user.examAttempts.filter(
            (attempt) => attempt.percentage === 100
          ).length
          progress = (perfectAttempts / requirement.count) * 100
          shouldAward = perfectAttempts >= requirement.count
          break
      }

      if (shouldAward) {
        await this.awardBadge(userId, badge.id)
      } else if (progress > 0) {
        await this.updateBadgeProgress(userId, badge.id, progress)
      }
    }
  }

  /**
   * Get all badges for a user
   */
  static async getUserBadges(userId: string) {
    return await prisma.userBadge.findMany({
      where: { userId },
      include: { badge: true },
      orderBy: { unlockedAt: 'desc' },
    })
  }

  /**
   * Get available badges (not yet earned)
   */
  static async getAvailableBadges(userId: string) {
    const earnedBadgeIds = (
      await prisma.userBadge.findMany({
        where: { userId },
        select: { badgeId: true },
      })
    ).map((ub) => ub.badgeId)

    return await prisma.badge.findMany({
      where: {
        id: { notIn: earnedBadgeIds },
      },
    })
  }

  /**
   * Get badges by rarity
   */
  static async getBadgesByRarity(rarity: 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY') {
    return await prisma.badge.findMany({
      where: { rarity },
    })
  }
}
