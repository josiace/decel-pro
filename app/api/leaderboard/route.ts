import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "GLOBAL";

    let leaderboardEntries: any[] = [];
    let currentUserEntry: any = null;

    try {
      leaderboardEntries = await prisma.leaderboardEntry.findMany({
        where: {
          type: type as any,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              username: true,
              avatar: true,
              level: true,
              xp: true,
              rank: true,
            },
          },
        },
        orderBy: {
          rank: "asc",
        },
        take: 100,
      });
    } catch (e) {
      console.log("Pas de données de classement disponibles");
    }

    // Récupérer l'utilisateur actuel
    const session = await (await import("@/lib/auth")).auth();

    if (session?.user?.email) {
      try {
        const user = await prisma.user.findUnique({
          where: { email: session.user.email },
        });

        if (user) {
          currentUserEntry = await prisma.leaderboardEntry.findFirst({
            where: {
              userId: user.id,
              type: type as any,
            },
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  username: true,
                  avatar: true,
                  level: true,
                  xp: true,
                },
              },
            },
          });
        }
      } catch (e) {
        console.log("Utilisateur non trouvé dans le classement");
      }
    }

    return NextResponse.json({
      leaderboard: leaderboardEntries.map((entry) => ({
        rank: entry.rank,
        name: entry.user.name,
        username: entry.user.username,
        avatar: entry.user.avatar,
        level: entry.user.level,
        xp: entry.user.xp,
        rankTitle: entry.user.rank,
        change: entry.previousRank ? entry.previousRank - entry.rank : 0,
      })),
      currentUser: currentUserEntry
        ? {
            rank: currentUserEntry.rank,
            name: currentUserEntry.user.name,
            username: currentUserEntry.user.username,
            avatar: currentUserEntry.user.avatar,
            level: currentUserEntry.user.level,
            xp: currentUserEntry.user.xp,
          }
        : null,
    });
  } catch (error) {
    console.error("Erreur lors de la récupération du classement:", error);
    return NextResponse.json(
      {
        leaderboard: [],
        currentUser: null,
        error: "Erreur serveur",
      },
      { status: 500 },
    );
  }
}
