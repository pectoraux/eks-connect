import { db } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEMO_EMAIL = "demo@eksconnect.app";

const DEMO_INTERESTS = [
  {
    name: "Artificial Intelligence",
    level: 5,
    trend: "rising",
    category: "technology",
    weight: 0.92,
  },
  {
    name: "Startups & Founders",
    level: 5,
    trend: "rising",
    category: "career",
    weight: 0.85,
  },
  {
    name: "Machine Learning",
    level: 5,
    trend: "rising",
    category: "technology",
    weight: 0.88,
  },
  {
    name: "Renewable Energy",
    level: 4,
    trend: "rising",
    category: "career",
    weight: 0.58,
  },
  {
    name: "Construction Technology",
    level: 4,
    trend: "rising",
    category: "career",
    weight: 0.7,
  },
];

const DEMO_PAGE_VISITS = [
  {
    url: "https://arxiv.org/abs/2310.08560",
    domain: "arxiv.org",
    title: "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks",
    category: "technology",
    topic: "Machine Learning",
    readingSec: 740,
    visits: 3,
    sensitivity: "safe",
    visibility: "friends",
  },
  {
    url: "https://www.ycombinator.com/library",
    domain: "ycombinator.com",
    title: "Y Combinator Library — Startup Essays",
    category: "career",
    topic: "Startups & Founders",
    readingSec: 510,
    visits: 5,
    sensitivity: "safe",
    visibility: "public",
  },
  {
    url: "https://www.irena.org/publications",
    domain: "irena.org",
    title: "IRENA Renewable Energy Outlook 2024",
    category: "career",
    topic: "Renewable Energy",
    readingSec: 920,
    visits: 2,
    sensitivity: "safe",
    visibility: "close",
  },
];

const DEMO_PRIVACY_RULES = [
  {
    domain: "bank.example.com",
    level: "always-private",
    isWildcard: false,
    category: "finance",
  },
  {
    domain: "mail.google.com",
    level: "always-private",
    isWildcard: false,
    category: "communication",
  },
  {
    domain: "linkedin.com",
    level: "always-public",
    isWildcard: false,
    category: "career",
  },
  {
    domain: "arxiv.org",
    level: "always-public",
    isWildcard: false,
    category: "learning",
  },
];

export async function POST() {
  try {
    // Upsert the demo user (idempotent by unique email).
    const user = await db.user.upsert({
      where: { email: DEMO_EMAIL },
      update: {
        name: "Demo User",
        handle: "@demo",
        role: "Founder",
        city: "Accra",
        country: "Ghana",
        trustScore: 80,
        onboarded: true,
        discoverable: true,
      },
      create: {
        email: DEMO_EMAIL,
        name: "Demo User",
        handle: "@demo",
        role: "Founder",
        city: "Accra",
        country: "Ghana",
        trustScore: 80,
        onboarded: true,
        discoverable: true,
      },
    });

    // Replace demo interests idempotently.
    await db.interest.deleteMany({ where: { userId: user.id } });
    for (const i of DEMO_INTERESTS) {
      await db.interest.create({
        data: { userId: user.id, ...i },
      });
    }

    // Replace demo page visits idempotently.
    await db.pageVisit.deleteMany({ where: { userId: user.id } });
    for (const v of DEMO_PAGE_VISITS) {
      await db.pageVisit.create({
        data: { userId: user.id, ...v },
      });
    }

    // Replace demo privacy rules idempotently.
    await db.privacyRule.deleteMany({ where: { userId: user.id } });
    for (const r of DEMO_PRIVACY_RULES) {
      await db.privacyRule.create({
        data: { userId: user.id, ...r },
      });
    }

    return Response.json({
      ok: true,
      counts: {
        user: 1,
        interests: DEMO_INTERESTS.length,
        pageVisits: DEMO_PAGE_VISITS.length,
        privacyRules: DEMO_PRIVACY_RULES.length,
      },
    });
  } catch (err) {
    console.error("[api/seed] error:", err);
    // Prisma may not be configured (e.g. missing DATABASE_URL or generated
    // client). Keep the endpoint green so the demo still works.
    return Response.json(
      {
        ok: false,
        note: "Seeding skipped — Prisma/database not available. Demo data is served from static seed-data instead.",
        error: err instanceof Error ? err.message : String(err),
      },
      { status: 200 }
    );
  }
}
