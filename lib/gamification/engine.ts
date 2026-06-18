import { prisma } from "@/lib/prisma";

// XP Requirements per level (exponential growth)
const XP_PER_LEVEL = (level: number) =>
  Math.floor(100 * Math.pow(1.5, level - 1));

// Rank thresholds based on level
const RANKS = [
  { level: 1, name: "Novice", icon: "🌱" },
  { level: 5, name: "Apprentice", icon: "📚" },
  { level: 10, name: "Scholar", icon: "🎓" },
  { level: 20, name: "Expert", icon: "⭐" },
  { level: 30, name: "Master", icon: "🏆" },
  { level: 50, name: "Grandmaster", icon: "👑" },
  { level: 75, name: "Legend", icon: "🌟" },
  { level: 100, name: "Immortal", icon: "💎" },
];

// XP rewards for different activities
const XP_REWARDS = {
  exam_completion: 50,
  exam_perfect: 100,
  exam_pass: 75,
  daily_login: 10,
  streak_bonus: 20,
  contribution_approved: 100,
  badge_earned: 50,
  achievement_unlocked: 75,
  discussion_created: 15,
  comment_helpful: 10,
};

export class GamificationEngine {
  /**
   * Add XP to a user and handle level progression
   */
  static async addXP(
    userId: string,
    amount: number,
    type: string,
    description?: string,
    metadata?: any,
  ) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { xpTransactions: true },
    });

    if (!user) throw new Error("User not found");

    const oldXP = user.xp;
    const oldLevel = user.level;
    const newXP = oldXP + amount;
    const newLevel = this.calculateLevel(newXP);

    // Update user
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        xp: newXP,
        level: newLevel,
        rank: this.getRank(newLevel),
      },
    });

    // Record XP transaction
    await prisma.xPTransaction.create({
      data: {
        userId,
        amount,
        type,
        description,
        metadata,
      },
    });

    // Check for level up
    const leveledUp = newLevel > oldLevel;
    if (leveledUp) {
      await this.handleLevelUp(userId, oldLevel, newLevel);
    }

    return {
      user: updatedUser,
      xpGained: amount,
      oldXP,
      newXP,
      oldLevel,
      newLevel,
      leveledUp,
    };
  }

  /**
   * Remove XP from a user (for penalties)
   */
  static async removeXP(
    userId: string,
    amount: number,
    type: string,
    description?: string,
  ) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) throw new Error("User not found");

    const newXP = Math.max(0, user.xp - amount);
    const newLevel = this.calculateLevel(newXP);

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        xp: newXP,
        level: newLevel,
        rank: this.getRank(newLevel),
      },
    });

    await prisma.xPTransaction.create({
      data: {
        userId,
        amount: -amount,
        type,
        description,
      },
    });

    return {
      user: updatedUser,
      xpLost: amount,
      newXP,
      newLevel,
    };
  }

  /**
   * Calculate level from total XP
   */
  static calculateLevel(xp: number): number {
    let level = 1;
    let xpNeeded = 0;

    while (xp >= xpNeeded) {
      level++;
      xpNeeded += XP_PER_LEVEL(level);
    }

    return level - 1;
  }

  /**
   * Get XP required for a specific level
   */
  static getXPForLevel(level: number): number {
    let totalXP = 0;
    for (let i = 1; i < level; i++) {
      totalXP += XP_PER_LEVEL(i);
    }
    return totalXP;
  }

  /**
   * Get XP progress to next level
   */
  static getLevelProgress(user: { xp: number; level: number }) {
    const currentLevelXP = this.getXPForLevel(user.level);
    const nextLevelXP = this.getXPForLevel(user.level + 1);
    const progress = user.xp - currentLevelXP;
    const needed = nextLevelXP - currentLevelXP;
    const percentage = (progress / needed) * 100;

    return {
      currentLevelXP,
      nextLevelXP,
      progress,
      needed,
      percentage: Math.min(100, Math.max(0, percentage)),
    };
  }

  /**
   * Get rank based on level
   */
  static getRank(level: number): string {
    let rank = RANKS[0];
    for (const r of RANKS) {
      if (level >= r.level) {
        rank = r;
      }
    }
    return rank.name;
  }

  /**
   * Handle level up event
   */
  static async handleLevelUp(
    userId: string,
    oldLevel: number,
    newLevel: number,
  ) {
    // Award bonus XP for leveling up
    const bonusXP = (newLevel - oldLevel) * 25;
    await this.addXP(
      userId,
      bonusXP,
      "level_up",
      `Level up bonus: ${oldLevel} → ${newLevel}`,
    );

    // Check for level-based achievements
    await this.checkLevelAchievements(userId, newLevel);
  }

  /**
   * Check and award level-based achievements
   */
  static async checkLevelAchievements(userId: string, level: number) {
    // Check for level-based achievements
    // SQLite: Can't query JSON fields directly, need to get all and filter in memory
    const allAchievements = await prisma.achievement.findMany();
    const levelAchievements = allAchievements.filter((a) => {
      try {
        const req = JSON.parse(a.requirement);
        return req.type === "level";
      } catch {
        return false;
      }
    });

    for (const achievement of levelAchievements) {
      try {
        const requiredLevel = JSON.parse(achievement.requirement);
        if (level >= requiredLevel.level) {
          await this.awardAchievement(userId, achievement.id);
        }
      } catch {
        // Skip invalid JSON
      }
    }
  }

  /**
   * Award an achievement to a user
   */
  static async awardAchievement(userId: string, achievementId: string) {
    const existing = await prisma.userAchievement.findUnique({
      where: {
        userId_achievementId: {
          userId,
          achievementId,
        },
      },
    });

    if (existing) return null;

    const achievement = await prisma.achievement.findUnique({
      where: { id: achievementId },
    });

    if (!achievement) throw new Error("Achievement not found");

    const userAchievement = await prisma.userAchievement.create({
      data: {
        userId,
        achievementId,
      },
    });

    // Award XP for achievement
    if (achievement.xpReward > 0) {
      await this.addXP(
        userId,
        achievement.xpReward,
        "achievement",
        `Achievement: ${achievement.title}`,
      );
    }

    return userAchievement;
  }

  /**
   * Update daily streak
   */
  static async updateStreak(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) throw new Error("User not found");

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lastActive = user.lastActiveDate
      ? new Date(user.lastActiveDate)
      : null;
    lastActive?.setHours(0, 0, 0, 0);

    let newStreak = user.currentStreak;
    let longestStreak = user.longestStreak;

    // Check if last active was yesterday
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (lastActive && lastActive.getTime() === yesterday.getTime()) {
      // Continue streak
      newStreak += 1;
    } else if (lastActive && lastActive.getTime() < yesterday.getTime()) {
      // Streak broken
      newStreak = 1;
    } else if (!lastActive) {
      // First time
      newStreak = 1;
    }

    if (newStreak > longestStreak) {
      longestStreak = newStreak;
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        currentStreak: newStreak,
        longestStreak,
        lastActiveDate: new Date(),
      },
    });

    // Award daily login XP
    await this.addXP(
      userId,
      XP_REWARDS.daily_login,
      "daily_login",
      "Daily login",
    );

    // Award streak bonus
    if (newStreak > 1) {
      await this.addXP(
        userId,
        XP_REWARDS.streak_bonus * newStreak,
        "streak_bonus",
        `Streak bonus: ${newStreak} days`,
      );
    }

    return {
      user: updatedUser,
      streak: newStreak,
      isStreakContinued:
        lastActive && lastActive.getTime() === yesterday.getTime(),
    };
  }

  /**
   * Get user statistics
   */
  static async getUserStats(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        userAchievements: {
          include: { achievement: true },
        },
        userBadges: {
          include: { badge: true },
        },
        xpTransactions: {
          orderBy: { createdAt: "desc" },
          take: 10,
        },
      },
    });

    if (!user) throw new Error("User not found");

    const levelProgress = this.getLevelProgress(user);

    return {
      user,
      levelProgress,
      achievements: user.userAchievements,
      badges: user.userBadges,
      recentTransactions: user.xpTransactions,
    };
  }
}
