import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: { id: string } },
) {
  try {
    const exam = await prisma.exam.findUnique({
      where: { id: params.id },
      include: {
        questions: {
          include: {
            options: {
              select: {
                id: true,
                content: true,
                order: true,
                // isCorrect intentionally omitted
              },
              orderBy: { order: "asc" },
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

    if (!exam) {
      return NextResponse.json({ error: "Examen non trouvé" }, { status: 404 });
    }

    return NextResponse.json(exam);
  } catch (error) {
    console.error("Erreur lors de la récupération de l'examen:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
