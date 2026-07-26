// Eks Connect — Background Service Worker (Manifest V3)
// The privacy-first local browsing analysis engine.
//
// CRITICAL INVARIANTS:
//   - Raw URLs are NEVER uploaded. Only derived interests leave the device
//     (and only if shareEmbeddings is on).
//   - Sensitive categories are auto-blocked: never shared, never added to graph.
//   - Private mode = total kill switch. When on, nothing is analyzed or shared.
//   - All state lives in chrome.storage.local.

import { getState, updateState, setState, onStateChange, type ExtensionState } from "./lib/storage";
import { classifyDomain, decideVisibility, getDomain } from "./lib/privacy";
import { addVisitToGraph, computeTrends } from "./lib/interest-graph";

// --- Session tracking (reading time per tab) ---
interface TabSession {
  tabId: number;
  domain: string;
  title: string;
  url: string;
  startedAt: number;
  lastActiveAt: number;
  sensitivity: "safe" | "sensitive" | "private";
  category?: string;
  scrollDepth: number; // 0..1
  secondsAccumulated: number;
}

const tabSessions = new Map<number, TabSession>();

// Install handler — initialize default state
chrome.runtime.onInstalled.addListener(async () => {
  const state = await getState();
  if (!state.onboarded) {
    await setState({ onboarded: true });
  }
  console.log("[Eks Connect] extension installed. Privacy-first analysis active.");
});

// --- Page navigation tracking ---
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status !== "complete" || !tab.url) return;
  // Skip chrome://, file://, and extension pages
  if (!tab.url.startsWith("http")) return;

  const state = await getState();
  // Private mode = ignore everything
  if (state.privateMode || state.trackingPaused) return;
  if (!state.permissions.visitedUrls) return;

  const domain = getDomain(tab.url);
  if (!domain) return;

  const decision = decideVisibility(domain, state.domainRules);

  // Record the session (even private ones — for the "current page" display, but
  // private pages are never added to the graph or shared)
  tabSessions.set(tabId, {
    tabId,
    domain,
    title: tab.title || domain,
    url: tab.url,
    startedAt: Date.now(),
    lastActiveAt: Date.now(),
    sensitivity: decision.sensitivity,
    category: decision.category,
    scrollDepth: 0,
    secondsAccumulated: 0,
  });

  // Update the "current session" shown in the popup
  await updateState((s) => ({
    ...s,
    currentSession: {
      domain,
      title: tab.title || domain,
      startedAt: Date.now(),
      seconds: 0,
      sensitivity: decision.sensitivity,
      category: decision.category,
    },
  }));

  // If private/sensitive, do NOT add to graph; increment blocked counter
  if (decision.sensitivity !== "safe") {
    await updateState((s) => ({
      ...s,
      stats: { ...s.stats, privateBlocked: s.stats.privateBlocked + 1 },
    }));
    return;
  }

  // Safe page: count it
  await updateState((s) => ({
    ...s,
    stats: { ...s.stats, totalPages: s.stats.totalPages + 1 },
  }));
});

// --- Tab activation (focus) → accumulate reading time ---
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  const session = tabSessions.get(activeInfo.tabId);
  if (session) {
    session.lastActiveAt = Date.now();
  }
});

// --- Tab close → flush reading time to the graph ---
chrome.tabs.onRemoved.addListener(async (tabId) => {
  const session = tabSessions.get(tabId);
  if (!session) return;
  await flushSession(session);
  tabSessions.delete(tabId);
});

// --- Periodic flush: every 15s, accumulate reading time for active tabs ---
const FLUSH_INTERVAL_MS = 15_000;
setInterval(async () => {
  const state = await getState();
  if (state.privateMode || state.trackingPaused) return;
  if (!state.permissions.readingTime) return;

  const now = Date.now();
  for (const [tabId, session] of tabSessions) {
    if (session.sensitivity !== "safe") continue;
    const delta = Math.min(FLUSH_INTERVAL_MS / 1000, (now - session.lastActiveAt) / 1000);
    if (delta > 0 && delta < FLUSH_INTERVAL_MS / 1000 + 5) {
      session.secondsAccumulated += delta;
      session.lastActiveAt = now;
    }
  }
}, FLUSH_INTERVAL_MS);

// --- Flush a session's accumulated time into the interest graph ---
async function flushSession(session: TabSession): Promise<void> {
  if (session.sensitivity !== "safe") return;
  if (session.secondsAccumulated < 5) return; // ignore < 5s glances

  await updateState((s) => {
    const graph = { ...s.interestGraph };
    addVisitToGraph(graph, {
      url: "", // Never store the URL in the graph
      domain: session.domain,
      title: session.title,
      topic: session.title.slice(0, 60),
      category: session.category || "other",
      seconds: Math.round(session.secondsAccumulated),
      timestamp: Date.now(),
      sensitivity: "safe",
    });
    computeTrends(graph);
    return {
      ...s,
      interestGraph: graph,
      stats: {
        ...s.stats,
        totalSeconds: s.stats.totalSeconds + Math.round(session.secondsAccumulated),
      },
    };
  });
}

