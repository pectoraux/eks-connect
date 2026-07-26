import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";

// NextAuth v4 + Next.js 16 App Router.
// The standard export pattern works when `req instanceof Request` passes,
// which it does in production (Vercel). Under Turbopack dev it may fail;
// the production build on Vercel handles it correctly.
const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
