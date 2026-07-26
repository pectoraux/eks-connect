"use client";

import * as React from "react";
import { useAppStore } from "@/lib/store";
import { NAV_ITEMS } from "@/components/nav-config";
import { cn } from "@/lib/utils";
import { AppFooter } from "@/components/app-footer";
import { PresenceDot } from "@/components/shared";
import { ThemeToggle } from "@/components/theme-toggle";
import { DMDialog } from "@/components/dm-dialog";
import { PRESENCE_OPTIONS, RELATIONSHIP_MODES } from "@/lib/seed-data";
import { useSession, signOut } from "next-auth/react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Menu,
  EyeOff,
  ShieldCheck,
  Sparkles,
  ChevronRight,
  LogOut,
} from "lucide-react";
import type { PresenceStatus } from "@/lib/types";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const activeView = useAppStore((s) => s.activeView);
  const setView = useAppStore((s) => s.setView);

  const go = (id: (typeof NAV_ITEMS)[number]["id"]) => {
    setView(id);
    setMobileOpen(false);
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-background">
      {/* ambient backdrop */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 bg-dots opacity-50"
      />
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[420px] bg-gradient-to-b from-primary/8 via-primary/2 to-transparent"
      />

      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border/60 bg-background/80 px-4 backdrop-blur-md lg:hidden">
        <Brand small />
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <PrivateToggle />
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="h-9 w-9">
                <Menu className="w-5 h-5" />
                <span className="sr-only">Open menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0">
              <SheetHeader className="px-4 pt-4">
                <SheetTitle asChild>
                  <div>
                    <Brand />
                  </div>
                </SheetTitle>
              </SheetHeader>
              <div className="px-3 py-2">
                <NavList activeView={activeView} onNavigate={go} />
                <div className="mt-4 border-t border-border/60 pt-4">
                  <UserCard />
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1">
        {/* Desktop sidebar */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border/60 bg-sidebar/40 backdrop-blur-sm lg:flex">
          <div className="flex h-16 items-center justify-between px-5">
            <Brand />
            <ThemeToggle />
          </div>
          <div className="flex-1 overflow-y-auto px-3 py-2 scrollbar-thin">
            <NavList activeView={activeView} onNavigate={go} />
          </div>
          <div className="border-t border-border/60 p-3">
            <PrivateToggle full />
            <div className="mt-3">
              <UserCard />
            </div>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex min-w-0 flex-1 flex-col">
          <div className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </div>
          <AppFooter />
        </main>
      </div>
      <DMDialog />
    </div>
  );
}

function Brand({ small }: { small?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 shadow-lg shadow-primary/20">
        <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="6" cy="6" r="2" />
          <circle cx="18" cy="6" r="2" />
          <circle cx="6" cy="18" r="2" />
          <circle cx="18" cy="18" r="2" />
          <circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none" />
          <path d="M6 6L12 12M18 6L12 12M6 18L12 12M18 18L12 12" />
        </svg>
      </div>
      <div className={small ? "block" : "block"}>
        <p className="text-sm font-bold leading-tight tracking-tight">Eks Connect</p>
        <p className="text-[10px] leading-tight text-muted-foreground">AI Relationship Engine</p>
      </div>
    </div>
  );
}

function NavList({
  activeView,
  onNavigate,
}: {
  activeView: string;
  onNavigate: (id: any) => void;
}) {
  const { data: session } = useSession();
  const isAdmin = (session?.user as any)?.isAdmin;
  const items = NAV_ITEMS.filter((item) => item.id !== "admin" || isAdmin);
  return (
    <nav className="flex flex-col gap-0.5">
      <p className="px-3 pb-1.5 pt-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
        Navigate
      </p>
      {items.map((item) => {
        const Icon = item.icon;
        const active = activeView === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={cn(
              "group relative flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all",
              active
                ? "bg-primary/12 text-foreground"
                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            )}
          >
            {active && (
              <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-primary" />
            )}
            <Icon className={cn("w-4 h-4 shrink-0 transition-colors", active ? item.accent : "text-muted-foreground group-hover:text-foreground")} />
            <span className="flex-1 text-left font-medium">{item.label}</span>
            {active && <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />}
          </button>
        );
      })}
      <div className="mt-3 rounded-lg border border-primary/20 bg-primary/5 p-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-primary">
          <Sparkles className="w-3.5 h-3.5" />
          Privacy-first by design
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
          Nothing leaves your device without consent. Sensitive sites stay local.
        </p>
      </div>
    </nav>
  );
}

