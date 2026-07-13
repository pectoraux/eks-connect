import { chatJSON } from "@/lib/ai";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface Recommendation {
  title: string;
  source: string;
  category: string;
  reason: string;
  url: string;
}

const DEFAULT_INTERESTS = [
  "Artificial Intelligence",
  "Startups & Founders",
  "Machine Learning",
  "Renewable Energy",
  "Construction Technology",
  "Design Systems",
];

const STATIC_FALLBACK: Recommendation[] = [
  {
    title: "State of AI Report 2024",
    source: "Air Street Capital",
    category: "Research",
    reason:
      "People who read about Artificial Intelligence and Startups & Founders also liked this annual landscape review.",
    url: "https://airstreet.com/state-of-ai",
  },
  {
    title: "Lessons from 1,000 startup pitch decks",
    source: "Y Combinator Library",
    category: "Career",
    reason:
      "Matches your Startups & Founders interest and pairs well with your rising Construction Technology trend.",
    url: "https://www.ycombinator.com/library",
  },
  {
    title: "MTEB: Massive Text Embedding Benchmark",
    source: "Hugging Face",
    category: "Technology",
    reason:
      "Your Machine Learning weight is high — this benchmark is the reference practitioners cite most.",
    url: "https://huggingface.co/spaces/mteb/leaderboard",
  },
  {
    title: "Levelized Cost of Storage — 2024 outlook",
    source: "IRENA",
    category: "Energy",
    reason:
      "Adjacent to your Renewable Energy interest; useful if you explore Construction Technology projects.",
    url: "https://www.irena.org/publications",
  },
  {
    title: "Design Systems Repo",
    source: "designsystems.com",
    category: "Design",
    reason:
      "Directly aligns with your Design Systems interest and complements frontend product building.",
    url: "https://designsystems.com/",
  },
];

function parseInterests(raw: string | null): string[] {
  if (!raw) return DEFAULT_INTERESTS;
  const list = raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return list.length > 0 ? list : DEFAULT_INTERESTS;
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const interests = parseInterests(url.searchParams.get("interests"));

    const systemPrompt =
      "You are a content recommender for Eks Connect, a privacy-first AI discovery network. Given a user's interest profile, recommend 5 specific, real, well-known articles, papers, tools, or resources that the user would benefit from. Each recommendation must include a specific 'reason' that references the user's stated interests (e.g. 'People who read about X also liked this.' or 'Pairs your X interest with your Y trend.').";

    const userMessage = `User interests: ${interests.join(
      ", "
    )}\n\nReturn a JSON array of exactly 5 recommendation objects with this shape: { "title": string, "source": string, "category": string, "reason": string, "url": string }. The reason field must explicitly name one or more of the user's interests. Prefer canonical, stable URLs.`;

    let recommendations: Recommendation[] | null = null;
    try {
      const result = await chatJSON<Recommendation[]>(
        systemPrompt,
        userMessage
      );
      if (Array.isArray(result) && result.length > 0) {
        // basic shape validation
        const valid = result.filter(
          (r) =>
            r &&
            typeof r.title === "string" &&
            typeof r.source === "string" &&
            typeof r.reason === "string"
        );
        if (valid.length > 0) recommendations = valid.slice(0, 5);
      }
    } catch (llmErr) {
      console.error("[api/recommendations] LLM failed, using fallback:", llmErr);
    }

    if (!recommendations || recommendations.length === 0) {
      recommendations = STATIC_FALLBACK;
    }

    return Response.json({ recommendations });
  } catch (err) {
    console.error("[api/recommendations] error:", err);
    // Never 500 — return the static fallback on any unexpected error.
    return Response.json({ recommendations: STATIC_FALLBACK });
  }
}
