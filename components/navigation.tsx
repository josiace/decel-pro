"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  LayoutDashboard,
  FileText,
  Users,
  Trophy,
  Award,
  Settings,
  LogOut,
  Menu,
  X,
  Zap,
  User,
} from "lucide-react";
import { useState } from "react";

export function Navigation() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { href: "/dashboard", label: "Tableau de bord", icon: LayoutDashboard },
    { href: "/exams", label: "Examens", icon: FileText },
    { href: "/community", label: "Communauté", icon: Users },
    { href: "/leaderboard", label: "Classement", icon: Trophy },
    { href: "/badges", label: "Badges", icon: Award },
  ];

  const userInitials = session?.user?.name
    ? session.user.name
        .split(" ")
        .map((n: string) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  const xp = (session?.user as any)?.xp ?? null;
  const level = (session?.user as any)?.level ?? null;
  const rank = (session?.user as any)?.rank ?? null;

  const handleSignOut = async () => {
    await signOut({ callbackUrl: "/" });
  };

  return (
    <>
      {/* Desktop Navigation */}
      <nav className="hidden border-b border-slate-800 bg-slate-900/50 backdrop-blur-lg lg:block">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-8">
              <Link href="/" className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-500">
                  <Zap className="h-5 w-5 text-white" />
                </div>
                <span className="text-xl font-bold gradient-text">
                  DECEL Pro
                </span>
              </Link>

              {session && (
                <div className="flex items-center gap-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                          isActive
                            ? "bg-blue-500/20 text-blue-400"
                            : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex items-center gap-4">
              {status === "loading" ? (
                <div className="h-9 w-9 rounded-full bg-slate-700 animate-pulse" />
              ) : session ? (
                <>
                  <div className="hidden items-center gap-2 md:flex">
                    {xp !== null && (
                      <Badge variant="outline" className="glass">
                        <Zap className="mr-1 h-3 w-3 text-yellow-400" />
                        {xp.toLocaleString()} XP
                      </Badge>
                    )}
                    {level !== null && (
                      <Badge variant="outline" className="glass">
                        Niv {level}
                      </Badge>
                    )}
                  </div>

                  <Link href="/profile" className="flex items-center gap-3">
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={session.user?.image || ""} />
                      <AvatarFallback>{userInitials}</AvatarFallback>
                    </Avatar>
                    <div className="hidden md:block">
                      <div className="text-sm font-medium">
                        {session.user?.name}
                      </div>
                      {rank && (
                        <div className="text-xs text-slate-400">{rank}</div>
                      )}
                    </div>
                  </Link>

                  <Link href="/settings">
                    <Button variant="ghost" size="icon" className="glass">
                      <Settings className="h-5 w-5" />
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="glass"
                    onClick={handleSignOut}
                  >
                    <LogOut className="h-5 w-5" />
                  </Button>
                </>
              ) : (
                <div className="flex items-center gap-3">
                  <Link href="/auth/login">
                    <Button variant="outline" className="glass">
                      Se connecter
                    </Button>
                  </Link>
                  <Link href="/auth/register">
                    <Button className="bg-gradient-to-r from-blue-600 to-purple-600">
                      S'inscrire
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Navigation */}
      <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-lg lg:hidden">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex h-16 items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-500">
                <Zap className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold gradient-text">DECEL Pro</span>
            </Link>

            <div className="flex items-center gap-3">
              {session && xp !== null && (
                <Badge variant="outline" className="glass">
                  <Zap className="mr-1 h-3 w-3 text-yellow-400" />
                  {xp.toLocaleString()} XP
                </Badge>
              )}

              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="glass"
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-800 bg-slate-900/95 p-4">
            <div className="space-y-2">
              {session &&
                navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-blue-500/20 text-blue-400"
                          : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      {item.label}
                    </Link>
                  );
                })}
            </div>

            <div className="mt-4 border-t border-slate-800 pt-4">
              {session ? (
                <>
                  <Link
                    href="/profile"
                    className="flex items-center gap-3 mb-4"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={session.user?.image || ""} />
                      <AvatarFallback>{userInitials}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="text-sm font-medium">
                        {session.user?.name}
                      </div>
                      <div className="text-xs text-slate-400">
                        {rank || "Novice"}
                        {level ? ` • Niveau ${level}` : ""}
                      </div>
                    </div>
                  </Link>

                  <div className="space-y-2">
                    <Link
                      href="/settings"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Button
                        variant="ghost"
                        className="w-full justify-start glass"
                      >
                        <Settings className="mr-2 h-4 w-4" />
                        Paramètres
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      className="w-full justify-start glass text-red-400"
                      onClick={handleSignOut}
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Déconnexion
                    </Button>
                  </div>
                </>
              ) : (
                <div className="space-y-2">
                  <Link
                    href="/auth/login"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Button variant="outline" className="w-full glass">
                      Se connecter
                    </Button>
                  </Link>
                  <Link
                    href="/auth/register"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Button className="w-full bg-gradient-to-r from-blue-600 to-purple-600">
                      S'inscrire
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>
    </>
  );
}
