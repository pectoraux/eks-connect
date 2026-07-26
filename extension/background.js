// src/lib/storage.ts
var STORAGE_KEY = "eks-state";
var DEFAULT_STATE = {
  onboarded: false,
  privateMode: false,
  trackingPaused: false,
  discoverable: false,
  permissions: {
    visitedUrls: true,
    readingTime: true,
    scrollBehavior: true,
    searchQueries: false,
    bookmarks: false,
    openTabs: false,
    shareEmbeddings: false
  },
  domainRules: [
    { domain: "mail.google.com", level: "always-private", isWildcard: false, category: "Email" },
    { domain: "*.bank.com", level: "always-private", isWildcard: true, category: "Banking" },
    { domain: "*.gov", level: "always-private", isWildcard: true, category: "Government" }
  ],
  interestGraph: {},
  currentSession: null,
  sharedPages: [],
  stats: { totalPages: 0, totalSeconds: 0, privateBlocked: 0 }
};
async function getState() {
  return new Promise((resolve) => {
    chrome.storage.local.get(STORAGE_KEY, (result) => {
      const stored = result[STORAGE_KEY];
      resolve({ ...DEFAULT_STATE, ...stored || {} });
    });
  });
}
async function setState(partial) {
  const current = await getState();
  const next = { ...current, ...partial };
  return new Promise((resolve) => {
    chrome.storage.local.set({ [STORAGE_KEY]: next }, () => resolve());
  });
}
async function updateState(updater) {
  const current = await getState();
  const next = updater(current);
  return new Promise((resolve) => {
    chrome.storage.local.set({ [STORAGE_KEY]: next }, () => resolve());
  });
}
function onStateChange(callback) {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes[STORAGE_KEY]) {
      callback({ ...DEFAULT_STATE, ...changes[STORAGE_KEY].newValue });
    }
  });
}

