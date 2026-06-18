import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  BookOpen,
  Trophy,
  Users,
  Zap,
  Target,
  Flame,
  Award,
  TrendingUp,
  Shield,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      {/* Hero Section */}
      <section className="relative overflow-hidden px-6 py-20 lg:py-32">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-950/10 to-transparent" />

        <div className="relative mx-auto max-w-7xl">
          <div className="text-center">
            <div className="mb-6 inline-flex items-center rounded-full glass px-4 py-2 text-sm">
              <Zap className="mr-2 h-4 w-4 text-yellow-400" />
              <span className="text-slate-300">
                Plateforme d'apprentissage gamifié
              </span>
            </div>

            <h1 className="mb-6 text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
              <span className="gradient-text">DECEL Pro</span>
            </h1>

            <p className="mx-auto mb-8 max-w-2xl text-lg text-slate-400 sm:text-xl">
              Transformez votre parcours d'apprentissage en une aventure
              captivante. Progressez, réussissez et excellez avec notre
              écosystème éducatif gamifié.
            </p>

            <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
              <Link href="/auth/register">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  Commencer Gratuitement
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button size="lg" variant="outline" className="glass">
                  Voir la Démo
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold sm:text-4xl">
              Tout ce dont vous avez besoin pour{" "}
              <span className="gradient-text">Excel</span>
            </h2>
            <p className="text-slate-400">
              Un écosystème complet conçu pour rendre l'apprentissage captivant
              de manière positive
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <FeatureCard
              icon={<BookOpen className="h-6 w-6" />}
              title="Cours Interactifs"
              description="Des cours engageants avec des parcours d'apprentissage structurés et un suivi de progression en temps réel."
            />
            <FeatureCard
              icon={<Trophy className="h-6 w-6" />}
              title="Examens Gamifiés"
              description="Défiez-vous avec des examens qui récompensent en XP et débloquent des succès."
            />
            <FeatureCard
              icon={<Users className="h-6 w-6" />}
              title="Apprentissage Communautaire"
              description="Connectez-vous avec d'autres apprenants, rejoignez des groupes d'étude et partagez vos connaissances."
            />
            <FeatureCard
              icon={<Zap className="h-6 w-6" />}
              title="XP et Niveaux"
              description="Gagnez des XP pour chaque action, montez de niveau et débloquez de nouveaux rangs et privilèges."
            />
            <FeatureCard
              icon={<Award className="h-6 w-6" />}
              title="Collection de Badges"
              description="Collectez des badges rares de Commun à Légendaire en atteignant vos objectifs."
            />
            <FeatureCard
              icon={<TrendingUp className="h-6 w-6" />}
              title="Classements"
              description="Concurrez à l'échelle mondiale, hebdomadaire ou avec vos amis pour grimper dans les classements."
            />
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="glass-dark rounded-2xl p-8 md:p-12">
            <div className="grid gap-8 md:grid-cols-4">
              <StatCard icon={<Target />} label="Cours" value="500+" />
              <StatCard
                icon={<Flame />}
                label="Apprenants Actifs"
                value="50K+"
              />
              <StatCard icon={<Award />} label="Badges" value="100+" />
              <StatCard
                icon={<Shield />}
                label="Examens Complétés"
                value="1M+"
              />
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="mb-4 text-3xl font-bold sm:text-4xl">
            Prêt à Commencer Votre Aventure ?
          </h2>
          <p className="mb-8 text-slate-400">
            Rejoignez des milliers d'apprenants qui atteignent déjà leurs
            objectifs avec DECEL Pro.
          </p>
          <Link href="/auth/register">
            <Button
              size="lg"
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
            >
              Créer un Compte Gratuit
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 px-6 py-12">
        <div className="mx-auto max-w-7xl text-center text-slate-400">
          <p>&copy; 2024 DECEL Pro. Tous droits réservés.</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Card className="glass-dark border-slate-700/50 transition-all hover:border-blue-500/50">
      <CardHeader>
        <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-500/20 text-blue-400">
          {icon}
        </div>
        <CardTitle className="text-xl">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <CardDescription className="text-slate-400">
          {description}
        </CardDescription>
      </CardContent>
    </Card>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="text-center">
      <div className="mb-2 inline-flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 text-blue-400">
        {icon}
      </div>
      <div className="text-3xl font-bold gradient-text">{value}</div>
      <div className="text-slate-400">{label}</div>
    </div>
  );
}
