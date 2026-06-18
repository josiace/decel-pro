import { prisma } from "@/lib/prisma";

// XP rewards based on exam performance
export function calculateExamXP(
  score: number,
  totalPoints: number,
  timeSpent: number,
  timeLimit: number,
): number {
  const percentage = (score / totalPoints) * 100;
  let baseXP = Math.floor(percentage * 10); // 10 XP par pourcentage

  // Time bonus (faster completion = more XP)
  const timeRatio = timeSpent / timeLimit;
  if (timeRatio < 0.5) {
    baseXP = Math.floor(baseXP * 1.5); // 50% bonus if completed in half the time
  } else if (timeRatio < 0.75) {
    baseXP = Math.floor(baseXP * 1.25); // 25% bonus if completed in 75% of the time
  }

  // Perfect score bonus
  if (percentage === 100) {
    baseXP += 50;
  }

  // Passing bonus
  if (percentage >= 70) {
    baseXP += 25;
  }

  return Math.max(0, baseXP);
}

// Calculate level based on XP
export function calculateLevel(xp: number): number {
  // Level formula: level = sqrt(xp / 100) + 1
  return Math.floor(Math.sqrt(xp / 100)) + 1;
}

// Calculate rank based on level
export function calculateRank(level: number): string {
  if (level < 5) return "Novice";
  if (level < 10) return "Apprentice";
  if (level < 20) return "Érudit";
  if (level < 30) return "Expert";
  if (level < 40) return "Maître";
  if (level < 50) return "Grand Maître";
  return "Légendaire";
}

// Check and unlock badges
export async function checkBadgeUnlocks(userId: string): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      userBadges: true,
      examAttempts: {
        where: { completedAt: { not: null } },
      },
    },
  });

  if (!user) return;

  const earnedBadgeIds = user.userBadges.map((ub) => ub.badgeId);
  const allBadges = await prisma.badge.findMany();

  for (const badge of allBadges) {
    if (earnedBadgeIds.includes(badge.id)) continue;

    const requirement = badge.requirement as any;
    let shouldUnlock = false;

    switch (requirement.type) {
      case "exams_completed":
        shouldUnlock = user.examAttempts.length >= requirement.count;
        break;
      case "level_reached":
        shouldUnlock = user.level >= requirement.level;
        break;
      case "xp_earned":
        shouldUnlock = user.xp >= requirement.xp;
        break;
      case "streak_achieved":
        shouldUnlock = user.longestStreak >= requirement.days;
        break;
      case "perfect_exam":
        shouldUnlock = user.examAttempts.some((a) => a.percentage === 100);
        break;
    }

    if (shouldUnlock) {
      await prisma.userBadge.create({
        data: {
          userId,
          badgeId: badge.id,
          unlockedAt: new Date(),
        },
      });

      // Award badge XP
      await prisma.user.update({
        where: { id: userId },
        data: { xp: { increment: badge.xpReward } },
      });
    }
  }
}

// Update user level and rank
export async function updateUserLevel(userId: string): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) return;

  const newLevel = calculateLevel(user.xp);
  const newRank = calculateRank(newLevel);

  await prisma.user.update({
    where: { id: userId },
    data: {
      level: newLevel,
      rank: newRank,
    },
  });
}

// Update streak
export async function updateStreak(userId: string): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) return;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const lastActive = user.lastActiveDate ? new Date(user.lastActiveDate) : null;
  lastActive?.setHours(0, 0, 0, 0);

  const daysSinceLastActive = lastActive
    ? Math.floor(
        (today.getTime() - lastActive.getTime()) / (1000 * 60 * 60 * 24),
      )
    : 1;

  if (daysSinceLastActive === 1) {
    // Consecutive day
    const newStreak = user.currentStreak + 1;
    await prisma.user.update({
      where: { id: userId },
      data: {
        currentStreak: newStreak,
        longestStreak:
          newStreak > user.longestStreak ? newStreak : user.longestStreak,
        lastActiveDate: new Date(),
      },
    });
  } else if (daysSinceLastActive > 1) {
    // Streak broken
    await prisma.user.update({
      where: { id: userId },
      data: {
        currentStreak: 1,
        lastActiveDate: new Date(),
      },
    });
  } else {
    // Already active today
    await prisma.user.update({
      where: { id: userId },
      data: { lastActiveDate: new Date() },
    });
  }
}

// Update leaderboard
export async function updateLeaderboard(
  userId: string,
  xpGained: number,
): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) return;

  // Update global leaderboard
  const globalEntry = await prisma.leaderboardEntry.findFirst({
    where: {
      userId,
      type: "GLOBAL",
    },
  });

  if (globalEntry) {
    await prisma.leaderboardEntry.update({
      where: { id: globalEntry.id },
      data: {
        score: { increment: xpGained },
        previousRank: globalEntry.rank,
      },
    });
  } else {
    await prisma.leaderboardEntry.create({
      data: {
        userId,
        type: "GLOBAL",
        score: user.xp,
        rank: 0, // Will be recalculated
      },
    });
  }

  // Update weekly leaderboard
  const weeklyEntry = await prisma.leaderboardEntry.findFirst({
    where: {
      userId,
      type: "WEEKLY",
    },
  });

  if (weeklyEntry) {
    await prisma.leaderboardEntry.update({
      where: { id: weeklyEntry.id },
      data: {
        score: { increment: xpGained },
        previousRank: weeklyEntry.rank,
      },
    });
  } else {
    await prisma.leaderboardEntry.create({
      data: {
        userId,
        type: "WEEKLY",
        score: xpGained,
        rank: 0,
      },
    });
  }

  // Update monthly leaderboard
  const monthlyEntry = await prisma.leaderboardEntry.findFirst({
    where: {
      userId,
      type: "MONTHLY",
    },
  });

  if (monthlyEntry) {
    await prisma.leaderboardEntry.update({
      where: { id: monthlyEntry.id },
      data: {
        score: { increment: xpGained },
        previousRank: monthlyEntry.rank,
      },
    });
  } else {
    await prisma.leaderboardEntry.create({
      data: {
        userId,
        type: "MONTHLY",
        score: xpGained,
        rank: 0,
      },
    });
  }

  // Recalculate ranks
  await recalculateLeaderboardRanks();
}

// Recalculate leaderboard ranks
async function recalculateLeaderboardRanks(): Promise<void> {
  const types = ["GLOBAL", "WEEKLY", "MONTHLY"] as const;

  for (const type of types) {
    const entries = await prisma.leaderboardEntry.findMany({
      where: { type: type as any },
      orderBy: { score: "desc" },
    });

    for (let i = 0; i < entries.length; i++) {
      await prisma.leaderboardEntry.update({
        where: { id: entries[i].id },
        data: { rank: i + 1 },
      });
    }
  }
}

// Main function to process exam completion
export async function processExamCompletion(
  userId: string,
  score: number,
  totalPoints: number,
  timeSpent: number,
  timeLimit: number,
): Promise<void> {
  // Calculate XP
  const xpGained = calculateExamXP(score, totalPoints, timeSpent, timeLimit);

  // Update user XP
  await prisma.user.update({
    where: { id: userId },
    data: { xp: { increment: xpGained } },
  });

  // Update level and rank
  await updateUserLevel(userId);

  // Update streak
  await updateStreak(userId);

  // Check badge unlocks
  await checkBadgeUnlocks(userId);

  // Update leaderboard
  await updateLeaderboard(userId, xpGained);
}
