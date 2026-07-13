"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LIVE_STREAMS, STREAM_CATEGORIES, INTEREST_GRAPH } from "@/lib/seed-data";
import { LiveBadge, SectionHeader, PresenceDot } from "@/components/shared";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useStreamChat, useStreamFeed } from "@/hooks/use-realtime";
import { useAppStore } from "@/lib/store";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  Radio,
  Users,
  Lock,
  Link2,
  Sparkles,
  Send,
  Heart,
  ThumbsUp,
  Laugh,
  Flame,
  ExternalLink,
  X,
  Play,
  MonitorPlay,
  Eye,
  Shield,
  Globe,
  type LucideIcon,
} from "lucide-react";
import type { LiveStream } from "@/lib/types";

const AUDIENCE_META: Record<string, { icon: LucideIcon; label: string; color: string }> = {
  public: { icon: Globe, label: "Public", color: "text-emerald-400" },
  followers: { icon: Users, label: "Followers", color: "text-sky-400" },
  friends: { icon: Heart, label: "Friends", color: "text-rose-400" },
  link: { icon: Link2, label: "Private link", color: "text-amber-400" },
  group: { icon: Users, label: "Private group", color: "text-violet-400" },
};

const CATEGORY_COLORS: Record<string, string> = {
  Coding: "bg-emerald-500/15 text-emerald-400",
  Investing: "bg-amber-500/15 text-amber-400",
  Research: "bg-violet-500/15 text-violet-400",
  Business: "bg-sky-500/15 text-sky-400",
  Learning: "bg-rose-500/15 text-rose-400",
};

export function StreamsView() {
  const [active, setActive] = React.useState<LiveStream | null>(null);
  const [starting, setStarting] = React.useState(false);
  const [category, setCategory] = React.useState<string>("All");
  const [myStreams, setMyStreams] = React.useState<LiveStream[]>([]);
  const [streamingNow, setStreamingNow] = React.useState<LiveStream | null>(null);
  const { remoteStreams, broadcastStreamCreated, broadcastStreamEnded } = useStreamFeed();

  const allStreams = [...myStreams, ...remoteStreams, ...LIVE_STREAMS];
  const filtered =
    category === "All" ? allStreams : allStreams.filter((s) => s.category === category);

  const handleGoLive = (stream: LiveStream) => {
    setMyStreams((prev) => [stream, ...prev]);
    setStreamingNow(stream);
    setStarting(false);
    broadcastStreamCreated(stream);
    toast.success(`🔴 You're live! "${stream.title}"`);
  };

  const handleStopStream = () => {
    if (streamingNow) {
      setMyStreams((prev) => prev.map((s) => (s.id === streamingNow.id ? { ...s, isLive: false } : s)));
      broadcastStreamEnded(streamingNow.id);
      toast.success("Stream ended. Replay saved to your profile.");
      setStreamingNow(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Streaming-active banner */}
      {streamingNow && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-3 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-3">
            <LiveBadge />
            <div>
              <p className="text-sm font-semibold text-rose-700 dark:text-rose-200">
                You&apos;re streaming: {streamingNow.title}
              </p>
              <p className="text-[11px] text-muted-foreground">
                Audience: {streamingNow.audience} · Sensitive tabs auto-blocked · A visible indicator shows while live.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="h-8 gap-1.5" onClick={() => setActive(streamingNow)}>
              <Eye className="w-3.5 h-3.5" /> View stream
            </Button>
            <Button variant="destructive" size="sm" className="h-8 gap-1.5" onClick={handleStopStream}>
              <X className="w-3.5 h-3.5" /> Stop streaming
            </Button>
          </div>
        </motion.div>
      )}

      <SectionHeader
        title="Live browsing streams"
        subtitle="Watch what people are discovering — right now."
        icon={<Radio className="w-4 h-4" />}
        action={
          <Button onClick={() => setStarting(true)} className="gap-1.5" disabled={!!streamingNow}>
            <MonitorPlay className="w-4 h-4" /> {streamingNow ? "Already live" : "Start a stream"}
          </Button>
        }
      />

      {/* Category filter */}
      <div className="flex flex-wrap gap-2">
        {["All", ...STREAM_CATEGORIES.slice(0, 8)].map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium transition-all",
              category === c
                ? "border-primary bg-primary/15 text-primary"
                : "border-border/60 bg-card/40 text-muted-foreground hover:text-foreground"
            )}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Discovery feed */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((s, i) => (
          <StreamCard key={s.id} stream={s} index={i} onWatch={() => setActive(s)} />
        ))}
      </div>

      {/* AI discovery explainer */}
      <Card className="border-primary/20 bg-primary/5 p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <p className="text-sm font-semibold">How streams are ranked for you</p>
            <p className="mt-1 text-xs text-muted-foreground">
              The discovery feed weighs your interest graph, AI profile similarity, current trends,
              and geographic relevance — so a construction engineer sees &quot;Live: Comparing concrete
              admixtures&quot; while a developer sees &quot;Live: Building an AI SaaS.&quot; Sensitive tabs are
              never broadcast.
            </p>
          </div>
        </div>
      </Card>

      {/* Viewer */}
      <AnimatePresence>
        {active && <StreamViewer stream={active} onClose={() => setActive(null)} />}
      </AnimatePresence>

      {/* Start stream dialog */}
      <AnimatePresence>
        {starting && <StartStreamDialog onClose={() => setStarting(false)} onGoLive={handleGoLive} />}
      </AnimatePresence>
    </div>
  );
}

