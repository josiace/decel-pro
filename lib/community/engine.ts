import { prisma } from "@/lib/prisma";
import { GamificationEngine } from "../gamification/engine";

export class CommunityEngine {
  /**
   * Create a new discussion
   */
  static async createDiscussion(
    userId: string,
    data: {
      title: string;
      content: string;
      category?: string;
      tags?: string[];
    },
  ) {
    const discussion = await prisma.discussion.create({
      data: {
        userId,
        title: data.title,
        content: data.content,
        category: data.category,
        tags: JSON.stringify(data.tags || []), // SQLite: convert array to JSON string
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
          },
        },
      },
    });

    // Award XP for creating discussion
    await GamificationEngine.addXP(
      userId,
      15,
      "discussion_created",
      `Discussion: ${data.title}`,
    );

    return discussion;
  }

  /**
   * Get discussions with pagination
   */
  static async getDiscussions(filters?: {
    category?: string;
    tags?: string[];
    limit?: number;
    offset?: number;
  }) {
    const where: any = {};

    if (filters?.category) {
      where.category = filters.category;
    }

    if (filters?.tags && filters.tags.length > 0) {
      where.tags = {
        hasSome: filters.tags,
      };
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
            rank: true,
          },
        },
        _count: {
          select: {
            comments: true,
          },
        },
      },
      orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
      take: filters?.limit || 20,
      skip: filters?.offset || 0,
    });

    return discussions;
  }

  /**
   * Get discussion by ID with comments
   */
  static async getDiscussion(discussionId: string) {
    const discussion = await prisma.discussion.findUnique({
      where: { id: discussionId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            avatar: true,
            level: true,
            rank: true,
          },
        },
        comments: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                username: true,
                avatar: true,
                level: true,
                rank: true,
              },
            },
          },
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (discussion) {
      // Increment view count
      await prisma.discussion.update({
        where: { id: discussionId },
        data: { views: { increment: 1 } },
      });
    }

    return discussion;
  }

  /**
   * Add a comment to a discussion
   */
  static async addComment(
    userId: string,
    discussionId: string,
    content: string,
  ) {
    const comment = await prisma.comment.create({
      data: {
        userId,
        discussionId,
        content,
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
          },
        },
      },
    });

    // Award XP for commenting
    await GamificationEngine.addXP(
      userId,
      5,
      "comment",
      "Comment on discussion",
    );

    return comment;
  }

  /**
   * Like a comment
   */
  static async likeComment(commentId: string) {
    const comment = await prisma.comment.update({
      where: { id: commentId },
      data: { likes: { increment: 1 } },
    });

    // Award XP to comment author for helpful comment
    if (comment.likes % 10 === 0) {
      await GamificationEngine.addXP(
        comment.userId,
        10,
        "comment_helpful",
        "Helpful comment milestone",
      );
    }

    return comment;
  }

  /**
   * Create a study group
   */
  static async createStudyGroup(
    userId: string,
    data: {
      name: string;
      description?: string;
      maxMembers?: number;
      isPrivate?: boolean;
    },
  ) {
    const inviteCode = data.isPrivate ? this.generateInviteCode() : null;

    const studyGroup = await prisma.studyGroup.create({
      data: {
        name: data.name,
        description: data.description,
        maxMembers: data.maxMembers || 50,
        isPrivate: data.isPrivate || false,
        inviteCode,
      },
    });

    // Add creator as owner
    await prisma.studyGroupMember.create({
      data: {
        userId,
        studyGroupId: studyGroup.id,
        role: "owner",
      },
    });

    return studyGroup;
  }

  /**
   * Join a study group
   */
  static async joinStudyGroup(
    userId: string,
    studyGroupId: string,
    inviteCode?: string,
  ) {
    const studyGroup = await prisma.studyGroup.findUnique({
      where: { id: studyGroupId },
      include: {
        _count: {
          select: { members: true },
        },
      },
    });

    if (!studyGroup) throw new Error("Study group not found");
    if (studyGroup._count.members >= studyGroup.maxMembers) {
      throw new Error("Study group is full");
    }

    if (studyGroup.isPrivate) {
      if (!inviteCode || inviteCode !== studyGroup.inviteCode) {
        throw new Error("Invalid invite code");
      }
    }

    const member = await prisma.studyGroupMember.create({
      data: {
        userId,
        studyGroupId,
        role: "member",
      },
    });

    return member;
  }

  /**
   * Get study groups
   */
  static async getStudyGroups(limit = 20, offset = 0) {
    return await prisma.studyGroup.findMany({
      include: {
        _count: {
          select: { members: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
    });
  }

  /**
   * Get user's study groups
   */
  static async getUserStudyGroups(userId: string) {
    const memberships = await prisma.studyGroupMember.findMany({
      where: { userId },
      include: {
        studyGroup: {
          include: {
            _count: {
              select: { members: true },
            },
          },
        },
      },
    });

    return memberships.map((m) => m.studyGroup);
  }

  /**
   * Get top contributors
   */
  static async getTopContributors(limit = 10) {
    const users = await prisma.user.findMany({
      where: {
        role: { in: ["STUDENT", "CONTRIBUTOR"] },
      },
      include: {
        _count: {
          select: {
            discussions: true,
            comments: true,
          },
        },
      },
      orderBy: [{ xp: "desc" }, { level: "desc" }],
      take: limit,
    });

    return users.map((user) => ({
      ...user,
      contributionScore:
        user._count.discussions * 10 + user._count.comments * 5,
    }));
  }

  /**
   * Search discussions
   */
  static async searchDiscussions(query: string, limit = 20) {
    return await prisma.discussion.findMany({
      where: {
        OR: [
          { title: { contains: query } }, // SQLite doesn't support case-insensitive search
          { content: { contains: query } },
          // Note: For SQLite, tags is a string field, not an array, so hasSome won't work
          // { tags: { hasSome: [query] } },
        ],
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            avatar: true,
          },
        },
        _count: {
          select: {
            comments: true,
          },
        },
      },
      take: limit,
    });
  }

  /**
   * Get discussion categories
   */
  static async getCategories() {
    const discussions = await prisma.discussion.findMany({
      select: { category: true },
      distinct: ["category"],
    });

    return discussions
      .map((d) => d.category)
      .filter((c): c is string => c !== null && c !== undefined);
  }

  /**
   * Generate a random invite code
   */
  private static generateInviteCode(): string {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let code = "";
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }
}
