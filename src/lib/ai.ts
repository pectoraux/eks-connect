import ZAI from "z-ai-web-dev-sdk";

let zaiInstance: Awaited<ReturnType<typeof ZAI.create>> | null = null;

export async function getZAI() {
  if (!zaiInstance) {
    zaiInstance = await ZAI.create();
  }
  return zaiInstance;
}

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

/** Single-shot chat with a system prompt. */
export async function chat(
  systemPrompt: string,
  userMessage: string,
  history: ChatTurn[] = []
): Promise<string> {
  try {
    const zai = await getZAI();
    const messages: ChatTurn[] = [
      { role: "assistant", content: systemPrompt },
      ...history,
      { role: "user", content: userMessage },
    ];
    const completion = await zai.chat.completions.create({
      messages,
      thinking: { type: "disabled" },
    });
    return (
      completion.choices[0]?.message?.content?.trim() ||
      "I couldn't generate a response just now. Please try again."
    );
  } catch (err) {
    console.error("[ai] chat error:", err);
    throw new Error("AI service temporarily unavailable.");
  }
}

/** Ask the model for a strict JSON response. */
export async function chatJSON<T = unknown>(
  systemPrompt: string,
  userMessage: string,
  history: ChatTurn[] = []
): Promise<T> {
  const raw = await chat(
    systemPrompt +
      "\n\nRespond with VALID JSON only. No markdown fences, no prose outside JSON.",
    userMessage,
    history
  );
  // strip possible code fences
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    // try to extract the first {...} or [...]
    const match = cleaned.match(/[{[][\s\S]*[}\]]/);
    if (match) {
      try {
        return JSON.parse(match[0]) as T;
      } catch {
        /* fall through */
      }
    }
    throw new Error("Model did not return valid JSON.");
  }
}
