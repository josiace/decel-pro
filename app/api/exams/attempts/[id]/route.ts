import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: { id: string } },
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    const attempt = await prisma.examAttempt.findUnique({
      where: { id: params.id },
      include: {
        exam: {
          include: {
            questions: {
              include: { options: { orderBy: { order: "asc" } } },
              orderBy: { order: "asc" },
            },
          },
        },
        answers: true,
      },
    });

    if (!attempt) {
      return NextResponse.json(
        { error: "Tentative non trouvée" },
        { status: 404 },
      );
    }

    // Only the owner can see their results
    if (attempt.userId !== session.user.id) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
    }

    // Build detailed results
    const questionResults = attempt.exam.questions.map((question) => {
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
        questionId: question.id,
        content: question.content,
        points: question.points,
        selectedOptions,
        correctOptions,
        isCorrect,
        earnedPoints: isCorrect ? question.points : 0,
        explanation: question.explanation,
        options: question.options.map((o) => ({
          id: o.id,
          content: o.content,
          isCorrect: o.isCorrect,
        })),
      };
    });

    return NextResponse.json({
      attempt: {
        id: attempt.id,
        score: attempt.score,
        totalPoints: attempt.totalPoints,
        percentage: attempt.percentage,
        passed: attempt.passed,
        timeSpent: attempt.timeSpent,
        xpGained: attempt.xpGained,
        xpLost: attempt.xpLost,
        completedAt: attempt.completedAt,
        startedAt: attempt.startedAt,
      },
      exam: {
        id: attempt.exam.id,
        title: attempt.exam.title,
        passingScore: attempt.exam.passingScore,
        totalQuestions: attempt.exam.questions.length,
      },
      questionResults,
    });
  } catch (error) {
    console.error("Erreur lors de la récupération des résultats:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
