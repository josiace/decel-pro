import { prisma } from "@/lib/prisma";
import { GamificationEngine } from "../gamification/engine";

export class ContributorEngine {
  /**
   * Apply to become a contributor
   */
  static async applyToBecomeContributor(userId: string, bio?: string) {
    // Check if user already has a contributor profile
    const existing = await prisma.contributorProfile.findUnique({
      where: { userId },
    });

    if (existing) {
      throw new Error("User already has a contributor profile");
    }

    // Create contributor profile
    const profile = await prisma.contributorProfile.create({
      data: {
        userId,
        bio,
      },
    });

    // Update user role
    await prisma.user.update({
      where: { id: userId },
      data: { role: "CONTRIBUTOR" },
    });

    return profile;
  }

  /**
   * Submit content for review
   */
  static async submitContent(
    contributorId: string,
    data: {
      type: "exam" | "question";
      title: string;
      content: any;
    },
  ) {
    const submission = await prisma.contentSubmission.create({
      data: {
        contributorId,
        type: data.type,
        title: data.title,
        content: data.content,
        status: "pending",
      },
    });

    // Update contributor stats
    await prisma.contributorProfile.update({
      where: { id: contributorId },
      data: {
        totalSubmissions: { increment: 1 },
      },
    });

    return submission;
  }

  /**
   * Review content submission
   */
  static async reviewSubmission(
    submissionId: string,
    approved: boolean,
    reviewNotes?: string,
    reviewerId?: string,
  ) {
    const submission = await prisma.contentSubmission.findUnique({
      where: { id: submissionId },
    });

    if (!submission) throw new Error("Submission not found");
    if (submission.status !== "pending")
      throw new Error("Submission already reviewed");

    const updated = await prisma.contentSubmission.update({
      where: { id: submissionId },
      data: {
        status: approved ? "approved" : "rejected",
        reviewNotes,
        reviewedBy: reviewerId,
        reviewedAt: new Date(),
      },
    });

    // Update contributor stats
    const profile = await prisma.contributorProfile.update({
      where: { id: submission.contributorId },
      data: {
        approvedSubmissions: approved ? { increment: 1 } : undefined,
        acceptanceRate: {
          increment: approved ? 1 : 0,
        },
      },
    });

    // If approved, create the actual content
    if (approved) {
      if (submission.type === "exam") {
        await this.createApprovedExam(submission.content);
      } else if (submission.type === "question") {
        await this.createApprovedQuestion(submission.content);
      }

      // Award XP to contributor
      await GamificationEngine.addXP(
        submission.contributorId,
        100,
        "contribution_approved",
        `Content approved: ${submission.title}`,
      );
    }

    return { submission: updated, profile };
  }

  /**
   * Get contributor profile
   */
  static async getContributorProfile(userId: string) {
    const profile = await prisma.contributorProfile.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            avatar: true,
            email: true,
            level: true,
            rank: true,
            xp: true,
          },
        },
      },
    });

    if (!profile) return null;

    // Calculate acceptance rate
    const acceptanceRate =
      profile.totalSubmissions > 0
        ? (profile.approvedSubmissions / profile.totalSubmissions) * 100
        : 0;

    return {
      ...profile,
      acceptanceRate,
    };
  }

  /**
   * Get contributor submissions
   */
  static async getContributorSubmissions(contributorId: string, limit = 20) {
    return await prisma.contentSubmission.findMany({
      where: { contributorId },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  }

  /**
   * Get pending submissions for review
   */
  static async getPendingSubmissions(limit = 20) {
    return await prisma.contentSubmission.findMany({
      where: { status: "pending" },
      orderBy: { createdAt: "asc" },
      take: limit,
    });
  }

  /**
   * Get top contributors
   */
  static async getTopContributors(limit = 10) {
    return await prisma.contributorProfile.findMany({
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
      orderBy: [{ reputation: "desc" }, { publishedContent: "desc" }],
      take: limit,
    });
  }

  /**
   * Update contributor reputation
   */
  static async updateReputation(contributorId: string, amount: number) {
    return await prisma.contributorProfile.update({
      where: { id: contributorId },
      data: {
        reputation: { increment: amount },
      },
    });
  }

  /**
   * Create approved exam from submission
   */
  private static async createApprovedExam(content: any) {
    const exam = await prisma.exam.create({
      data: {
        title: content.title,
        description: content.description,
        courseId: content.courseId,
        timeLimit: content.timeLimit,
        passingScore: content.passingScore,
        difficulty: content.difficulty,
        isPublished: false, // Requires admin approval before publishing
      },
    });

    // Create questions
    for (const questionData of content.questions) {
      const question = await prisma.question.create({
        data: {
          examId: exam.id,
          content: questionData.content,
          points: questionData.points,
          order: questionData.order,
          explanation: questionData.explanation,
        },
      });

      // Create options
      for (const optionData of questionData.options) {
        await prisma.option.create({
          data: {
            questionId: question.id,
            content: optionData.content,
            isCorrect: optionData.isCorrect,
            order: optionData.order,
          },
        });
      }
    }

    return exam;
  }

  /**
   * Create approved question from submission
   */
  private static async createApprovedQuestion(content: any) {
    const question = await prisma.question.create({
      data: {
        examId: content.examId,
        content: content.content,
        points: content.points,
        order: content.order,
        explanation: content.explanation,
      },
    });

    // Create options
    for (const optionData of content.options) {
      await prisma.option.create({
        data: {
          questionId: question.id,
          content: optionData.content,
          isCorrect: optionData.isCorrect,
          order: optionData.order,
        },
      });
    }

    return question;
  }

  /**
   * Get contributor statistics
   */
  static async getContributorStats(contributorId: string) {
    const profile = await prisma.contributorProfile.findUnique({
      where: { id: contributorId },
    });

    if (!profile) return null;

    const submissions = await prisma.contentSubmission.findMany({
      where: { contributorId },
    });

    const pending = submissions.filter((s) => s.status === "pending").length;
    const approved = submissions.filter((s) => s.status === "approved").length;
    const rejected = submissions.filter((s) => s.status === "rejected").length;

    return {
      ...profile,
      pending,
      approved,
      rejected,
      acceptanceRate:
        profile.totalSubmissions > 0
          ? (profile.approvedSubmissions / profile.totalSubmissions) * 100
          : 0,
    };
  }
}
