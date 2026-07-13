"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AppPermissions,
  CoachMessage,
  Goal,
  PresenceStatus,
  PrivacyRule,
  RelationshipMode,
  ViewId,
  VisibilityLevel,
} from "@/lib/types";
import { DEFAULT_GOALS, PRIVACY_RULES } from "@/lib/seed-data";

interface AppState {
  // onboarding
  onboarded: boolean;
  activeView: ViewId;
  permissions: AppPermissions;
  privateMode: boolean;
  presence: PresenceStatus;
  discoverable: boolean;
  relationshipModes: RelationshipMode[];
  goals: Goal[];
  privacyRules: PrivacyRule[];
  defaultVisibility: VisibilityLevel;
  coachMessages: CoachMessage[];
  // actions
  setOnboarded: (v: boolean) => void;
  setView: (v: ViewId) => void;
  setPermission: (k: keyof AppPermissions, v: boolean) => void;
  setPermissions: (p: Partial<AppPermissions>) => void;
  togglePrivateMode: () => void;
  setPresence: (p: PresenceStatus) => void;
  setDiscoverable: (v: boolean) => void;
  toggleRelationshipMode: (m: RelationshipMode) => void;
  toggleGoal: (id: string) => void;
  addGoal: (text: string, mode: RelationshipMode) => void;
  removeGoal: (id: string) => void;
  addPrivacyRule: (rule: Omit<PrivacyRule, "id">) => void;
  removePrivacyRule: (id: string) => void;
  setDefaultVisibility: (v: VisibilityLevel) => void;
  addCoachMessage: (m: CoachMessage) => void;
  clearCoach: () => void;
  resetAll: () => void;
}

const DEFAULT_PERMISSIONS: AppPermissions = {
  visitedUrls: false,
  readingTime: false,
  scrollBehavior: false,
  searchQueries: false,
  bookmarks: false,
  openTabs: false,
  shareEmbeddings: false,
  discoverable: false,
  liveBrowsing: false,
  nearbyDiscovery: false,
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      onboarded: false,
      activeView: "home",
      permissions: DEFAULT_PERMISSIONS,
      privateMode: false,
      presence: "available",
      discoverable: false,
      relationshipModes: ["Networking", "Co-founder"],
      goals: DEFAULT_GOALS,
      privacyRules: PRIVACY_RULES,
      defaultVisibility: "friends",
      coachMessages: [],

      setOnboarded: (v) => set({ onboarded: v }),
      setView: (v) => set({ activeView: v }),
      setPermission: (k, v) =>
        set((s) => ({ permissions: { ...s.permissions, [k]: v } })),
      setPermissions: (p) =>
        set((s) => ({ permissions: { ...s.permissions, ...p } })),
      togglePrivateMode: () =>
        set((s) => ({ privateMode: !s.privateMode })),
      setPresence: (p) => set({ presence: p }),
      setDiscoverable: (v) => set({ discoverable: v }),
      toggleRelationshipMode: (m) =>
        set((s) => ({
          relationshipModes: s.relationshipModes.includes(m)
            ? s.relationshipModes.filter((x) => x !== m)
            : [...s.relationshipModes, m],
        })),
      toggleGoal: (id) =>
        set((s) => ({
          goals: s.goals.map((g) =>
            g.id === id ? { ...g, active: !g.active } : g
          ),
        })),
      addGoal: (text, mode) =>
        set((s) => ({
          goals: [
            ...s.goals,
            { id: `g${Date.now()}`, text, mode, active: true },
          ],
        })),
      removeGoal: (id) =>
        set((s) => ({ goals: s.goals.filter((g) => g.id !== id) })),
      addPrivacyRule: (rule) =>
        set((s) => ({
          privacyRules: [
            ...s.privacyRules,
            { ...rule, id: `pr${Date.now()}` },
          ],
        })),
      removePrivacyRule: (id) =>
        set((s) => ({
          privacyRules: s.privacyRules.filter((r) => r.id !== id),
        })),
      setDefaultVisibility: (v) => set({ defaultVisibility: v }),
      addCoachMessage: (m) =>
        set((s) => ({ coachMessages: [...s.coachMessages, m] })),
      clearCoach: () => set({ coachMessages: [] }),
      resetAll: () =>
        set({
          onboarded: false,
          activeView: "home",
          permissions: DEFAULT_PERMISSIONS,
          privateMode: false,
          discoverable: false,
          relationshipModes: ["Networking", "Co-founder"],
          goals: DEFAULT_GOALS,
          privacyRules: PRIVACY_RULES,
          coachMessages: [],
        }),
    }),
    {
      name: "eks-connect-store",
      partialize: (s) => ({
        onboarded: s.onboarded,
        permissions: s.permissions,
        privateMode: s.privateMode,
        presence: s.presence,
        discoverable: s.discoverable,
        relationshipModes: s.relationshipModes,
        goals: s.goals,
        privacyRules: s.privacyRules,
        defaultVisibility: s.defaultVisibility,
        coachMessages: s.coachMessages,
      }),
    }
  )
);
