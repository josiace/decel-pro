import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const xpSchema = z.object({
  amount: z.number(),
  type: z.string(),
  description: z.string().optional(),
  metadata: z.any().optional(),
})

export async function POST(request: Request) {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const validatedData = xpSchema.parse(body)

    // Récupérer l'utilisateur actuel
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    })

    if (!user) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 }
      )
    }

    // Calculer le nouveau XP et le niveau
    const newXP = user.xp + validatedData.amount
    const newLevel = calculateLevel(newXP)
    const newRank = calculateRank(newLevel)

    // Créer la transaction XP
    const transaction = await prisma.xPTransaction.create({
      data: {
        userId: session.user.id,
        amount: validatedData.amount,
        type: validatedData.type,
        description: validatedData.description,
        metadata: validatedData.metadata,
      },
    })

    // Mettre à jour l'utilisateur
    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        xp: newXP,
        level: newLevel,
        rank: newRank,
      },
    })

    // Vérifier si des badges doivent être débloqués
    await checkAndAwardBadges(session.user.id, newXP, newLevel)

    // Vérifier si des achievements doivent être débloqués
    await checkAndAwardAchievements(session.user.id, updatedUser)

    return NextResponse.json({
      success: true,
      transaction: {
        id: transaction.id,
        amount: transaction.amount,
        type: transaction.type,
        description: transaction.description,
      },
      user: {
        xp: updatedUser.xp,
        level: updatedUser.level,
        rank: updatedUser.rank,
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error('Erreur lors de l\'ajout de XP:', error)
    return NextResponse.json(
      { error: 'Erreur serveur lors de l\'ajout de XP' },
      { status: 500 }
    )
  }
}

// Fonction pour calculer le niveau basé sur XP
function calculateLevel(xp: number): number {
  if (xp < 100) return 1
  let level = 1
  let requiredXP = 100
  while (xp >= requiredXP) {
    level++
    requiredXP = Math.floor(100 * Math.pow(1.5, level - 1))
  }
  return level
}

// Fonction pour calculer le rang basé sur le niveau
function calculateRank(level: number): string {
  if (level >= 100) return 'Immortal'
  if (level >= 75) return 'Legend'
  if (level >= 50) return 'Grandmaster'
  if (level >= 30) return 'Master'
  if (level >= 20) return 'Expert'
  if (level >= 10) return 'Scholar'
  if (level >= 5) return 'Apprentice'
  return 'Novice'
}

// Fonction pour vérifier et attribuer des badges
async function checkAndAwardBadges(userId: string, xp: number, level: number) {
  const badges = await prisma.badge.findMany()
  
  for (const badge of badges) {
    const requirement = badge.requirement as any
    
    let shouldAward = false
    
    if (requirement.type === 'xp' && xp >= requirement.value) {
      shouldAward = true
    } else if (requirement.type === 'level' && level >= requirement.value) {
      shouldAward = true
    }
    
    if (shouldAward) {
      const existing = await prisma.userBadge.findUnique({
        where: {
          userId_badgeId: {
            userId,
            badgeId: badge.id,
          },
        },
      })
      
      if (!existing) {
        await prisma.userBadge.create({
          data: {
            userId,
            badgeId: badge.id,
            progress: 100,
          },
        })
        
        // Ajouter XP pour le badge
        await prisma.user.update({
          where: { id: userId },
          data: { xp: { increment: badge.xpReward } },
        })
      }
    }
  }
}

// Fonction pour vérifier et attribuer des achievements
async function checkAndAwardAchievements(userId: string, user: any) {
  const achievements = await prisma.achievement.findMany()
  
  for (const achievement of achievements) {
    const requirement = achievement.requirement as any
    
    let shouldAward = false
    
    if (requirement.type === 'exams' && user.examsCompleted >= requirement.value) {
      shouldAward = true
    } else if (requirement.type === 'xp' && user.xp >= requirement.value) {
      shouldAward = true
    } else if (requirement.type === 'level' && user.level >= requirement.value) {
      shouldAward = true
    } else if (requirement.type === 'streak' && user.currentStreak >= requirement.value) {
      shouldAward = true
    }
    
    if (shouldAward) {
      const existing = await prisma.userAchievement.findUnique({
        where: {
          userId_achievementId: {
            userId,
            achievementId: achievement.id,
          },
        },
      })
      
      if (!existing) {
        await prisma.userAchievement.create({
          data: {
            userId,
            achievementId: achievement.id,
          },
        })
        
        // Ajouter XP pour l'achievement
        await prisma.user.update({
          where: { id: userId },
          data: { xp: { increment: achievement.xpReward } },
        })
      }
    }
  }
}
