import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { processExamCompletion } from "@/lib/gamification";

const submitSchema = z.object({
  answers: z.record(z.string(), z.array(z.string())),
  timeSpent: z.number().optional(),
});

export async function POST(
  request: Request,
  { params }: { params: { id: string } },
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    const examId = params.id;
    const body = await request.json();
    const validatedData = submitSchema.parse(body);

    // Récupérer l'examen
    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      include: {
        questions: {
          include: {
            options: true,
          },
          orderBy: { order: "asc" },
        },
      },
    });

    if (!exam) {
      return NextResponse.json({ error: "Examen non trouvé" }, { status: 404 });
    }

    // Créer une nouvelle tentative d'examen
    const attempt = await prisma.examAttempt.create({
      data: {
        userId: session.user.id,
        examId: exam.id,
        startedAt: new Date(),
        timeSpent: validatedData.timeSpent || 0,
      },
    });

    // Calculer le score
    let totalPoints = 0;
    let earnedPoints = 0;
    const questionResults: any[] = [];

    for (const question of exam.questions) {
      totalPoints += question.points;

      const userAnswer = validatedData.answers[question.id] || [];
      const correctOptions = question.options
        .filter((o) => o.isCorrect)
        .map((o) => o.id);

      const isCorrect =
        userAnswer.length === correctOptions.length &&
        userAnswer.every((id) => correctOptions.includes(id));

      if (isCorrect) {
        earnedPoints += question.points;
      }

      questionResults.push({
        questionId: question.id,
        content: question.content,
        points: question.points,
        selectedOptions: userAnswer,
        correctOptions,
        isCorrect,
        explanation: question.explanation,
      });

      // Enregistrer la réponse
      await prisma.answer.create({
        data: {
          attemptId: attempt.id,
          questionId: question.id,
          selectedOptions: JSON.stringify(userAnswer), // SQLite: convert array to JSON string
        },
      });
    }

    const percentage = totalPoints > 0 ? (earnedPoints / totalPoints) * 100 : 0;
    const passed = percentage >= exam.passingScore;

    // Mettre à jour la tentative
    const updatedAttempt = await prisma.examAttempt.update({
      where: { id: attempt.id },
      data: {
        score: earnedPoints,
        totalPoints,
        percentage,
        passed,
        timeSpent: validatedData.timeSpent || 0,
        completedAt: new Date(),
      },
    });

    // Calculer le nouveau taux de réussite
    const successRateResult = await prisma.examAttempt.aggregate({
      where: {
        userId: session.user.id,
        completedAt: { not: null },
      },
      _avg: { percentage: true },
    });
    const newSuccessRate = successRateResult._avg.percentage || 0;

    // Mettre à jour les statistiques de l'utilisateur
    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        examsCompleted: { increment: 1 },
        totalScore: { increment: earnedPoints },
        successRate: {
          set: newSuccessRate,
        },
      },
    });

    // Process gamification (XP, badges, level, leaderboard)
    await processExamCompletion(
      session.user.id,
      earnedPoints,
      totalPoints,
      validatedData.timeSpent || 0,
      exam.timeLimit ?? 30,
    );

    return NextResponse.json({
      success: true,
      attemptId: updatedAttempt.id,
      attempt: {
        id: updatedAttempt.id,
        score: earnedPoints,
        totalPoints,
        percentage,
        passed,
        timeSpent: updatedAttempt.timeSpent,
        completedAt: updatedAttempt.completedAt,
      },
      questionResults,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 },
      );
    }

    console.error("Erreur lors de la soumission de l'examen:", error);
    return NextResponse.json(
      { error: "Erreur serveur lors de la soumission de l'examen" },
      { status: 500 },
    );
  }
}
