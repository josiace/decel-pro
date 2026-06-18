"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  FileText,
  Clock,
  Users,
  TrendingUp,
  Filter,
  Search,
} from "lucide-react";

export default function ExamsPage() {
  const [exams, setExams] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const categories = [
    "Tous",
    "Programmation",
    "Développement Web",
    "Design",
    "Informatique",
    "Backend",
  ];
  const difficulties = ["Tous", "Débutant", "Intermédiaire", "Avancé"];

  const [selectedCategory, setSelectedCategory] = useState("Tous");
  const [selectedDifficulty, setSelectedDifficulty] = useState("Tous");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    async function fetchExams() {
      try {
        const params = new URLSearchParams();
        if (selectedCategory !== "Tous")
          params.append("category", selectedCategory);
        if (selectedDifficulty !== "Tous")
          params.append("difficulty", selectedDifficulty);
        if (searchQuery) params.append("search", searchQuery);

        const response = await fetch(`/api/exams?${params.toString()}`);
        if (!response.ok) {
          throw new Error("Erreur lors de la récupération des examens");
        }
        const data = await response.json();
        setExams(data.exams);
        setStats(data.stats);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erreur inconnue");
      } finally {
        setLoading(false);
      }
    }

    fetchExams();
  }, [selectedCategory, selectedDifficulty, searchQuery]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 px-6 py-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center text-slate-400">Chargement...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 px-6 py-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center text-red-400">Erreur: {error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 px-6 py-8">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Examens</h1>
            <p className="text-slate-400">
              Testez vos connaissances et gagnez de l'XP
            </p>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col gap-4 md:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher des examens..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full glass-dark rounded-lg border border-slate-700/50 bg-transparent py-3 pl-12 pr-4 text-slate-200 placeholder-slate-400 focus:outline-none focus:border-blue-500/50"
            />
          </div>
          <div className="flex gap-3">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="glass-dark rounded-lg border border-slate-700/50 bg-transparent px-4 py-3 text-slate-200 focus:outline-none focus:border-blue-500/50"
            >
              {categories.map((cat: string) => (
                <option key={cat} value={cat} className="bg-slate-900">
                  {cat}
                </option>
              ))}
            </select>
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="glass-dark rounded-lg border border-slate-700/50 bg-transparent px-4 py-3 text-slate-200 focus:outline-none focus:border-blue-500/50"
            >
              {difficulties.map((diff: string) => (
                <option key={diff} value={diff} className="bg-slate-900">
                  {diff}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="grid gap-4 md:grid-cols-4">
          <StatCard
            icon={<FileText className="h-5 w-5" />}
            label="Total Examens"
            value={stats?.totalExams || 0}
          />
          <StatCard
            icon={<Users className="h-5 w-5" />}
            label="Total Tentatives"
            value={stats?.totalAttempts || 0}
          />
          <StatCard
            icon={<TrendingUp className="h-5 w-5" />}
            label="Score Moyen"
            value={`${stats?.avgScore || 0}%`}
          />
          <StatCard
            icon={<Clock className="h-5 w-5" />}
            label="Temps Moyen"
            value={`${stats?.avgTime || 0} min`}
          />
        </div>

        {/* Exam Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {exams.map((exam: any) => (
            <Card
              key={exam.id}
              className="glass-dark border-slate-700/50 transition-all hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-500/10"
            >
              <CardHeader>
                <div className="mb-3 flex items-center justify-between">
                  <Badge variant="outline" className="glass">
                    {getCategoryLabel(exam.category)}
                  </Badge>
                  {exam.isPopular && (
                    <Badge className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-blue-300 border-blue-500/30">
                      Populaire
                    </Badge>
                  )}
                </div>
                <CardTitle className="text-xl">{exam.title}</CardTitle>
                <CardDescription className="line-clamp-2">
                  {exam.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4 grid grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center gap-2 text-slate-400">
                    <Clock className="h-4 w-4" />
                    {exam.timeLimit} min
                  </div>
                  <div className="flex items-center gap-2 text-slate-400">
                    <FileText className="h-4 w-4" />
                    {exam.questionCount || exam.questions?.length || 0}{" "}
                    questions
                  </div>
                  <div className="flex items-center gap-2 text-slate-400">
                    <Users className="h-4 w-4" />
                    {exam.attempts} tentatives
                  </div>
                  <div className="flex items-center gap-2 text-slate-400">
                    <TrendingUp className="h-4 w-4" />
                    {exam.avgScore}% moy
                  </div>
                </div>
                <div className="mb-4">
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="text-slate-400">Difficulté</span>
                    <Badge
                      variant="outline"
                      className={getDifficultyClass(exam.difficulty)}
                    >
                      {getDifficultyLabel(exam.difficulty)}
                    </Badge>
                  </div>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="text-slate-400">Score de Réussite</span>
                    <span className="font-semibold">{exam.passingScore}%</span>
                  </div>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="text-slate-400">Points Totaux</span>
                    <span className="font-semibold">{exam.totalPoints} XP</span>
                  </div>
                </div>
                <Link href={`/exams/${exam.id}/take`}>
                  <Button className="w-full bg-gradient-to-r from-blue-600 to-purple-600">
                    Commencer l'Examen
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Load More */}
        <div className="flex justify-center">
          <Button variant="outline" className="glass">
            Charger Plus d'Examens
          </Button>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }: any) {
  return (
    <div className="glass-dark rounded-lg border border-slate-700/50 p-4">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-500/20 text-blue-400">
          {icon}
        </div>
        <div>
          <div className="text-lg font-bold">{value}</div>
          <div className="text-sm text-slate-400">{label}</div>
        </div>
      </div>
    </div>
  );
}

function getDifficultyClass(difficulty: string) {
  switch (difficulty) {
    case "beginner":
      return "border-green-500/30 text-green-300";
    case "intermediate":
      return "border-yellow-500/30 text-yellow-300";
    case "advanced":
      return "border-red-500/30 text-red-300";
    default:
      return "border-slate-500/30";
  }
}

function getDifficultyLabel(difficulty: string) {
  switch (difficulty) {
    case "beginner":
      return "Débutant";
    case "intermediate":
      return "Intermédiaire";
    case "advanced":
      return "Avancé";
    default:
      return difficulty;
  }
}

function getCategoryLabel(category: string) {
  switch (category) {
    case "Programming":
      return "Programmation";
    case "Web Development":
      return "Développement Web";
    case "Design":
      return "Design";
    case "Computer Science":
      return "Informatique";
    case "Backend":
      return "Backend";
    default:
      return category;
  }
}