function UserCard() {
  const { data: session } = useSession();
  const presence = useAppStore((s) => s.presence);
  const setPresence = useAppStore((s) => s.setPresence);
  const discoverable = useAppStore((s) => s.discoverable);
  const setDiscoverable = useAppStore((s) => s.setDiscoverable);
  const relationshipModes = useAppStore((s) => s.relationshipModes);
  const toggleRelationshipMode = useAppStore((s) => s.toggleRelationshipMode);
  const [showIntentions, setShowIntentions] = React.useState(false);
  const userName = session?.user?.name || "You";
  const userHandle = (session?.user as any)?.handle || "@you";
  const userType = (session?.user as any)?.userType || "member";
  const isDemo = (session?.user as any)?.isDemo;
  const isAdmin = (session?.user as any)?.isAdmin;
  const av =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#10b981'/><stop offset='1' stop-color='#0d9488'/></linearGradient></defs><rect width='80' height='80' rx='20' fill='url(%23g)'/><text x='50%' y='55%' font-family='Georgia,serif' font-size='30' fill='white' text-anchor='middle' font-weight='700'>${userName.slice(0, 2)}</text></svg>`
    );

  return (
    <div className="rounded-xl border border-border/60 bg-card/60 p-3">
      <div className="flex items-center gap-2.5">
        <div className="relative">
          <Avatar className="h-9 w-9">
            <AvatarImage src={av} alt={userName} />
            <AvatarFallback>{userName.slice(0, 1)}</AvatarFallback>
          </Avatar>
          <span className="absolute -bottom-0.5 -right-0.5">
            <PresenceDot status={presence} />
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{userName}</p>
          <p className="truncate text-[11px] text-muted-foreground">
            {userHandle}
            {isDemo && " · Demo"}
            {isAdmin && " · Admin"}
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 shrink-0 px-2 text-[10px] text-muted-foreground hover:text-foreground"
          onClick={() => signOut({ callbackUrl: "/login" })}
          title="Sign out"
        >
          <LogOut className="h-3 w-3" />
        </Button>
      </div>
      <div className="mt-2.5 space-y-2">
        <label className="flex items-center justify-between gap-2">
          <span className="text-[11px] text-muted-foreground">Presence</span>
          <Select value={presence} onValueChange={(v) => setPresence(v as PresenceStatus)}>
            <SelectTrigger className="h-7 w-[130px] text-[11px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PRESENCE_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value} className="text-xs">
                  <span className="mr-1.5">{o.emoji}</span>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </label>
        <label className="flex items-center justify-between gap-2">
          <span className="text-[11px] text-muted-foreground">Discoverable</span>
          <Switch checked={discoverable} onCheckedChange={setDiscoverable} className="scale-90" />
        </label>
      </div>
      {/* Intentions manager */}
      <div className="mt-2.5">
        <button
          onClick={() => setShowIntentions((v) => !v)}
          className="flex w-full items-center justify-between rounded-lg border border-border/60 bg-card/40 px-2.5 py-1.5 text-left transition-colors hover:bg-muted/60"
        >
          <span className="text-[11px] text-muted-foreground">
            Intentions ({relationshipModes.length})
          </span>
          <ChevronRight className={cn("w-3 h-3 text-muted-foreground transition-transform", showIntentions && "rotate-90")} />
        </button>
        {showIntentions && (
          <div className="mt-1.5 flex flex-wrap gap-1 rounded-lg border border-border/50 bg-muted/30 p-2">
            {RELATIONSHIP_MODES.map((m) => {
              const on = relationshipModes.includes(m);
              return (
                <button
                  key={m}
                  onClick={() => toggleRelationshipMode(m)}
                  className={cn(
                    "rounded-full border px-2 py-0.5 text-[10px] font-medium transition-all",
                    on
                      ? "border-primary bg-primary/15 text-primary"
                      : "border-border/60 text-muted-foreground hover:text-foreground"
                  )}
                >
                  {m}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function PrivateToggle({ full }: { full?: boolean }) {
  const privateMode = useAppStore((s) => s.privateMode);
  const toggle = useAppStore((s) => s.togglePrivateMode);
  if (full) {
    return (
      <button
        onClick={toggle}
        className={cn(
          "flex w-full items-center justify-between rounded-lg border px-3 py-2 text-xs font-medium transition-colors",
          privateMode
            ? "border-rose-500/40 bg-rose-500/10 text-rose-400"
            : "border-border/60 bg-card/40 text-muted-foreground hover:bg-muted/60"
        )}
      >
        <span className="flex items-center gap-2">
          <EyeOff className="w-3.5 h-3.5" />
          {privateMode ? "Private session on" : "Private Mode"}
        </span>
        <span className={cn("h-4 w-7 rounded-full p-0.5 transition-colors", privateMode ? "bg-rose-500" : "bg-muted-foreground/30")}>
          <span className={cn("block h-3 w-3 rounded-full bg-white transition-transform", privateMode && "translate-x-3")} />
        </span>
      </button>
    );
  }
  return (
    <Button
      variant={privateMode ? "destructive" : "ghost"}
      size="icon"
      className="h-9 w-9"
      onClick={toggle}
      title={privateMode ? "Private session active" : "Enable Private Mode"}
    >
      {privateMode ? <EyeOff className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
    </Button>
  );
}
