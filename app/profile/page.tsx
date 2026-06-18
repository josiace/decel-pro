"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  User,
  Mail,
  Calendar,
  Award,
  Trophy,
  Flame,
  Target,
  Edit,
  Settings,
} from "lucide-react";

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    if (session?.user) {
      fetch("/api/dashboard/stats")
        .then((r) => r.json())
        .then((data) => setStats(data))
        .catch(console.error);
    }
  }, [session]);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 px-6 py-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center text-slate-400">Chargement...</div>
        </div>
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 px-6 py-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center text-red-400">
            Utilisateur non connecté
          </div>
        </div>
      </div>
    );
  }

  const user = stats?.user || session.user;
  const xp = user?.xp || 0;
  const level = user?.level || 1;
  const rank = user?.rank || "Novice";
  const currentStreak = user?.currentStreak || 0;
  const badgesCount = stats?.badges?.earned?.length || 0;
  const examsCompleted = stats?.stats?.examsCompleted || 0;
  const successRate = Math.round(stats?.stats?.successRate || 0);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 px-6 py-8">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Mon Profil</h1>
            <p className="text-slate-400">
              Gérez votre profil et vos statistiques
            </p>
          </div>
          <Button variant="outline" className="border-slate-700">
            <Settings className="h-4 w-4 mr-2" />
            Paramètres
          </Button>
        </div>

        {/* Profile Card */}
        <Card className="glass-dark border-slate-700/50">
          <CardHeader>
            <div className="flex items-start gap-6">
              <Avatar className="h-24 w-24 border-2 border-blue-500">
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-500 to-purple-500 text-3xl font-bold">
                  {session.user.name?.charAt(0).toUpperCase() || "U"}
                </div>
              </Avatar>
              <div className="flex-1">
                <CardTitle className="text-2xl">{session.user.name}</CardTitle>
                <CardDescription className="flex items-center gap-2 mt-1">
                  <Mail className="h-4 w-4" />
                  {session.user.email}
                </CardDescription>
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant="outline" className="glass">
                    {(session.user as any).role || "STUDENT"}
                  </Badge>
                  <Badge className="bg-gradient-to-r from-blue-500 to-purple-500">
                    {rank}
                  </Badge>
                </div>
              </div>
              <Button variant="outline" className="border-slate-700">
                <Edit className="h-4 w-4 mr-2" />
                Modifier
              </Button>
            </div>
          </CardHeader>
        </Card>

        {/* Stats Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={<Target className="h-6 w-6 text-blue-400" />}
            title="Niveau"
            value={level}
            subtitle={rank}
          />
          <StatCard
            icon={<Trophy className="h-6 w-6 text-yellow-400" />}
            title="XP Total"
            value={xp.toLocaleString()}
            subtitle="Points d'expérience"
          />
          <StatCard
            icon={<Flame className="h-6 w-6 text-orange-400" />}
            title="Série Actuelle"
            value={currentStreak}
            subtitle="Jours consécutifs"
          />
          <StatCard
            icon={<Award className="h-6 w-6 text-purple-400" />}
            title="Badges"
            value={badgesCount}
            subtitle="Badges obtenus"
          />
        </div>

        {/* Level Progress */}
        <Card className="glass-dark border-slate-700/50">
          <CardHeader>
            <CardTitle>Progression du Niveau</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Niveau {level}</span>
                <span className="text-slate-400">Niveau {level + 1}</span>
              </div>
              <Progress value={(xp % 1000) / 10} className="h-3 xp-glow" />
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">{xp % 1000} / 1000 XP</span>
                <span className="text-blue-400 font-semibold">
                  {((xp % 1000) / 10).toFixed(0)}%
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Exam Stats */}
        <Card className="glass-dark border-slate-700/50">
          <CardHeader>
            <CardTitle>Statistiques des Examens</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex items-center justify-between rounded-lg bg-slate-800/50 p-4">
                <span className="text-slate-400">Examens complétés</span>
                <span className="text-2xl font-bold">{examsCompleted}</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-800/50 p-4">
                <span className="text-slate-400">Taux de réussite</span>
                <span className="text-2xl font-bold text-green-400">
                  {successRate}%
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Account Info */}
        <Card className="glass-dark border-slate-700/50">
          <CardHeader>
            <CardTitle>Informations du Compte</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <User className="h-5 w-5 text-slate-400" />
              <div>
                <div className="text-sm text-slate-400">Nom</div>
                <div className="font-semibold">
                  {session.user.name || "Non défini"}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Mail className="h-5 w-5 text-slate-400" />
              <div>
                <div className="text-sm text-slate-400">Email</div>
                <div className="font-semibold">{session.user.email}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ icon, title, value, subtitle }: any) {
  return (
    <Card className="glass-dark border-slate-700/50">
      <CardContent className="p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-500/20">
            {icon}
          </div>
          <div>
            <div className="text-2xl font-bold">{value}</div>
            <div className="text-sm text-slate-400">{title}</div>
            <div className="text-xs text-slate-500 mt-1">{subtitle}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
