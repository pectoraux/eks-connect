// chrome.storage adapter — typed wrapper around chrome.storage.local.
// All extension state lives here (never uploaded unless explicitly shared).

import type { InterestNode } from "./interest-graph";
import type { DomainRule } from "./privacy";

export interface ExtensionState {
  onboarded: boolean;
  privateMode: boolean;
  trackingPaused: boolean;
  discoverable: boolean;
  permissions: {
    visitedUrls: boolean;
    readingTime: boolean;
    scrollBehavior: boolean;
    searchQueries: boolean;
    bookmarks: boolean;
    openTabs: boolean;
    shareEmbeddings: boolean;
  };
  domainRules: DomainRule[];
  interestGraph: Record<string, InterestNode>;
  currentSession: {
    domain: string;
    title: string;
    startedAt: number;
    seconds: number;
    sensitivity: "safe" | "sensitive" | "private";
    category?: string;
  } | null;
  sharedPages: { url: string; domain: string; title: string; timestamp: number }[];
  stats: {
    totalPages: number;
    totalSeconds: number;
    privateBlocked: number;
  };
}

const STORAGE_KEY = "eks-state";

export const DEFAULT_STATE: ExtensionState = {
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
    shareEmbeddings: false,
  },
  domainRules: [
    { domain: "mail.google.com", level: "always-private", isWildcard: false, category: "Email" },
    { domain: "*.bank.com", level: "always-private", isWildcard: true, category: "Banking" },
    { domain: "*.gov", level: "always-private", isWildcard: true, category: "Government" },
  ],
  interestGraph: {},
  currentSession: null,
  sharedPages: [],
  stats: { totalPages: 0, totalSeconds: 0, privateBlocked: 0 },
};

export async function getState(): Promise<ExtensionState> {
  return new Promise((resolve) => {
    chrome.storage.local.get(STORAGE_KEY, (result) => {
      const stored = result[STORAGE_KEY];
      // Merge with defaults so new fields don't crash old state
      resolve({ ...DEFAULT_STATE, ...(stored || {}) });
    });
  });
}

export async function setState(partial: Partial<ExtensionState>): Promise<void> {
  const current = await getState();
  const next = { ...current, ...partial };
  return new Promise((resolve) => {
    chrome.storage.local.set({ [STORAGE_KEY]: next }, () => resolve());
  });
}

export async function updateState(
  updater: (s: ExtensionState) => ExtensionState
): Promise<void> {
  const current = await getState();
  const next = updater(current);
  return new Promise((resolve) => {
    chrome.storage.local.set({ [STORAGE_KEY]: next }, () => resolve());
  });
}

/** Listen for state changes. */
export function onStateChange(callback: (s: ExtensionState) => void): void {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes[STORAGE_KEY]) {
      callback({ ...DEFAULT_STATE, ...changes[STORAGE_KEY].newValue });
    }
  });
}
