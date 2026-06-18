"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  CheckCircle,
  XCircle,
  Trophy,
  Zap,
  Clock,
  ArrowLeft,
  AlertCircle,
} from "lucide-react";

export default function ExamResultsPage({
  params,
}: {
  params: { id: string };
}) {
  const searchParams = useSearchParams();
  const attemptId = searchParams.get("attemptId");

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!attemptId) {
      setError("ID de tentative manquant");
      setLoading(false);
      return;
    }

    async function fetchResults() {
      try {
        const response = await fetch(`/api/exams/attempts/${attemptId}`);
        if (!response.ok) {
          const err = await response.json().catch(() => ({}));
          throw new Error(
            err.error || "Erreur lors de la récupération des résultats",
          );
        }
        const result = await response.json();
        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erreur inconnue");
      } finally {
        setLoading(false);
      }
    }

    fetchResults();
  }, [attemptId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 px-6 py-8">
        <div className="mx-auto max-w-4xl text-center text-slate-400">
          Chargement des résultats...
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 px-6 py-8">
        <div className="mx-auto max-w-4xl space-y-4">
          <div className="text-center text-red-400">
            {error || "Résultats non disponibles"}
          </div>
          <div className="flex justify-center">
            <Link href="/exams">
              <Button variant="outline" className="glass">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Retour aux Examens
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { attempt, exam, questionResults } = data;
  const correctCount = questionResults.filter((q: any) => q.isCorrect).length;

  const formatTime = (seconds: number) => {
    if (!seconds) return "0m 0s";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 px-6 py-8">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Link href="/exams">
            <Button variant="outline" className="glass">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour aux Examens
            </Button>
          </Link>
        </div>

        {/* Results Summary */}
        <Card
          className={`glass-dark border-2 ${attempt.passed ? "border-green-500/50" : "border-red-500/50"}`}
        >
          <CardHeader className="text-center">
            <div
              className={`mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full ${attempt.passed ? "bg-green-500/20" : "bg-red-500/20"}`}
            >
              {attempt.passed ? (
                <Trophy className="h-10 w-10 text-green-400" />
              ) : (
                <XCircle className="h-10 w-10 text-red-400" />
              )}
            </div>
            <CardTitle className="text-3xl">
              {attempt.passed ? "Félicitations !" : "Continuez à pratiquer !"}
            </CardTitle>
            <CardDescription className="text-lg">
              {exam.title} — {attempt.passed ? "Réussi" : "Échoué"} (
              {exam.passingScore}% requis)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-4">
              <ResultCard
                icon={<Trophy className="h-5 w-5" />}
                label="Score"
                value={`${attempt.score ?? 0}/${attempt.totalPoints ?? 0}`}
                sublabel={`${Math.round(attempt.percentage ?? 0)}%`}
                color={attempt.passed ? "green" : "red"}
              />
              <ResultCard
                icon={<CheckCircle className="h-5 w-5" />}
                label="Correct"
                value={`${correctCount}/${exam.totalQuestions}`}
                sublabel={`${Math.round((correctCount / exam.totalQuestions) * 100)}%`}
                color="green"
              />
              <ResultCard
                icon={<Clock className="h-5 w-5" />}
                label="Temps"
                value={formatTime(attempt.timeSpent)}
                sublabel="Durée totale"
                color="blue"
              />
              <ResultCard
                icon={<Zap className="h-5 w-5" />}
                label="XP"
                value={
                  attempt.xpGained > 0
                    ? `+${attempt.xpGained}`
                    : `-${attempt.xpLost}`
                }
                sublabel={attempt.xpGained > 0 ? "Gagnés" : "Perdus"}
                color={attempt.xpGained > 0 ? "yellow" : "red"}
              />
            </div>
          </CardContent>
        </Card>

        {/* Detailed Results */}
        <Card className="glass-dark border-slate-700/50">
          <CardHeader>
            <CardTitle>Résultats Détaillés</CardTitle>
            <CardDescription>
              Revoyez vos réponses et apprenez des explications
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {questionResults.map((qr: any, index: number) => (
                <div
                  key={qr.questionId}
                  className={`rounded-lg border p-6 ${qr.isCorrect ? "border-green-500/30 bg-green-500/5" : "border-red-500/30 bg-red-500/5"}`}
                >
                  <div className="mb-4 flex items-start justify-between">
                    <div className="flex-1">
                      <div className="mb-2 flex items-center gap-2">
                        <Badge variant="outline" className="glass">
                          Question {index + 1}
                        </Badge>
                        {qr.isCorrect ? (
                          <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
                            <CheckCircle className="mr-1 h-3 w-3" />
                            Correct
                          </Badge>
                        ) : (
                          <Badge className="bg-red-500/20 text-red-300 border-red-500/30">
                            <XCircle className="mr-1 h-3 w-3" />
                            Incorrect
                          </Badge>
                        )}
                      </div>
                      <div className="text-lg font-semibold">{qr.content}</div>
                    </div>
                    <div className="ml-4 text-right">
                      <div
                        className={`text-2xl font-bold ${qr.isCorrect ? "text-green-400" : "text-red-400"}`}
                      >
                        +{qr.earnedPoints}
                      </div>
                      <div className="text-sm text-slate-400">
                        / {qr.points} pts
                      </div>
                    </div>
                  </div>

                  {/* Options */}
                  <div className="space-y-2 mb-4">
                    {qr.options?.map((opt: any) => {
                      const wasSelected = qr.selectedOptions.includes(opt.id);
                      const isCorrectOpt = opt.isCorrect;
                      let classes = "rounded-lg border p-3 text-sm ";
                      if (isCorrectOpt) {
                        classes +=
                          "border-green-500/50 bg-green-500/10 text-green-300";
                      } else if (wasSelected && !isCorrectOpt) {
                        classes +=
                          "border-red-500/50 bg-red-500/10 text-red-300";
                      } else {
                        classes += "border-slate-700/50 text-slate-400";
                      }
                      return (
                        <div key={opt.id} className={classes}>
                          <div className="flex items-center gap-2">
                            {wasSelected && isCorrectOpt && (
                              <CheckCircle className="h-4 w-4 text-green-400 shrink-0" />
                            )}
                            {wasSelected && !isCorrectOpt && (
                              <XCircle className="h-4 w-4 text-red-400 shrink-0" />
                            )}
                            {!wasSelected && isCorrectOpt && (
                              <CheckCircle className="h-4 w-4 text-green-400/50 shrink-0" />
                            )}
                            {!wasSelected && !isCorrectOpt && (
                              <div className="h-4 w-4 shrink-0" />
                            )}
                            <span>{opt.content}</span>
                            {isCorrectOpt && (
                              <Badge className="ml-auto bg-green-500/20 text-green-300 border-green-500/30 text-xs">
                                Correcte
                              </Badge>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {qr.explanation && (
                    <div className="rounded-lg bg-slate-800/50 p-4">
                      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-400">
                        <AlertCircle className="h-4 w-4" />
                        Explication
                      </div>
                      <div className="text-sm text-slate-300">
                        {qr.explanation}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex gap-4">
          <Link href="/exams" className="flex-1">
            <Button className="w-full bg-gradient-to-r from-blue-600 to-purple-600">
              Essayer un Autre Examen
            </Button>
          </Link>
          <Link href="/dashboard" className="flex-1">
            <Button variant="outline" className="w-full glass">
              Voir mon Tableau de bord
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

function ResultCard({ icon, label, value, sublabel, color }: any) {
  const colorClasses: Record<string, string> = {
    green: "text-green-400",
    red: "text-red-400",
    blue: "text-blue-400",
    yellow: "text-yellow-400",
  };

  return (
    <div className="rounded-lg bg-slate-800/50 p-4 text-center">
      <div
        className={`mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full ${colorClasses[color] || "text-slate-400"}`}
      >
        {icon}
      </div>
      <div
        className={`text-2xl font-bold ${colorClasses[color] || "text-slate-400"}`}
      >
        {value}
      </div>
      <div className="text-sm text-slate-400">{label}</div>
      {sublabel && (
        <div className="text-xs text-slate-500 mt-1">{sublabel}</div>
      )}
    </div>
  );
}
