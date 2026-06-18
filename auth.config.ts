import type { NextAuthConfig } from 'next-auth'

/**
 * Configuration légère compatible Edge Runtime.
 * N'importe PAS bcryptjs ni Prisma — ces modules ne fonctionnent pas dans l'Edge Runtime.
 * Utilisé par le middleware pour vérifier les sessions sans accès base de données.
 */
export const authConfig: NextAuthConfig = {
  pages: {
    signIn: '/auth/login',
    signOut: '/auth/signout',
    error: '/auth/error',
  },
  session: { strategy: 'jwt' },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user

      const protectedPaths = [
        '/dashboard',
        '/exams',
        '/community',
        '/leaderboard',
        '/badges',
        '/profile',
        '/settings',
        '/admin',
        '/contributor',
      ]

      const isProtectedPath = protectedPaths.some((path) =>
        nextUrl.pathname.startsWith(path)
      )

      if (isProtectedPath) {
        if (isLoggedIn) return true
        // Not logged in — redirect to login with callbackUrl
        const loginUrl = new URL('/auth/login', nextUrl)
        loginUrl.searchParams.set('callbackUrl', nextUrl.pathname)
        return Response.redirect(loginUrl)
      }

      // Redirect logged-in users away from auth pages
      if (isLoggedIn && nextUrl.pathname.startsWith('/auth/')) {
        return Response.redirect(new URL('/dashboard', nextUrl))
      }

      return true
    },
    async jwt({ token, user, trigger }) {
      if (user) {
        token.role = (user as any).role
        token.id = user.id
      }
      return token
    },
    async session({ session, token }: any) {
      if (session.user) {
        ;(session.user as any).role = token.role
        ;(session.user as any).id = token.id
        ;(session.user as any).xp = token.xp ?? 0
        ;(session.user as any).level = token.level ?? 1
        ;(session.user as any).rank = token.rank ?? 'Novice'
      }
      return session
    },
  },
  providers: [], // Les providers complets sont dans lib/auth.ts
}
