import { NextRequest } from "next/server";
import { db } from "@/lib/db";

export const runtime = "nodejs";

// GET /api/auth/demo — returns the list of demo accounts available for quick login.
export async function GET() {
  const demos = await db.user.findMany({
    where: { isDemo: true },
    select: {
      id: true,
      email: true,
      name: true,
      userType: true,
      handle: true,
      role: true,
      avatar: true,
      bio: true,
      city: true,
      country: true,
    },
  });
  return Response.json({ ok: true, demos });
}
