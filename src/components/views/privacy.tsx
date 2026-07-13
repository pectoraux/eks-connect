"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { useAppStore } from "@/lib/store";
import {
  PRIVACY_RULES,
  SENSITIVE_CATEGORIES,
  RECENT_PAGES,
} from "@/lib/seed-data";
import { SectionHeader } from "@/components/shared";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  ShieldCheck,
  Eye,
  EyeOff,
  Lock,
  Trash2,
  Download,
  Plus,
  Globe,
  AlertTriangle,
  Database,
  Pause,
  Play,
  Settings2,
  Heart,
} from "lucide-react";
import type { AppPermissions, PrivacyRule, VisibilityLevel } from "@/lib/types";

const PERMISSION_LABELS: { key: keyof AppPermissions; label: string }[] = [
  { key: "visitedUrls", label: "Visited URLs & domains" },
  { key: "readingTime", label: "Reading time" },
  { key: "scrollBehavior", label: "Scroll & engagement" },
  { key: "searchQueries", label: "Search queries" },
  { key: "bookmarks", label: "Bookmarks" },
  { key: "openTabs", label: "Open tabs (live)" },
  { key: "shareEmbeddings", label: "Share anonymized embeddings" },
  { key: "discoverable", label: "Be discoverable" },
  { key: "liveBrowsing", label: "Live browsing with friends" },
  { key: "nearbyDiscovery", label: "Nearby discovery" },
];

const VISIBILITY_ITEMS = [
  { id: "currentPage", label: "Current page", icon: Eye },
  { id: "history", label: "Browsing history", icon: Globe },
  { id: "saved", label: "Saved pages", icon: Heart },
  { id: "collections", label: "Collections", icon: Settings2 },
  { id: "readingList", label: "Reading lists", icon: Eye },
  { id: "recommendations", label: "Recommendations", icon: Eye },
  { id: "interests", label: "Interests", icon: Globe },
  { id: "profile", label: "AI profile", icon: Eye },
];

