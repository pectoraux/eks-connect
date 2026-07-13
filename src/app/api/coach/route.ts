import { chat, type ChatTurn } from "@/lib/ai";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface CoachHistoryTurn {
  role: "user" | "assistant";
  content: string;
}

interface CoachRequestBody {
  message?: string;
  history?: CoachHistoryTurn[];
  interests?: string[];
  goals?: string[];
  modes?: string[];
}

const BASE_SYSTEM_PROMPT = `You are "Eks", the privacy-first AI coach inside Eks Connect. You help the user discover people, communities, and opportunities aligned with their evolving interest graph. Be warm, concise, practical, and concrete. When relevant, suggest specific next actions (start a stream, open an opportunity, adjust a goal, message a matched person). Never claim to read private or sensitive browsing activity. Always respect the user's privacy mode — if a topic is private, say so and suggest they adjust a privacy rule instead. Keep replies to 2-4 short paragraphs maximum, with occasional bullet points when listing actions.`;

function buildContextSection(
  interests: string[],
  goals: string[],
  modes: string[]
): string {
  const parts: string[] = [];
  if (interests.length > 0) {
    parts.push(
      `User's top interests (ranked): ${interests
        .slice(0, 8)
        .map((i) => `"${i}"`)
        .join(", ")}.`
    );
  }
  if (goals.length > 0) {
    parts.push(
      `Active goals: ${goals.map((g) => `"${g}"`).join(", ")}.`
    );
  }
  if (modes.length > 0) {
    parts.push(
      `Relationship modes the user is open to: ${modes
        .map((m) => `"${m}"`)
        .join(", ")}.`
    );
  }
  if (parts.length === 0) return "";
  return `\n\n--- USER CONTEXT (use this to personalize your reply) ---\n${parts.join(
    "\n"
  )}\n--- END CONTEXT ---`;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as CoachRequestBody;

    const message =
      typeof body.message === "string" ? body.message.trim() : "";
    if (!message) {
      return Response.json(
        { error: "Missing 'message' in request body." },
        { status: 400 }
      );
    }

    const interests = Array.isArray(body.interests)
      ? body.interests.filter((i) => typeof i === "string" && i.trim())
      : [];
    const goals = Array.isArray(body.goals)
      ? body.goals.filter((g) => typeof g === "string" && g.trim())
      : [];
    const modes = Array.isArray(body.modes)
      ? body.modes.filter((m) => typeof m === "string" && m.trim())
      : [];

    // Cap history to the last 12 turns for token safety.
    const rawHistory = Array.isArray(body.history) ? body.history : [];
    const history: ChatTurn[] = rawHistory
      .filter(
        (t) =>
          t &&
          (t.role === "user" || t.role === "assistant") &&
          typeof t.content === "string"
      )
      .slice(-12)
      .map((t) => ({ role: t.role, content: t.content }));

    const systemPrompt =
      BASE_SYSTEM_PROMPT + buildContextSection(interests, goals, modes);

    const reply = await chat(systemPrompt, message, history);

    return Response.json({ reply });
  } catch (err) {
    console.error("[api/coach] error:", err);
    return Response.json(
      { error: "Coach service temporarily unavailable." },
      { status: 500 }
    );
  }
}