// --- Content script messages: scroll depth ---
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === "scroll-depth" && sender.tab?.id) {
    const session = tabSessions.get(sender.tab.id);
    if (session) {
      session.scrollDepth = message.depth;
    }
    sendResponse({ ok: true });
    return true;
  }

  if (message?.type === "share-page") {
    // User explicitly shared the current page → broadcast to feed via the web API
    sharePageToFeed(message.page)
      .then(() => sendResponse({ ok: true }))
      .catch((e) => sendResponse({ ok: false, error: String(e) }));
    return true;
  }

  if (message?.type === "start-tab-stream") {
    startTabStream(message.stream)
      .then(() => sendResponse({ ok: true }))
      .catch((e) => sendResponse({ ok: false, error: String(e) }));
    return true;
  }

  if (message?.type === "get-state") {
    getState().then((s) => sendResponse({ ok: true, state: s }));
    return true;
  }
});

// --- Share a page to the live browsing feed (consented, one-off) ---
async function sharePageToFeed(page: { url: string; domain: string; title: string; visibility: string }): Promise<void> {
  const state = await getState();
  // Double-check: never share private/sensitive
  const decision = decideVisibility(page.domain, state.domainRules);
  if (!decision.shareable) {
    throw new Error(`Cannot share: ${decision.reason}`);
  }
  // POST to the web app's share endpoint
  await fetch("http://localhost:3000/api/feed/share", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userId: "extension-user",
      name: "You (extension)",
      domain: page.domain,
      title: page.title,
      visibility: page.visibility,
    }),
  });
  // Record locally
  await updateState((s) => ({
    ...s,
    sharedPages: [
      { url: "", domain: page.domain, title: page.title, timestamp: Date.now() },
      ...s.sharedPages,
    ].slice(0, 50),
  }));
}

// --- Start a tab stream (broadcast current tab metadata to followers) ---
async function startTabStream(stream: { title: string; category: string; audience: string }): Promise<void> {
  const state = await getState();
  // Get the active tab
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.url) throw new Error("No active tab to stream");

  const domain = getDomain(tab.url);
  const decision = decideVisibility(domain, state.domainRules);
  if (!decision.shareable) {
    throw new Error(`Cannot stream a ${decision.reason} page`);
  }

  // Emit stream:created via the realtime service (fetch-based; the popup handles socket)
  // For the service worker, we use a simple HTTP call to the web API which relays to realtime
  await fetch("http://localhost:3000/api/feed/share", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userId: "extension-user",
      name: "You (extension)",
      domain,
      title: tab.title || domain,
      visibility: "public",
      stream: true,
      streamTitle: stream.title,
      streamCategory: stream.category,
      streamAudience: stream.audience,
    }),
  });
}

// --- Respond to state changes from the popup (toggles) ---
onStateChange((s) => {
  // Could react to private-mode changes here (e.g., clear in-memory sessions)
  if (s.privateMode) {
    tabSessions.clear();
  }
});

// --- Periodic sync: upload anonymized embeddings to the web app ---
// Only runs if the user opted into shareEmbeddings. Uploads interest names +
// levels + weights + recent safe activity summaries (domain + title, NEVER raw URLs).
const SYNC_INTERVAL_MS = 30_000; // every 30s
setInterval(async () => {
  try {
    const state = await getState();
    if (state.privateMode) return; // never sync in private mode
    if (!state.permissions.shareEmbeddings) return; // only if opted in

    const interests = Object.values(state.interestGraph).map((n) => ({
      name: n.name,
      level: n.level,
      weight: Math.round(n.weight * 1000) / 1000,
      trend: n.trend,
      category: n.category,
    }));

    // Recent safe activity (domain + title only — no URLs, no sensitive)
    const activity = tabSessions.size > 0
      ? Array.from(tabSessions.values())
          .filter((s) => s.sensitivity === "safe")
          .slice(-10)
          .map((s) => ({
            domain: s.domain,
            title: s.title,
            category: s.category || "other",
            seconds: Math.round(s.secondsAccumulated),
            timestamp: s.startedAt,
          }))
      : [];

    await fetch("http://localhost:3000/api/profile/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: "extension-user",
        source: "extension",
        interests,
        activity,
        stats: state.stats,
      }),
    });
  } catch (e) {
    // sync failures are non-fatal — try again next interval
  }
}, SYNC_INTERVAL_MS);

console.log("[Eks Connect] service worker loaded.");