export function PrivacyView() {
  const permissions = useAppStore((s) => s.permissions);
  const setPermission = useAppStore((s) => s.setPermission);
  const privateMode = useAppStore((s) => s.privateMode);
  const togglePrivateMode = useAppStore((s) => s.togglePrivateMode);
  const privacyRules = useAppStore((s) => s.privacyRules);
  const addPrivacyRule = useAppStore((s) => s.addPrivacyRule);
  const removePrivacyRule = useAppStore((s) => s.removePrivacyRule);
  const resetAll = useAppStore((s) => s.resetAll);
  const [tracking, setTracking] = React.useState(true);

  const [newDomain, setNewDomain] = React.useState("");
  const [newLevel, setNewLevel] = React.useState<"always-private" | "always-public" | "ask">("always-private");

  const granted = Object.values(permissions).filter(Boolean).length;

  const addRule = () => {
    if (!newDomain.trim()) return;
    const isWildcard = newDomain.includes("*");
    addPrivacyRule({ domain: newDomain.trim(), level: newLevel, isWildcard, category: "Custom" });
    toast.success(`Rule added for ${newDomain}`);
    setNewDomain("");
  };

  const exportData = () => {
    const data = {
      exportedAt: new Date().toISOString(),
      permissions,
      privacyRules,
      note: "Your Eks Connect data export. No raw browsing history is stored server-side.",
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "eks-connect-export.json";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Profile exported");
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Privacy dashboard"
        subtitle="You're always in control. Everything is revocable, instantly."
        icon={<ShieldCheck className="w-4 h-4" />}
      />

      {/* Status banner */}
      <div className="grid gap-3 sm:grid-cols-3">
        <Card className={cn(
          "border p-4",
          privateMode ? "border-rose-500/40 bg-rose-500/5" : "border-emerald-500/30 bg-emerald-500/5"
        )}>
          <div className="flex items-center gap-2">
            {privateMode ? <EyeOff className="w-4 h-4 text-rose-400" /> : <Eye className="w-4 h-4 text-emerald-400" />}
            <p className="text-sm font-semibold">{privateMode ? "Private session" : "Standard session"}</p>
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {privateMode ? "No activity shared. Friends see generic status." : "Sharing per your permissions."}
          </p>
        </Card>
        <Card className="border border-border/50 bg-card/40 p-4">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-amber-400" />
            <p className="text-sm font-semibold">{granted}/10 permissions</p>
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">Granular, revocable anytime</p>
        </Card>
        <Card className="border border-border/50 bg-card/40 p-4">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-primary" />
            <p className="text-sm font-semibold">{privacyRules.length} domain rules</p>
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">Custom privacy per site</p>
        </Card>
      </div>

      {/* Quick controls */}
      <Card className="border-border/50 bg-card/40 p-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <ControlToggle
            icon={privateMode ? EyeOff : Eye}
            title="Private session"
            desc="Pause all sharing instantly"
            on={privateMode}
            onToggle={togglePrivateMode}
            accent={privateMode ? "rose" : "primary"}
          />
          <ControlToggle
            icon={tracking ? Play : Pause}
            title="Tracking"
            desc="Analyze browsing locally"
            on={tracking}
            onToggle={() => {
              setTracking((v) => !v);
              toast.success(tracking ? "Tracking paused" : "Tracking resumed");
            }}
            accent="primary"
          />
          <ControlToggle
            icon={permissions.discoverable ? Eye : EyeOff}
            title="Discoverable"
            desc="Let others find you"
            on={permissions.discoverable}
            onToggle={(v) => {
              setPermission("discoverable", v);
              useAppStore.getState().setDiscoverable(v);
            }}
            accent="primary"
          />
        </div>
      </Card>

      <Tabs defaultValue="permissions">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
          <TabsTrigger value="permissions" className="gap-1.5 text-xs"><Settings2 className="w-3.5 h-3.5" /> Permissions</TabsTrigger>
          <TabsTrigger value="domains" className="gap-1.5 text-xs"><Globe className="w-3.5 h-3.5" /> Domains</TabsTrigger>
          <TabsTrigger value="sensitive" className="gap-1.5 text-xs"><Lock className="w-3.5 h-3.5" /> Sensitive</TabsTrigger>
          <TabsTrigger value="data" className="gap-1.5 text-xs"><Database className="w-3.5 h-3.5" /> My data</TabsTrigger>
        </TabsList>

        {/* Permissions */}
        <TabsContent value="permissions" className="space-y-4">
          <Card className="border-border/50 bg-card/40 p-5">
            <SectionHeader
              title="Permissions"
              subtitle="Toggle any off — that data is never collected."
              icon={<Settings2 className="w-4 h-4" />}
            />
            <div className="grid gap-2 sm:grid-cols-2">
              {PERMISSION_LABELS.map((p) => (
                <div
                  key={p.key}
                  className={cn(
                    "flex items-center justify-between rounded-lg border p-3 transition-colors",
                    permissions[p.key]
                      ? "border-primary/30 bg-primary/5"
                      : "border-border/50 bg-card/30"
                  )}
                >
                  <div className="flex items-center gap-2.5">
                    <span className={cn(
                      "flex h-2 w-2 rounded-full",
                      permissions[p.key] ? "bg-emerald-400" : "bg-muted-foreground/40"
                    )} />
                    <span className="text-sm">{p.label}</span>
                  </div>
                  <Switch
                    checked={permissions[p.key]}
                    onCheckedChange={(v) => setPermission(p.key, v)}
                  />
                </div>
              ))}
            </div>
          </Card>

          {/* Visibility per content type */}
          <Card className="border-border/50 bg-card/40 p-5">
            <SectionHeader
              title="Visibility by content type"
              subtitle="Who sees what — per category"
              icon={<Eye className="w-4 h-4" />}
            />
            <div className="grid gap-2 sm:grid-cols-2">
              {VISIBILITY_ITEMS.map((item, i) => (
                <VisibilityRow key={item.id} item={item} defaultLevel={i < 3 ? "friends" : "private"} />
              ))}
            </div>
          </Card>
        </TabsContent>

        {/* Domain rules */}
        <TabsContent value="domains" className="space-y-4">
          <Card className="border-border/50 bg-card/40 p-5">
            <SectionHeader
              title="Domain privacy rules"
              subtitle="Always-private, always-public, or ask per visit"
              icon={<Globe className="w-4 h-4" />}
            />
            {/* Add rule */}
            <div className="mb-4 flex flex-col gap-2 sm:flex-row">
              <Input
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value)}
                placeholder="e.g. *.bank.com or notion.so"
                className="flex-1"
              />
              <Select value={newLevel} onValueChange={(v) => setNewLevel(v as any)}>
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="always-private">Always private</SelectItem>
                  <SelectItem value="always-public">Always public</SelectItem>
                  <SelectItem value="ask">Ask each time</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={addRule} className="gap-1.5">
                <Plus className="w-4 h-4" /> Add
              </Button>
            </div>
            <div className="space-y-2">
              {privacyRules.map((r) => (
                <div key={r.id} className="flex items-center gap-3 rounded-lg border border-border/50 bg-card/30 p-2.5">
                  <div className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-md",
                    r.level === "always-private" ? "bg-rose-500/15 text-rose-400" :
                    r.level === "always-public" ? "bg-emerald-500/15 text-emerald-400" :
                    "bg-amber-500/15 text-amber-400"
                  )}>
                    {r.level === "always-private" ? <Lock className="w-4 h-4" /> :
                     r.level === "always-public" ? <Globe className="w-4 h-4" /> :
                     <AlertTriangle className="w-4 h-4" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium font-mono">{r.domain}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {r.isWildcard && "Wildcard · "}{r.category}
                    </p>
                  </div>
                  <Badge variant="outline" className={cn(
                    "text-[10px]",
                    r.level === "always-private" && "border-rose-500/30 text-rose-400",
                    r.level === "always-public" && "border-emerald-500/30 text-emerald-400",
                    r.level === "ask" && "border-amber-500/30 text-amber-400"
                  )}>
                    {r.level.replace("-", " ")}
                  </Badge>
                  <button
                    onClick={() => removePrivacyRule(r.id)}
                    className="text-muted-foreground transition-colors hover:text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        {/* Sensitive categories */}
        <TabsContent value="sensitive" className="space-y-4">
          <Card className="border-rose-500/20 bg-rose-500/5 p-5">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 w-5 h-5 shrink-0 text-rose-400" />
              <div>
                <p className="text-sm font-semibold text-rose-600 dark:text-rose-300">Auto-blocked categories</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  These are <span className="font-semibold">never</span> shared with friends, followers,
                  matches, or in streams — even if you enable sharing. You can&apos;t accidentally leak them.
                </p>
              </div>
            </div>
          </Card>
          <Card className="border-border/50 bg-card/40 p-5">
            <div className="grid gap-2 sm:grid-cols-2">
              {SENSITIVE_CATEGORIES.map((c) => (
                <div key={c} className="flex items-center gap-2.5 rounded-lg border border-border/50 bg-card/30 p-2.5">
                  <Lock className="w-3.5 h-3.5 text-rose-400" />
                  <span className="flex-1 text-sm">{c}</span>
                  <Badge variant="outline" className="gap-1 text-[9px] border-rose-500/30 text-rose-400">
                    <Lock className="w-2.5 h-2.5" /> Blocked
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        {/* My data */}
        <TabsContent value="data" className="space-y-4">
          <Card className="border-border/50 bg-card/40 p-5">
            <SectionHeader
              title="Your collected data"
              subtitle="Recent local activity — delete anytime"
              icon={<Database className="w-4 h-4" />}
            />
            <div className="space-y-2">
              {RECENT_PAGES.map((p) => (
                <div key={p.id} className="flex items-center gap-3 rounded-lg border border-border/50 bg-card/30 p-2.5">
                  <div className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-md",
                    p.sensitivity === "private" ? "bg-rose-500/15 text-rose-400" : "bg-primary/10 text-primary"
                  )}>
                    {p.sensitivity === "private" ? <Lock className="w-4 h-4" /> : <Globe className="w-4 h-4" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{p.title}</p>
                    <p className="truncate text-[10px] text-muted-foreground">{p.domain} · {p.lastVisited}</p>
                  </div>
                  <button className="text-muted-foreground transition-colors hover:text-rose-400">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <Button variant="outline" className="mt-3 w-full gap-1.5" onClick={() => toast.success("History cleared (local)")}>
              <Trash2 className="w-4 h-4" /> Clear all local history
            </Button>
          </Card>

          <div className="grid gap-3 sm:grid-cols-3">
            <Button variant="outline" className="h-auto flex-col gap-2 py-4" onClick={exportData}>
              <Download className="w-5 h-5 text-primary" />
              <div className="text-center">
                <p className="text-sm font-semibold">Export profile</p>
                <p className="text-[10px] text-muted-foreground">JSON download</p>
              </div>
            </Button>
            <Button
              variant="outline"
              className="h-auto flex-col gap-2 py-4"
              onClick={() => {
                togglePrivateMode();
                toast.success(privateMode ? "Private mode off" : "Private mode on");
              }}
            >
              {privateMode ? <Play className="w-5 h-5 text-emerald-400" /> : <Pause className="w-5 h-5 text-amber-400" />}
              <div className="text-center">
                <p className="text-sm font-semibold">{privateMode ? "Resume sharing" : "Pause sharing"}</p>
                <p className="text-[10px] text-muted-foreground">Toggle private session</p>
              </div>
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="h-auto flex-col gap-2 py-4 border-rose-500/30 hover:bg-rose-500/5">
                  <Trash2 className="w-5 h-5 text-rose-400" />
                  <div className="text-center">
                    <p className="text-sm font-semibold text-rose-400">Delete account</p>
                    <p className="text-[10px] text-muted-foreground">Erase everything</p>
                  </div>
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete everything?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This permanently erases your profile, interest graph, permissions, privacy rules,
                    and chat history from this device. This cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-rose-500 hover:bg-rose-600"
                    onClick={() => {
                      resetAll();
                      toast.success("Account deleted. Starting fresh.");
                    }}
                  >
                    Delete everything
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ControlToggle({
  icon: Icon,
  title,
  desc,
  on,
  onToggle,
  accent,
}: {
  icon: any;
  title: string;
  desc: string;
  on: boolean;
  onToggle: () => void;
  accent: "primary" | "rose";
}) {
  return (
    <button
      onClick={onToggle}
      className={cn(
        "flex items-center gap-3 rounded-xl border p-3 text-left transition-all",
        on
          ? accent === "rose"
            ? "border-rose-500/40 bg-rose-500/5"
            : "border-primary/30 bg-primary/5"
          : "border-border/50 bg-card/30 hover:border-border"
      )}
    >
      <div className={cn(
        "flex h-9 w-9 items-center justify-center rounded-lg",
        on
          ? accent === "rose" ? "bg-rose-500/15 text-rose-400" : "bg-primary/15 text-primary"
          : "bg-muted text-muted-foreground"
      )}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-[11px] text-muted-foreground">{desc}</p>
      </div>
      <span className={cn(
        "h-5 w-9 rounded-full p-0.5 transition-colors",
        on ? (accent === "rose" ? "bg-rose-500" : "bg-primary") : "bg-muted-foreground/30"
      )}>
        <span className={cn("block h-4 w-4 rounded-full bg-white transition-transform", on && "translate-x-4")} />
      </span>
    </button>
  );
}

function VisibilityRow({
  item,
  defaultLevel,
}: {
  item: { id: string; label: string; icon: any };
  defaultLevel: VisibilityLevel;
}) {
  const [level, setLevel] = React.useState<VisibilityLevel>(defaultLevel);
  const levels: { v: VisibilityLevel; l: string }[] = [
    { v: "private", l: "Private" },
    { v: "close", l: "Close" },
    { v: "friends", l: "Friends" },
    { v: "followers", l: "Followers" },
    { v: "public", l: "Public" },
  ];
  const Icon = item.icon;
  return (
    <div className="flex items-center gap-2.5 rounded-lg border border-border/50 bg-card/30 p-2.5">
      <Icon className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
      <span className="flex-1 text-xs font-medium">{item.label}</span>
      <div className="flex gap-0.5">
        {levels.map((lv) => (
          <button
            key={lv.v}
            onClick={() => setLevel(lv.v)}
            className={cn(
              "rounded px-1.5 py-0.5 text-[9px] font-medium transition-colors",
              level === lv.v
                ? lv.v === "private"
                  ? "bg-rose-500/20 text-rose-400"
                  : lv.v === "public"
                  ? "bg-emerald-500/20 text-emerald-400"
                  : "bg-primary/20 text-primary"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {lv.l}
          </button>
        ))}
      </div>
    </div>
  );
}
