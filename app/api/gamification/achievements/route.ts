import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      )
    }

    // Récupérer tous les achievements avec le statut de l'utilisateur
    const achievements = await prisma.achievement.findMany({
      orderBy: { createdAt: 'asc' },
    })

    const userAchievements = await prisma.userAchievement.findMany({
      where: { userId: session.user.id },
      include: {
        achievement: true,
      },
    })

    const userAchievementIds = userAchievements.map(ua => ua.achievementId)

    const achievementsWithStatus = achievements.map(achievement => {
      const userAchievement = userAchievements.find(ua => ua.achievementId === achievement.id)
      const requirement = achievement.requirement as any
      
      let progress = 0
      let canUnlock = false
      
      // Calculer le progrès basé sur les statistiques de l'utilisateur
      if (requirement) {
        // Pour simplifier, nous allons juste marquer comme débloqué ou non
        // Dans une vraie application, vous calculeriez le progrès réel
        if (userAchievement) {
          progress = 100
        }
      }

      return {
        id: achievement.id,
        title: achievement.title,
        description: achievement.description,
        icon: achievement.icon,
        xpReward: achievement.xpReward,
        category: achievement.category,
        requirement: achievement.requirement,
        unlocked: userAchievement !== undefined,
        unlockedAt: userAchievement?.unlockedAt,
        progress,
      }
    })

    return NextResponse.json({
      success: true,
      achievements: achievementsWithStatus,
      total: achievements.length,
      unlocked: userAchievements.length,
    })
  } catch (error) {
    console.error('Erreur lors de la récupération des achievements:', error)
    return NextResponse.json(
      { error: 'Erreur serveur lors de la récupération des achievements' },
      { status: 500 }
    )
  }
}
