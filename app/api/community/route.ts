import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const search = searchParams.get('search')

    const where: any = {}

    if (category && category !== 'Tous les Sujets') {
      where.category = category
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
      ]
    }

    const discussions = await prisma.discussion.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            avatar: true,
            level: true,
          },
        },
        _count: {
          select: {
            comments: true,
          },
        },
      },
      orderBy: [
        { isPinned: 'desc' },
        { createdAt: 'desc' },
      ],
      take: 20,
    })

    // Récupérer les catégories avec leurs comptes
    const categories = await prisma.discussion.groupBy({
      by: ['category'],
      _count: {
        id: true,
      },
    })

    const formattedCategories = categories
      .filter(c => c.category)
      .map(c => ({
        name: c.category,
        count: c._count.id,
      }))

    // Top contributeurs
    const topContributors = await prisma.user.findMany({
      orderBy: {
        xp: 'desc',
      },
      take: 10,
      select: {
        id: true,
        name: true,
        username: true,
        avatar: true,
        level: true,
        xp: true,
      },
    })

    // Groupes d'étude
    const studyGroups = await prisma.studyGroup.findMany({
      include: {
        _count: {
          select: {
            members: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 10,
    })

    // Statistiques globales
    const totalDiscussions = await prisma.discussion.count()
    const activeMembers = await prisma.user.count({
      where: {
        lastActiveDate: {
          gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        },
      },
    })
    const totalStudyGroups = await prisma.studyGroup.count()
    const dailyPosts = await prisma.discussion.count({
      where: {
        createdAt: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
        },
      },
    })

    const stats = {
      totalDiscussions,
      activeMembers,
      totalStudyGroups,
      dailyPosts,
    }

    return NextResponse.json({
      discussions: discussions.map(d => ({
        id: d.id,
        title: d.title,
        content: d.content,
        category: d.category,
        tags: d.tags,
        isPinned: d.isPinned,
        views: d.views,
        likes: d.likes,
        comments: d._count.comments,
        createdAt: new Intl.RelativeTimeFormat('fr', { numeric: 'auto' }).format(
          Math.floor((new Date().getTime() - d.createdAt.getTime()) / (1000 * 60 * 60 * 24)),
          'day'
        ),
        author: {
          name: d.user.name,
          username: d.user.username,
          avatar: d.user.avatar,
          level: d.user.level,
        },
      })),
      categories: formattedCategories,
      topContributors: topContributors.map(c => ({
        name: c.name,
        username: c.username,
        avatar: c.avatar,
        level: c.level,
        contributions: Math.floor(c.xp / 100),
      })),
      studyGroups: studyGroups.map(g => ({
        id: g.id,
        name: g.name,
        description: g.description,
        members: g._count.members,
        isPrivate: g.isPrivate,
      })),
      stats,
    })
  } catch (error) {
    console.error('Erreur lors de la récupération des discussions:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
