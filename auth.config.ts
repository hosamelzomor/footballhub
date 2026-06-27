import type { NextAuthConfig } from "next-auth";

/**
 * Edge-compatible auth config used by middleware.
 * Providers and database adapter are configured in auth.ts (Node.js runtime).
 */
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const isAdminRoute = request.nextUrl.pathname.startsWith("/admin");
      if (isAdminRoute) {
        return auth?.user?.role === "ADMIN";
      }
      return true;
    },
  },
  trustHost: true,
} satisfies NextAuthConfig;