// src/lib/privacy.ts
var SENSITIVE_PATTERNS = [
  { pattern: /(^|\.)(bank|banque|banc|chase|wellsfargo|citi|hsbc|barclays|standardchartered|ecobank|absa|zenith|gtbank|accessbank|ubagroup|firstbank)\./i, category: "Banking & Finance", hard: true },
  { pattern: /\.(bank|finance|loan|credit|payday)\./i, category: "Banking & Finance", hard: true },
  { pattern: /(paypal|paystack|flutterwave|stripe|wise|revolut|monzo|nerdwallet|mint\.intuit)\./i, category: "Banking & Finance", hard: true },
  { pattern: /(^|\.)(hospital|clinic|health|medical|nhs|mayoclinic|webmd|cdc|who\.int)\./i, category: "Medical & Health", hard: true },
  { pattern: /\.(hospital|clinic|health)\.(org|com|net)/i, category: "Medical & Health", hard: true },
  { pattern: /(^|\.)gov\./i, category: "Government Services", hard: true },
  { pattern: /\.(gov|gov\.uk|gov\.gh|gov\.ng|gov\.za|gov\.ke)$/i, category: "Government Services", hard: true },
  { pattern: /(mail\.google|outlook\.live|outlook\.office|proton\.me|protonmail|icloud\.com\/mail|yahoomail|mail\.yahoo|zoho\.mail|tutanota)\./i, category: "Email & Communication", hard: true },
  { pattern: /(^|\.)(gmail|outlook|yahoo|mail|inbox)\./i, category: "Email & Communication", hard: true },
  { pattern: /(drive\.google|docs\.google|onedrive\.live|dropbox|box\.com|icloud)\./i, category: "Cloud Storage", hard: true },
  { pattern: /(lastpass|1password|bitwarden|dashlane|keeper|nordpass)\./i, category: "Password Managers", hard: true },
  { pattern: /(workday|bamboohr|greenhouse|lever|namely|adp\.com|paychex|sap\.com|successfactors|internal|intranet|vpn)\./i, category: "HR / Company Internal", hard: true },
  { pattern: /(^|\.)(legal|attorney|lawfirm|justia)\./i, category: "Legal Services", hard: false },
  { pattern: /(metamask|ledger|trezor|coinbase\.com|wallet\.coinbase|binance|kraken|exodus|phantom|solflare)\./i, category: "Cryptocurrency Wallets", hard: true },
  { pattern: /(pornhub|xvideos|xnxx|onlyfans|redtube|youporn|brazzers|xhamster|stripchat|chaturbate)\./i, category: "Adult / NSFW", hard: true }
];
function classifyDomain(domain) {
  const lower = domain.toLowerCase();
  for (const { pattern, category, hard } of SENSITIVE_PATTERNS) {
    if (pattern.test(lower)) {
      return { sensitivity: hard ? "private" : "sensitive", category };
    }
  }
  return { sensitivity: "safe" };
}
function matchRule(domain, ruleDomain, isWildcard) {
  const d = domain.toLowerCase();
  const r = ruleDomain.toLowerCase();
  if (isWildcard) {
    const base = r.replace(/^\*\./, "");
    return d === base || d.endsWith("." + base);
  }
  return d === r || d.endsWith("." + r);
}
function findApplicableRule(domain, rules) {
  for (const rule of rules) {
    if (matchRule(domain, rule.domain, rule.isWildcard))
      return rule;
  }
  return null;
}
function decideVisibility(domain, rules) {
  const { sensitivity, category } = classifyDomain(domain);
  if (sensitivity === "private") {
    return { sensitivity, category, shareable: false, reason: `Auto-blocked: ${category}` };
  }
  const rule = findApplicableRule(domain, rules);
  if (rule) {
    if (rule.level === "always-private")
      return { sensitivity: "private", category: rule.category, shareable: false, reason: `User rule: always private` };
    if (rule.level === "always-public")
      return { sensitivity: "safe", category: rule.category, shareable: true, reason: `User rule: always public` };
    return { sensitivity: "sensitive", category: rule.category, shareable: false, reason: `User rule: ask each time` };
  }
  return { sensitivity, category, shareable: sensitivity !== "private", reason: "Default" };
}
function getDomain(url) {
  try {
    const u = new URL(url);
    return u.hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

// src/lib/interest-graph.ts
var TOPIC_KEYWORDS = [
  { keywords: ["ai", "artificial intelligence", "machine learning", "ml", "llm", "neural", "gpt", "transformer", "rag", "embedding", "vector"], interest: "Artificial Intelligence", category: "technology" },
  { keywords: ["startup", "founder", "yc", "y combinator", "venture", "saas", " entrepreneurship", "bootstrapped"], interest: "Startups & Founders", category: "career" },
  { keywords: ["construction", "concrete", "cement", "building material", "contractor", "civil"], interest: "Construction Technology", category: "career" },
  { keywords: ["finance", "investing", "stock", "equity", "portfolio", "cap table", "funding", "angel", "vc"], interest: "Finance & Investing", category: "finance" },
  { keywords: ["solar", "battery", "renewable", "energy", "wind", "lifepo4", "inverter"], interest: "Renewable Energy", category: "career" },
  { keywords: ["agriculture", "farming", "agri-tech", "agritech", "crop", "irrigation", "smallholder"], interest: "Agriculture Tech", category: "career" },
  { keywords: ["design", "ux", "ui", "figma", "design system", "typography", "accessibility"], interest: "Design Systems", category: "creative" },
  { keywords: ["react", "nextjs", "next.js", "typescript", "javascript", "node", "bun", "tailwind"], interest: "Web Development", category: "technology" },
  { keywords: ["open source", "github", "oss", "contribution"], interest: "Open Source", category: "technology" },
  { keywords: ["book", "reading", "novel", "author"], interest: "Books", category: "learning" },
  { keywords: ["travel", "flight", "hotel", "vacation", "trip"], interest: "Travel", category: "lifestyle" },
  { keywords: ["game", "gaming", "gamer", "esports"], interest: "Gaming", category: "lifestyle" },
  { keywords: ["movie", "film", "cinema", "netflix"], interest: "Movies", category: "lifestyle" },
  { keywords: ["politics", "election", "government", "policy"], interest: "Politics", category: "other" }
];
function detectInterest(title, domain) {
  const text = `${title} ${domain}`.toLowerCase();
  for (const { keywords, interest, category } of TOPIC_KEYWORDS) {
    if (keywords.some((k) => text.includes(k))) {
      return { interest, category, topic: title.slice(0, 60) };
    }
  }
  return null;
}
function addVisitToGraph(graph, visit) {
  if (visit.sensitivity !== "safe")
    return graph;
  const detected = detectInterest(visit.title, visit.domain);
  if (!detected)
    return graph;
  const key = detected.interest;
  const existing = graph[key];
  const now = Date.now();
  const isRecent = now - visit.timestamp < 7 * 24 * 60 * 60 * 1000;
  if (existing) {
    const updated = {
      ...existing,
      totalSeconds: existing.totalSeconds + visit.seconds,
      visits: existing.visits + 1,
      lastSeen: now,
      recentSeconds: existing.recentSeconds + (isRecent ? visit.seconds : 0),
      level: Math.min(5, Math.floor((existing.totalSeconds + visit.seconds) / (20 * 60)))
    };
    graph[key] = updated;
  } else {
    graph[key] = {
      name: key,
      level: Math.max(1, Math.floor(visit.seconds / (20 * 60))),
      weight: 0,
      trend: "rising",
      category: detected.category,
      totalSeconds: visit.seconds,
      visits: 1,
      lastSeen: now,
      recentSeconds: isRecent ? visit.seconds : 0
    };
  }
  return recomputeWeights(graph);
}
function recomputeWeights(graph) {
  const total = Object.values(graph).reduce((sum, n) => sum + n.recentSeconds, 0);
  if (total === 0)
    return graph;
  for (const key of Object.keys(graph)) {
    graph[key].weight = graph[key].recentSeconds / total;
  }
  return graph;
}
function computeTrends(graph) {
  for (const key of Object.keys(graph)) {
    const node = graph[key];
    const olderSeconds = node.totalSeconds - node.recentSeconds;
    if (node.recentSeconds > olderSeconds * 1.3)
      node.trend = "rising";
    else if (node.recentSeconds < olderSeconds * 0.5)
      node.trend = "falling";
    else
      node.trend = "stable";
  }
  return graph;
}

// src/background.ts
var tabSessions = new Map;
chrome.runtime.onInstalled.addListener(async () => {
  const state = await getState();
  if (!state.onboarded) {
    await setState({ onboarded: true });
  }
  console.log("[Eks Connect] extension installed. Privacy-first analysis active.");
});
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status !== "complete" || !tab.url)
    return;
  if (!tab.url.startsWith("http"))
    return;
  const state = await getState();
  if (state.privateMode || state.trackingPaused)
    return;
  if (!state.permissions.visitedUrls)
    return;
  const domain = getDomain(tab.url);
  if (!domain)
    return;
  const decision = decideVisibility(domain, state.domainRules);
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
    secondsAccumulated: 0
  });
  await updateState((s) => ({
    ...s,
    currentSession: {
      domain,
      title: tab.title || domain,
      startedAt: Date.now(),
      seconds: 0,
      sensitivity: decision.sensitivity,
      category: decision.category
    }
  }));
  if (decision.sensitivity !== "safe") {
    await updateState((s) => ({
      ...s,
      stats: { ...s.stats, privateBlocked: s.stats.privateBlocked + 1 }
    }));
    return;
  }
  await updateState((s) => ({
    ...s,
    stats: { ...s.stats, totalPages: s.stats.totalPages + 1 }
  }));
});
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  const session = tabSessions.get(activeInfo.tabId);
  if (session) {
    session.lastActiveAt = Date.now();
  }
});
chrome.tabs.onRemoved.addListener(async (tabId) => {
  const session = tabSessions.get(tabId);
  if (!session)
    return;
  await flushSession(session);
  tabSessions.delete(tabId);
});
var FLUSH_INTERVAL_MS = 15000;
setInterval(async () => {
  const state = await getState();
  if (state.privateMode || state.trackingPaused)
    return;
  if (!state.permissions.readingTime)
    return;
  const now = Date.now();
  for (const [tabId, session] of tabSessions) {
    if (session.sensitivity !== "safe")
      continue;
    const delta = Math.min(FLUSH_INTERVAL_MS / 1000, (now - session.lastActiveAt) / 1000);
    if (delta > 0 && delta < FLUSH_INTERVAL_MS / 1000 + 5) {
      session.secondsAccumulated += delta;
      session.lastActiveAt = now;
    }
  }
}, FLUSH_INTERVAL_MS);
async function flushSession(session) {
  if (session.sensitivity !== "safe")
    return;
  if (session.secondsAccumulated < 5)
    return;
  await updateState((s) => {
    const graph = { ...s.interestGraph };
    addVisitToGraph(graph, {
      url: "",
      domain: session.domain,
      title: session.title,
      topic: session.title.slice(0, 60),
      category: session.category || "other",
      seconds: Math.round(session.secondsAccumulated),
      timestamp: Date.now(),
      sensitivity: "safe"
    });
    computeTrends(graph);
    return {
      ...s,
      interestGraph: graph,
      stats: {
        ...s.stats,
        totalSeconds: s.stats.totalSeconds + Math.round(session.secondsAccumulated)
      }
    };
  });
}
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
    sharePageToFeed(message.page).then(() => sendResponse({ ok: true })).catch((e) => sendResponse({ ok: false, error: String(e) }));
    return true;
  }
  if (message?.type === "start-tab-stream") {
    startTabStream(message.stream).then(() => sendResponse({ ok: true })).catch((e) => sendResponse({ ok: false, error: String(e) }));
    return true;
  }
  if (message?.type === "get-state") {
    getState().then((s) => sendResponse({ ok: true, state: s }));
    return true;
  }
});
async function sharePageToFeed(page) {
  const state = await getState();
  const decision = decideVisibility(page.domain, state.domainRules);
  if (!decision.shareable) {
    throw new Error(`Cannot share: ${decision.reason}`);
  }
  await fetch("http://localhost:3000/api/feed/share", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userId: "extension-user",
      name: "You (extension)",
      domain: page.domain,
      title: page.title,
      visibility: page.visibility
    })
  });
  await updateState((s) => ({
    ...s,
    sharedPages: [
      { url: "", domain: page.domain, title: page.title, timestamp: Date.now() },
      ...s.sharedPages
    ].slice(0, 50)
  }));
}
async function startTabStream(stream) {
  const state = await getState();
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.url)
    throw new Error("No active tab to stream");
  const domain = getDomain(tab.url);
  const decision = decideVisibility(domain, state.domainRules);
  if (!decision.shareable) {
    throw new Error(`Cannot stream a ${decision.reason} page`);
  }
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
      streamAudience: stream.audience
    })
  });
}
onStateChange((s) => {
  if (s.privateMode) {
    tabSessions.clear();
  }
});
var SYNC_INTERVAL_MS = 30000;
setInterval(async () => {
  try {
    const state = await getState();
    if (state.privateMode)
      return;
    if (!state.permissions.shareEmbeddings)
      return;
    const interests = Object.values(state.interestGraph).map((n) => ({
      name: n.name,
      level: n.level,
      weight: Math.round(n.weight * 1000) / 1000,
      trend: n.trend,
      category: n.category
    }));
    const activity = tabSessions.size > 0 ? Array.from(tabSessions.values()).filter((s) => s.sensitivity === "safe").slice(-10).map((s) => ({
      domain: s.domain,
      title: s.title,
      category: s.category || "other",
      seconds: Math.round(s.secondsAccumulated),
      timestamp: s.startedAt
    })) : [];
    await fetch("http://localhost:3000/api/profile/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: "extension-user",
        source: "extension",
        interests,
        activity,
        stats: state.stats
      })
    });
  } catch (e) {}
}, SYNC_INTERVAL_MS);
console.log("[Eks Connect] service worker loaded.");
