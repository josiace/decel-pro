import NextAuth from "next-auth";
import { authConfig } from "./auth.config";

// Utilise la config Edge-safe (sans bcryptjs ni Prisma)
export default NextAuth(authConfig).auth;

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
