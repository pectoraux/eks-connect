"use client";

import * as React from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/lib/store";
import { AppShell } from "@/components/app-shell";
import { HomeView } from "@/components/views/home";
import { DiscoverView } from "@/components/views/discover";
import { StreamsView } from "@/components/views/streams";
import { FriendsView } from "@/components/views/friends";
import { OpportunitiesView } from "@/components/views/opportunities";
import { CoachView } from "@/components/views/coach";
import { InsightsView } from "@/components/views/insights";
import { PrivacyView } from "@/components/views/privacy";
import { DocsView } from "@/components/views/docs";
import { AdminView } from "@/components/views/admin";
import { AnimatePresence, motion } from "framer-motion";

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const activeView = useAppStore((s) => s.activeView);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (mounted && status === "unauthenticated") {
      router.replace("/login");
    }
  }, [mounted, status, router]);

  // Avoid hydration mismatch with persisted store
  if (!mounted || status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-12 w-12 animate-pulse items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600">
            <svg viewBox="0 0 24 24" className="w-6 h-6 text-white" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <circle cx="6" cy="6" r="2" /><circle cx="18" cy="6" r="2" /><circle cx="6" cy="18" r="2" /><circle cx="18" cy="18" r="2" />
              <circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none" />
            </svg>
          </div>
          <p className="text-sm text-muted-foreground">Loading Eks Connect…</p>
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return null; // redirecting to /login
  }

  // Authenticated users skip the onboarding flow — consent was collected at signup.
  // The onboarding component is still available via the Privacy view for those who want it.

  const isAdmin = (session?.user as any)?.isAdmin;

  return (
    <AppShell>
      <AnimatePresence mode="wait">
        <motion.div
          key={activeView}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          {activeView === "home" && <HomeView />}
          {activeView === "discover" && <DiscoverView />}
          {activeView === "streams" && <StreamsView />}
          {activeView === "friends" && <FriendsView />}
          {activeView === "opportunities" && <OpportunitiesView />}
          {activeView === "coach" && <CoachView />}
          {activeView === "insights" && <InsightsView />}
          {activeView === "privacy" && <PrivacyView />}
          {activeView === "docs" && <DocsView />}
          {activeView === "admin" && isAdmin && <AdminView />}
          {activeView === "admin" && !isAdmin && <HomeView />}
        </motion.div>
      </AnimatePresence>
    </AppShell>
  );
}
