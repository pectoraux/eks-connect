import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";

// NextAuth v4 + Next.js 16 App Router.
// We use the standard export pattern. NextAuth's handler accepts a Request
// and reads the action from req.url's pathname.
const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