function StreamCard({
  stream,
  index,
  onWatch,
}: {
  stream: LiveStream;
  index: number;
  onWatch: () => void;
}) {
  const aud = AUDIENCE_META[stream.audience];
  const AudIcon = aud.icon;
  const catColor = CATEGORY_COLORS[stream.category] ?? "bg-primary/15 text-primary";
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card
        onClick={onWatch}
        className="group cursor-pointer overflow-hidden border-border/50 bg-card/40 transition-all hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5"
      >
        <div className="relative h-32 overflow-hidden bg-gradient-to-br from-amber-500/15 via-card to-rose-500/10">
          <div aria-hidden className="absolute inset-0 bg-dots opacity-30" />
          <div className="absolute left-3 top-3 flex items-center gap-2">
            <LiveBadge />
            <Badge className={cn("gap-1", catColor)} variant="secondary">
              {stream.category}
            </Badge>
          </div>
          <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-background/70 px-2 py-0.5 text-xs font-medium backdrop-blur">
            <Users className="w-3 h-3" /> {stream.viewerCount}
          </div>
          <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg">
              <Play className="w-5 h-5 fill-current" />
            </div>
          </div>
          <div className="absolute bottom-2 left-3 right-3">
            <p className="truncate text-xs font-medium text-foreground/80">
              {stream.currentSite.domain} · {stream.currentSite.title}
            </p>
          </div>
        </div>
        <div className="p-4">
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug">{stream.title}</h3>
          <div className="mt-2.5 flex items-center gap-2">
            <Avatar className="h-7 w-7">
              <AvatarImage src={stream.streamer.avatar} alt={stream.streamer.name} />
              <AvatarFallback>{stream.streamer.name[0]}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium">{stream.streamer.name}</p>
              <p className="truncate text-[10px] text-muted-foreground">{stream.streamer.role}</p>
            </div>
            <Badge variant="outline" className={cn("gap-1 text-[10px]", aud.color)}>
              <AudIcon className="w-2.5 h-2.5" /> {aud.label}
            </Badge>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1">
            {stream.tags.slice(0, 3).map((t) => (
              <Badge key={t} variant="outline" className="text-[9px]">{t}</Badge>
            ))}
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

function StreamViewer({ stream, onClose }: { stream: LiveStream; onClose: () => void }) {
  const { messages, reactions, sendMessage, sendReaction } = useStreamChat(stream.id);
  const [input, setInput] = React.useState("");
  const [activeTab, setActiveTab] = React.useState(0);
  const aud = AUDIENCE_META[stream.audience];
  const AudIcon = aud.icon;
  const sharedTabs = stream.tabs.filter((t) => t.shared);

  const handleSend = () => {
    if (!input.trim()) return;
    sendMessage(input);
    setInput("");
  };

  // seed an initial system message so chat isn't empty
  React.useEffect(() => {
    if (messages.length === 0) {
      // the server seeds 2 welcome messages on join; if still empty, show placeholder
    }
  }, [messages]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-stretch justify-center bg-background/90 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.96, opacity: 0 }}
        className="flex w-full max-w-6xl flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <LiveBadge />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{stream.title}</p>
              <p className="truncate text-[11px] text-muted-foreground">
                {stream.streamer.name} · {stream.startedAt} · {stream.viewerCount} watching
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className={cn("gap-1 text-[10px]", aud.color)}>
              <AudIcon className="w-2.5 h-2.5" /> {aud.label}
            </Badge>
            <Button variant="ghost" size="icon" onClick={onClose} className="h-9 w-9">
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="grid flex-1 grid-cols-1 overflow-hidden lg:grid-cols-3">
          {/* Main: current site + tabs */}
          <div className="flex flex-col overflow-hidden lg:col-span-2">
            <div className="flex items-center gap-3 border-b border-border/60 px-4 py-3">
              <Avatar className="h-9 w-9">
                <AvatarImage src={stream.streamer.avatar} alt={stream.streamer.name} />
                <AvatarFallback>{stream.streamer.name[0]}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{stream.streamer.name}</p>
                <p className="truncate text-[11px] text-muted-foreground">{stream.streamer.role} · Trust {stream.streamer.trustScore}</p>
              </div>
              <FollowButton streamerId={stream.streamer.id} name={stream.streamer.name} />
            </div>

            {/* Current site preview */}
            <div className="border-b border-border/60 p-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Eye className="w-3.5 h-3.5 text-amber-400" />
                Currently exploring
              </div>
              <div className="mt-2 rounded-lg border border-border/60 bg-card/50 p-3">
                <p className="text-xs text-muted-foreground">{stream.currentSite.domain}</p>
                <p className="mt-0.5 text-sm font-semibold">{stream.currentSite.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">{stream.currentSite.description}</p>
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-2 h-7 gap-1 text-xs"
                  onClick={() => openExternal(stream.currentSite.url, stream.currentSite.domain)}
                >
                  <ExternalLink className="w-3 h-3" /> Open this page
                </Button>
              </div>
            </div>

            {/* AI summary */}
            <div className="border-b border-border/60 p-4">
              <div className="flex items-start gap-2.5 rounded-lg border border-primary/20 bg-primary/5 p-3">
                <Sparkles className="mt-0.5 w-4 h-4 shrink-0 text-primary" />
                <div>
                  <p className="text-[11px] font-semibold text-primary">AI stream intelligence</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-foreground/80">{stream.aiSummary}</p>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex-1 overflow-hidden p-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Streamer&apos;s tabs ({sharedTabs.length} shared)
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 gap-1 text-[11px]"
                  onClick={() => {
                    sharedTabs.forEach((t) => openExternal(t.url, t.domain));
                    toast.success(`Opened ${sharedTabs.length} shared tab${sharedTabs.length > 1 ? "s" : ""} in new window${sharedTabs.length > 1 ? "s" : ""}`);
                  }}
                >
                  <ExternalLink className="w-3 h-3" /> Open all shared tabs
                </Button>
              </div>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {stream.tabs.map((tab, i) => (
                  <button
                    key={i}
                    onClick={() => tab.shared && (openExternal(tab.url, tab.domain), toast.success(`Opened ${tab.domain}`))}
                    className={cn(
                      "flex items-center gap-2.5 rounded-lg border p-2.5 text-left transition-colors",
                      tab.shared
                        ? activeTab === i
                          ? "border-primary bg-primary/5"
                          : "border-border/50 bg-card/30 hover:border-primary/40"
                        : "border-rose-500/20 bg-rose-500/5 cursor-not-allowed"
                    )}
                  >
                    {tab.shared ? (
                      <Globe className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 shrink-0 text-rose-400" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className={cn("truncate text-xs font-medium", !tab.shared && "text-muted-foreground")}>
                        {tab.title}
                      </p>
                      <p className="truncate text-[10px] text-muted-foreground">{tab.domain}</p>
                    </div>
                    {!tab.shared && (
                      <Badge variant="outline" className="gap-1 text-[9px] text-rose-400 border-rose-500/30">
                        <Lock className="w-2 h-2" /> Private
                      </Badge>
                    )}
                  </button>
                ))}
              </div>
              <div className="mt-3 flex items-center gap-2 rounded-lg border border-amber-500/20 bg-amber-500/5 p-2.5">
                <Shield className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                <p className="text-[11px] text-amber-700 dark:text-amber-200/80">
                  Sensitive tabs (banking, email, private docs) are automatically blocked from
                  streaming and shown as 🔒 Private Tab.
                </p>
              </div>
            </div>
          </div>

          {/* Chat */}
          <div className="flex flex-col overflow-hidden border-t border-border/60 lg:border-l lg:border-t-0">
            <div className="border-b border-border/60 px-4 py-3">
              <p className="text-sm font-semibold">Live chat</p>
              <p className="text-[11px] text-muted-foreground">Be kind. Moderated by AI + community.</p>
            </div>
            <ScrollArea className="flex-1 px-4">
              <div className="space-y-2.5 py-3">
                {messages.length === 0 && (
                  <p className="py-6 text-center text-xs text-muted-foreground">
                    Be the first to say something 👋
                  </p>
                )}
                {messages.map((m) => (
                  <div key={m.id} className="flex items-start gap-2">
                    <div className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold", m.system ? "bg-muted text-muted-foreground" : "bg-primary/15 text-primary")}>
                      {m.name[0]}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px]">
                        <span className={cn("font-semibold", m.system && "text-muted-foreground")}>{m.name}</span>
                      </p>
                      <p className="text-xs leading-snug text-foreground/90">{m.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>

            {/* Reactions display + buttons */}
            <div className="border-t border-border/60 px-3 pt-2">
              {reactions.length > 0 && (
                <div className="mb-1.5 flex flex-wrap gap-1">
                  <AnimatePresence>
                    {reactions.slice(-8).map((r, i) => (
                      <motion.span
                        key={`${r.userId}-${i}-${r.emoji}`}
                        initial={{ scale: 0, opacity: 0, y: 10 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0, opacity: 0 }}
                        className="inline-flex items-center rounded-full bg-muted/70 px-1.5 py-0.5 text-xs"
                      >
                        {r.emoji}
                      </motion.span>
                    ))}
                  </AnimatePresence>
                </div>
              )}
              <div className="flex items-center gap-1.5 pb-2">
                {[Heart, ThumbsUp, Laugh, Flame].map((Icon, i) => (
                  <button
                    key={i}
                    onClick={() => sendReaction(["❤️", "👍", "😂", "🔥"][i])}
                    className="flex h-8 w-8 items-center justify-center rounded-full transition-transform hover:scale-125 hover:bg-muted"
                    title="React"
                  >
                    <span className="text-sm">{["❤️", "👍", "😂", "🔥"][i]}</span>
                  </button>
                ))}
                {reactions.length > 0 && (
                  <span className="ml-auto text-[10px] text-muted-foreground">
                    {reactions.length} reaction{reactions.length > 1 ? "s" : ""}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 border-t border-border/60 p-3">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder="Say something…"
                className="h-9 text-sm"
              />
              <Button size="icon" className="h-9 w-9" onClick={handleSend} disabled={!input.trim()}>
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function StartStreamDialog({
  onClose,
  onGoLive,
}: {
  onClose: () => void;
  onGoLive: (stream: LiveStream) => void;
}) {
  const [title, setTitle] = React.useState("");
  const [category, setCategory] = React.useState("Learning");
  const [audience, setAudience] = React.useState("public");

  const handleGoLive = () => {
    const topInterest = INTEREST_GRAPH[0]?.name ?? "web exploration";
    const stream: LiveStream = {
      id: `my-${Date.now()}`,
      streamer: {
        id: "you",
        name: "You",
        handle: "@you",
        avatar:
          "data:image/svg+xml;utf8," +
          encodeURIComponent(
            "<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#10b981'/><stop offset='1' stop-color='#0d9488'/></linearGradient></defs><rect width='80' height='80' rx='20' fill='url(%23g)'/><text x='50%' y='55%' font-family='Georgia,serif' font-size='30' fill='white' text-anchor='middle' font-weight='700'>You</text></svg>"
          ),
        role: "Creator",
        trustScore: 88,
      },
      title: title.trim() || `Exploring ${topInterest}`,
      category,
      audience: audience as LiveStream["audience"],
      viewerCount: 0,
      startedAt: "just now",
      currentSite: {
        domain: "your-browser.local",
        title: "Starting up — your current tab appears here",
        description: `Your live browsing on ${topInterest.toLowerCase()} will be shared with ${audience}.`,
        url: "#",
      },
      tabs: [
        { title: "Your current tab", domain: "your-browser.local", url: "#", shared: true },
      ],
      aiSummary: `You're now live. As you browse, Eks will summarize what you're exploring and share it with your ${audience}. Sensitive tabs (banking, email) are auto-blocked.`,
      tags: [topInterest, category, "Live"],
      reactions: 0,
      isLive: true,
    };
    onGoLive(stream);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-background/80 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-t-2xl border border-border/60 bg-card p-5 sm:rounded-2xl"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-500/15 text-rose-400">
              <MonitorPlay className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold">Start a browsing stream</h3>
              <p className="text-[11px] text-muted-foreground">Share what you discover, live.</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <label className="text-xs font-medium text-muted-foreground">Stream title</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Researching AI agents for construction"
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Category</label>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {STREAM_CATEGORIES.slice(0, 8).map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-xs font-medium transition-all",
                    category === c
                      ? "border-primary bg-primary/15 text-primary"
                      : "border-border/60 bg-card/40 text-muted-foreground"
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Audience</label>
            <div className="mt-1 grid grid-cols-2 gap-1.5">
              {[
                { v: "public", l: "Public", d: "Anyone can discover" },
                { v: "followers", l: "Followers", d: "Approved followers" },
                { v: "friends", l: "Friends", d: "Mutual connections" },
                { v: "link", l: "Private link", d: "Anyone with the link" },
              ].map((a) => (
                <button
                  key={a.v}
                  onClick={() => setAudience(a.v)}
                  className={cn(
                    "rounded-lg border p-2 text-left transition-all",
                    audience === a.v
                      ? "border-primary bg-primary/5"
                      : "border-border/60 bg-card/40"
                  )}
                >
                  <p className="text-xs font-semibold">{a.l}</p>
                  <p className="text-[10px] text-muted-foreground">{a.d}</p>
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/5 p-2.5">
            <Shield className="mt-0.5 w-3.5 h-3.5 shrink-0 text-amber-400" />
            <p className="text-[11px] text-amber-700 dark:text-amber-200/80">
              Sensitive sites (banking, email, medical, NSFW) are auto-blocked. A visible indicator
              shows while streaming. You can end the stream anytime.
            </p>
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <Button variant="outline" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button className="flex-1 gap-1.5" onClick={handleGoLive}>
            <Radio className="w-4 h-4" /> Go live
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/** Open an external URL safely; ignores placeholder "#" links. */
function openExternal(url: string, domain: string) {
  if (!url || url === "#" || url.startsWith("#")) {
    toast.info(`${domain} — link not shareable in this demo`);
    return;
  }
  try {
    window.open(url, "_blank", "noopener,noreferrer");
  } catch {
    toast.error("Couldn't open the link");
  }
}

/** Follow toggle for a streamer, persisted in the store. */
function FollowButton({ streamerId, name }: { streamerId: string; name: string }) {
  const followed = useAppStore((s) => s.followedIds.includes(streamerId));
  const toggleFollow = useAppStore((s) => s.toggleFollow);
  return (
    <Button
      variant={followed ? "default" : "outline"}
      size="sm"
      className="gap-1.5"
      onClick={() => {
        toggleFollow(streamerId);
        toast.success(followed ? `Unfollowed ${name}` : `Following ${name}`);
      }}
    >
      <Heart className={cn("w-3.5 h-3.5", followed && "fill-current")} />
      {followed ? "Following" : "Follow"}
    </Button>
  );
}
