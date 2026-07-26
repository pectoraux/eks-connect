import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export const runtime = "nodejs";

// Admin-only: list + approve + reject waitlist entries.
// Approving creates a real User account with a random temp password (emailed in production).

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return null;
  const user = await db.user.findUnique({ where: { id: (session.user as any).id } });
  if (!user?.isAdmin) return null;
  return user;
}

// GET — list all waitlist entries
export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return Response.json({ error: "Unauthorized" }, { status: 403 });
  const entries = await db.waitlistEntry.findMany({
    orderBy: { createdAt: "desc" },
  });
  return Response.json({ ok: true, entries });
}

// POST — approve (create account) or reject
export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return Response.json({ error: "Unauthorized" }, { status: 403 });

  const { action, entryId, tempPassword } = await req.json();
  if (!action || !entryId) return Response.json({ error: "action + entryId required" }, { status: 400 });

  const entry = await db.waitlistEntry.findUnique({ where: { id: entryId } });
  if (!entry) return Response.json({ error: "Entry not found" }, { status: 404 });

  if (action === "approve") {
    // Create the user account
    const password = tempPassword || "EksConnect" + Math.random().toString(36).slice(2, 10);
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await db.user.create({
      data: {
        email: entry.email,
        name: entry.name || null,
        userType: entry.userType,
        handle: "@" + (entry.name?.toLowerCase().replace(/\s+/g, "") || entry.email.split("@")[0]),
        passwordHash,
        isDemo: false,
      },
    });
    await db.waitlistEntry.update({
      where: { id: entryId },
      data: { status: "approved", reviewedAt: new Date(), reviewedBy: admin.id },
    });
    return Response.json({
      ok: true,
      userId: user.id,
      tempPassword: password,
      message: `Account created for ${entry.email}. Temp password: ${password}`,
    });
  }

  if (action === "reject") {
    await db.waitlistEntry.update({
      where: { id: entryId },
      data: { status: "rejected", reviewedAt: new Date(), reviewedBy: admin.id },
    });
    return Response.json({ ok: true, message: "Entry rejected" });
  }

  return Response.json({ error: "Unknown action" }, { status: 400 });
}
