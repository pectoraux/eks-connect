"use client";

import * as React from "react";

export interface SyncedInterest {
  name: string;
  level: number;
  weight: number;
  trend: "rising" | "stable" | "falling";
  category: string;
}

export interface SyncedActivity {
  domain: string;
  title: string;
  category: string;
  seconds: number;
  timestamp: number;
}

export interface SyncedProfile {
  userId: string;
  source: "extension" | "mobile" | "web";
  interests: SyncedInterest[];
  activity: SyncedActivity[];
  stats: { totalPages: number; totalSeconds: number; privateBlocked: number };
  lastSync: number;
}

export interface SyncState {
  connected: boolean;
  profile: SyncedProfile | null;
  loading: boolean;
  refresh: () => void;
}

/**
 * Polls /api/profile/sync for real interest-graph data from the extension or
 * mobile app. The web app does NOT track browsing — it consumes data synced
 * from the extension/mobile. When no source is connected, returns
 * connected=false so the UI can show a "connect your extension" CTA.
 */
export function useSyncedProfile(userId: string = "extension-user"): SyncState {
  const [connected, setConnected] = React.useState(false);
  const [profile, setProfile] = React.useState<SyncedProfile | null>(null);
  const [loading, setLoading] = React.useState(true);

  const refresh = React.useCallback(async () => {
    try {
      const res = await fetch(`/api/profile/sync?userId=${encodeURIComponent(userId)}`);
      const data = await res.json();
      setConnected(!!data.connected);
      setProfile(data.profile || null);
    } catch {
      setConnected(false);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  React.useEffect(() => {
    refresh();
    // Poll every 10s — the extension syncs periodically
    const interval = setInterval(refresh, 10_000);
    return () => clearInterval(interval);
  }, [refresh]);

  return { connected, profile, loading, refresh };
}
