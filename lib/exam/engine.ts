import { prisma } from "@/lib/prisma";
import { GamificationEngine } from "../gamification/engine";
import { BadgeEngine } from "../gamification/badge-engine";

export class ExamEngine {
  /**
   * Create a new exam
   */
  static async createExam(data: {
    title: string;
    description?: string;
    courseId?: string;
    timeLimit?: number;
    passingScore?: number;
    difficulty?: string;
    createdBy?: string;
  }) {
    return await prisma.exam.create({
      data,
    });
  }

  /**
   * Add a question to an exam
   */
  static async addQuestion(
    examId: string,
    data: {
      content: string;
      points?: number;
      order?: number;
      explanation?: string;
      options: Array<{ content: string; isCorrect: boolean; order?: number }>;
    },
  ) {
    const question = await prisma.question.create({
      data: {
        examId,
        content: data.content,
        points: data.points || 1,
        order: data.order || 0,
        explanation: data.explanation,
      },
    });

    // Create options
    for (const option of data.options) {
      await prisma.option.create({
        data: {
          questionId: question.id,
          content: option.content,
          isCorrect: option.isCorrect,
          order: option.order || 0,
        },
      });
    }

    // Update exam total points
    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      include: { questions: true },
    });

    if (exam) {
      const totalPoints =
        exam.questions.reduce((sum, q) => sum + q.points, 0) +
        (data.points || 1);
      await prisma.exam.update({
        where: { id: examId },
        data: { totalPoints },
      });
    }

    return question;
  }

  /**
   * Start an exam attempt
   */
  static async startExam(userId: string, examId: string) {
    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      include: {
        questions: {
          include: { options: true },
          orderBy: { order: "asc" },
        },
      },
    });

    if (!exam) throw new Error("Exam not found");
    if (!exam.isPublished) throw new Error("Exam is not published");

    const attempt = await prisma.examAttempt.create({
      data: {
        userId,
        examId,
        startedAt: new Date(),
      },
    });

    return {
      attempt,
      exam: {
        ...exam,
        questions: exam.questions.map((q) => ({
          ...q,
          options: q.options.map((o) => ({
            ...o,
            isCorrect: undefined, // Hide correct answers
          })),
        })),
      },
    };
  }

  /**
   * Submit exam answers
   */
  static async submitExam(
    attemptId: string,
    answers: Array<{ questionId: string; selectedOptions: string[] }>,
  ) {
    const attempt = await prisma.examAttempt.findUnique({
      where: { id: attemptId },
      include: {
        exam: {
          include: { questions: { include: { options: true } } },
        },
      },
    });

    if (!attempt) throw new Error("Attempt not found");
    if (attempt.completedAt) throw new Error("Exam already completed");

    let score = 0;
    let totalPoints = 0;
    const results: Array<{
      questionId: string;
      correct: boolean;
      earnedPoints: number;
      correctOptions: string[];
    }> = [];

    // Grade each question
    for (const question of attempt.exam.questions) {
      totalPoints += question.points;
      const userAnswer = answers.find((a) => a.questionId === question.id);
      // userAnswer.selectedOptions is already an array from the API
      const selectedOptions = userAnswer?.selectedOptions || [];

      // Get correct option IDs
      const correctOptionIds = question.options
        .filter((o) => o.isCorrect)
        .map((o) => o.id);

      // Check if answer is correct (all correct options selected, no incorrect ones)
      const allCorrectSelected = correctOptionIds.every((id) =>
        selectedOptions.includes(id),
      );
      const noIncorrectSelected = selectedOptions.every((id) =>
        correctOptionIds.includes(id),
      );
      const isCorrect =
        allCorrectSelected && noIncorrectSelected && selectedOptions.length > 0;

      if (isCorrect) {
        score += question.points;
      }

      results.push({
        questionId: question.id,
        correct: isCorrect,
        earnedPoints: isCorrect ? question.points : 0,
        correctOptions: correctOptionIds,
      });

      // Save answer
      await prisma.answer.create({
        data: {
          attemptId,
          questionId: question.id,
          selectedOptions: JSON.stringify(selectedOptions), // SQLite: convert array to JSON string
        },
      });
    }

    const percentage = totalPoints > 0 ? (score / totalPoints) * 100 : 0;
    const passed = percentage >= attempt.exam.passingScore;

    // Calculate time spent
    const timeSpent = Math.floor(
      (new Date().getTime() - attempt.startedAt.getTime()) / 1000,
    );

    // Update attempt
    const updatedAttempt = await prisma.examAttempt.update({
      where: { id: attemptId },
      data: {
        score,
        totalPoints,
        percentage,
        passed,
        completedAt: new Date(),
        timeSpent,
      },
    });

    // Update user statistics
    const user = await prisma.user.findUnique({
      where: { id: attempt.userId },
    });

    if (user) {
      const newExamsCompleted = user.examsCompleted + 1;
      const newTotalScore = user.totalScore + score;
      const newSuccessRate = (newTotalScore / (newExamsCompleted * 100)) * 100;

      await prisma.user.update({
        where: { id: attempt.userId },
        data: {
          examsCompleted: newExamsCompleted,
          totalScore: newTotalScore,
          successRate: newSuccessRate,
        },
      });
    }

    // Calculate XP
    let xpGained = 0;
    let xpLost = 0;

    if (passed) {
      xpGained = percentage === 100 ? 100 : 75;
      await GamificationEngine.addXP(
        attempt.userId,
        xpGained,
        "exam",
        `Exam passed: ${attempt.exam.title}`,
      );
    } else {
      xpLost = 25;
      await GamificationEngine.removeXP(
        attempt.userId,
        xpLost,
        "exam_penalty",
        `Exam failed: ${attempt.exam.title}`,
      );
    }

    // Update attempt with XP
    await prisma.examAttempt.update({
      where: { id: attemptId },
      data: { xpGained, xpLost },
    });

    // Check for badges
    await BadgeEngine.checkBadges(attempt.userId);

    return {
      attempt: updatedAttempt,
      results,
      xpGained,
      xpLost,
    };
  }

  /**
   * Get exam results with detailed feedback
   */
  static async getExamResults(attemptId: string) {
    const attempt = await prisma.examAttempt.findUnique({
      where: { id: attemptId },
      include: {
        exam: {
          include: {
            questions: {
              include: { options: true },
              orderBy: { order: "asc" },
            },
          },
        },
        answers: true,
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            avatar: true,
          },
        },
      },
    });

    if (!attempt) throw new Error("Attempt not found");

    // Calculate detailed results
    const detailedResults = attempt.exam.questions.map((question) => {
      const answer = attempt.answers.find((a) => a.questionId === question.id);
      // SQLite: parse JSON string back to array
      const selectedOptions = answer?.selectedOptions
        ? JSON.parse(answer.selectedOptions)
        : [];
      const correctOptions = question.options
        .filter((o) => o.isCorrect)
        .map((o) => o.id);

      const allCorrectSelected = correctOptions.every((id: string) =>
        selectedOptions.includes(id),
      );
      const noIncorrectSelected = selectedOptions.every((id: string) =>
        correctOptions.includes(id),
      );
      const isCorrect =
        allCorrectSelected && noIncorrectSelected && selectedOptions.length > 0;

      return {
        question: {
          ...question,
          options: question.options.map((o) => ({
            ...o,
            isCorrect: undefined, // Hide in results
          })),
        },
        selectedOptions,
        isCorrect,
        earnedPoints: isCorrect ? question.points : 0,
        correctOptions,
        explanation: question.explanation,
      };
    });

    return {
      attempt,
      detailedResults,
    };
  }

  /**
   * Get user's exam history
   */
  static async getUserExamHistory(userId: string, limit = 20) {
    return await prisma.examAttempt.findMany({
      where: { userId },
      include: {
        exam: {
          select: {
            id: true,
            title: true,
            difficulty: true,
          },
        },
      },
      orderBy: { completedAt: "desc" },
      take: limit,
    });
  }

  /**
   * Get exam by ID (without answers)
   */
  static async getExam(examId: string) {
    return await prisma.exam.findUnique({
      where: { id: examId },
      include: {
        questions: {
          include: {
            options: {
              select: {
                id: true,
                content: true,
                order: true,
              },
            },
          },
          orderBy: { order: "asc" },
        },
        course: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });
  }

  /**
   * List all published exams
   */
  static async listExams(filters?: {
    courseId?: string;
    difficulty?: string;
    limit?: number;
    offset?: number;
  }) {
    const where: any = {
      isPublished: true,
    };

    if (filters?.courseId) {
      where.courseId = filters.courseId;
    }

    if (filters?.difficulty) {
      where.difficulty = filters.difficulty;
    }

    return await prisma.exam.findMany({
      where,
      include: {
        course: {
          select: {
            id: true,
            title: true,
          },
        },
        _count: {
          select: {
            questions: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: filters?.limit || 20,
      skip: filters?.offset || 0,
    });
  }
}
