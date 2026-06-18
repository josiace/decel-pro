"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Clock, ChevronLeft, ChevronRight, AlertCircle } from "lucide-react";

export default function TakeExamPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [exam, setExam] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  // answers keyed by question ID (string), not question index
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [showSubmitWarning, setShowSubmitWarning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const startTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    async function fetchExam() {
      try {
        const response = await fetch(`/api/exams/${params.id}`);
        if (!response.ok) {
          throw new Error("Erreur lors de la récupération de l'examen");
        }
        const data = await response.json();
        setExam(data);
        setQuestions(data.questions || []);
        // Default to 30 min if no timeLimit
        setTimeRemaining((data.timeLimit ?? 30) * 60);
        startTimeRef.current = Date.now();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erreur inconnue");
      } finally {
        setLoading(false);
      }
    }

    fetchExam();
  }, [params.id]);

  // Timer effect
  useEffect(() => {
    if (timeRemaining <= 0 || loading) return;

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 px-6 py-8">
        <div className="mx-auto max-w-4xl">
          <div className="text-center text-slate-400">
            Chargement de l'examen...
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 px-6 py-8">
        <div className="mx-auto max-w-4xl">
          <div className="text-center text-red-400">Erreur: {error}</div>
        </div>
      </div>
    );
  }

  if (!exam || questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 px-6 py-8">
        <div className="mx-auto max-w-4xl">
          <div className="text-center text-slate-400">Examen non trouvé</div>
        </div>
      </div>
    );
  }

  const currentQ = questions[currentQuestion];
  const currentAnswers = answers[currentQ?.id] || [];
  const answeredCount = Object.keys(answers).filter(
    (id) => answers[id].length > 0,
  ).length;
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  const handleOptionToggle = (optionId: string) => {
    const questionId = currentQ.id;
    setAnswers((prev) => {
      const current = prev[questionId] || [];
      const newAnswers = current.includes(optionId)
        ? current.filter((id) => id !== optionId)
        : [...current, optionId];
      return { ...prev, [questionId]: newAnswers };
    });
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = async (forced = false) => {
    if (!forced && answeredCount < questions.length && !showSubmitWarning) {
      setShowSubmitWarning(true);
      return;
    }

    setSubmitting(true);
    setShowSubmitWarning(false);

    const timeSpent = Math.floor((Date.now() - startTimeRef.current) / 1000);

    try {
      const response = await fetch(`/api/exams/attempts/${params.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers, timeSpent }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Erreur lors de la soumission");
      }

      const result = await response.json();
      router.push(`/exams/${params.id}/results?attemptId=${result.attemptId}`);
    } catch (err) {
      console.error("Erreur de soumission:", err);
      alert("Erreur lors de la soumission de l'examen. Veuillez réessayer.");
      setSubmitting(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const isTimeWarning = timeRemaining < 300; // less than 5 minutes

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 px-6 py-8">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">{exam.title}</h1>
            <p className="text-slate-400">{exam.description}</p>
          </div>
          <div className="flex items-center gap-4">
            <div
              className={`glass rounded-lg px-4 py-2 ${isTimeWarning ? "border-red-500/50 bg-red-500/10" : ""}`}
            >
              <div className="flex items-center gap-2">
                <Clock
                  className={`h-5 w-5 ${isTimeWarning ? "text-red-400" : "text-blue-400"}`}
                />
                <span
                  className={`text-xl font-bold ${isTimeWarning ? "text-red-400" : ""}`}
                >
                  {formatTime(timeRemaining)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Progress */}
        <Card className="glass-dark border-slate-700/50">
          <CardContent className="p-4">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="text-slate-400">
                Question {currentQuestion + 1} sur {questions.length}
              </span>
              <span className="text-slate-400">
                {answeredCount} sur {questions.length} répondues
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </CardContent>
        </Card>

        {/* Question */}
        <Card className="glass-dark border-slate-700/50">
          <CardHeader>
            <CardTitle className="text-xl">{currentQ.content}</CardTitle>
            <CardDescription>
              Sélectionnez toutes les réponses correctes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {currentQ.options?.map((option: any) => (
                <div
                  key={option.id}
                  className={`flex items-center gap-3 rounded-lg border p-4 cursor-pointer transition-all ${
                    currentAnswers.includes(option.id)
                      ? "border-blue-500/50 bg-blue-500/10"
                      : "border-slate-700/50 bg-slate-800/50 hover:border-slate-600"
                  }`}
                  onClick={() => handleOptionToggle(option.id)}
                >
                  <Checkbox
                    id={option.id}
                    checked={currentAnswers.includes(option.id)}
                    onCheckedChange={() => handleOptionToggle(option.id)}
                  />
                  <label
                    htmlFor={option.id}
                    className="flex-1 cursor-pointer text-slate-200"
                  >
                    {option.content}
                  </label>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentQuestion === 0}
            className="glass"
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            Précédent
          </Button>

          <div className="flex gap-2 flex-wrap justify-center">
            {questions.map((q: any, i: number) => (
              <button
                key={q.id}
                onClick={() => setCurrentQuestion(i)}
                className={`h-8 w-8 rounded-lg text-sm font-medium transition-all ${
                  i === currentQuestion
                    ? "bg-blue-500 text-white"
                    : (answers[q.id] || []).length > 0
                      ? "bg-green-500/20 text-green-400 border border-green-500/30"
                      : "bg-slate-800/50 text-slate-400 border border-slate-700/50 hover:border-slate-600"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>

          {currentQuestion === questions.length - 1 ? (
            <Button
              onClick={() => handleSubmit(false)}
              disabled={submitting}
              className="bg-gradient-to-r from-blue-600 to-purple-600"
            >
              {submitting ? "Soumission..." : "Soumettre l'Examen"}
            </Button>
          ) : (
            <Button
              onClick={handleNext}
              className="bg-gradient-to-r from-blue-600 to-purple-600"
            >
              Suivant
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Submit Warning Modal */}
        {showSubmitWarning && (
          <Card className="border-orange-500/50 bg-orange-500/10">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <AlertCircle className="h-6 w-6 text-orange-400 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h3 className="font-semibold text-orange-300 mb-2">
                    Pas toutes les questions répondues
                  </h3>
                  <p className="text-sm text-slate-400 mb-4">
                    Vous avez répondu à {answeredCount} sur {questions.length}{" "}
                    questions. Êtes-vous sûr de vouloir soumettre ?
                  </p>
                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      onClick={() => setShowSubmitWarning(false)}
                      className="glass"
                    >
                      Continuer l'Examen
                    </Button>
                    <Button
                      onClick={() => handleSubmit(true)}
                      disabled={submitting}
                      className="bg-gradient-to-r from-orange-600 to-red-600"
                    >
                      {submitting ? "Soumission..." : "Soumettre Quand Même"}
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
