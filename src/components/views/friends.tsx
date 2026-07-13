"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { FRIENDS, INTEREST_GRAPH } from "@/lib/seed-data";
import { SectionHeader, PresenceDot, InterestPill } from "@/components/shared";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/lib/store";
import { toast } from "sonner";
import {
  Users,
  Search,
  QrCode,
  UserPlus,
  Eye,
  BookOpen,
  Film,
  FlaskConical,
  Briefcase,
  Compass,
  MessageCircle,
  Sparkles,
  Link2,
  Shield,
  Radio,
} from "lucide-react";
import type { Friend } from "@/lib/types";

const ACTIVITY_ICON: Record<string, any> = {
  reading: BookOpen,
  watching: Film,
  researching: FlaskConical,
  working: Briefcase,
  browsing: Compass,
};

export function FriendsView() {
  const [query, setQuery] = React.useState("");
  const [group, setGroup] = React.useState("All");

  const groups = ["All", "Close Friends", "Work", "Following"];
  const filtered = FRIENDS.filter((f) => {
    if (group !== "All" && f.group !== group) return false;
    if (query && !f.name.toLowerCase().includes(query.toLowerCase()) && !f.handle.includes(query)) return false;
    return true;
  });

  const onlineFriends = FRIENDS.filter((f) => f.online);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Your network"
        subtitle="Trusted connections · mutual consent before any sharing"
        icon={<Users className="w-4 h-4" />}
        action={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-1.5">
              <QrCode className="w-3.5 h-3.5" /> QR
            </Button>
            <Button size="sm" className="gap-1.5">
              <UserPlus className="w-3.5 h-3.5" /> Add friend
            </Button>
          </div>
        }
      />

      {/* Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or @handle…"
            className="pl-9"
          />
        </div>
        <div className="flex gap-1.5">
          {groups.map((g) => (
            <button
              key={g}
              onClick={() => setGroup(g)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium transition-all",
                group === g
                  ? "border-primary bg-primary/15 text-primary"
                  : "border-border/60 bg-card/40 text-muted-foreground hover:text-foreground"
              )}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      <Tabs defaultValue="feed">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="feed" className="gap-1.5 text-xs">
            <Eye className="w-3.5 h-3.5" /> Live browsing
          </TabsTrigger>
          <TabsTrigger value="friends" className="gap-1.5 text-xs">
            <Users className="w-3.5 h-3.5" /> Friends ({filtered.length})
          </TabsTrigger>
          <TabsTrigger value="shared" className="gap-1.5 text-xs">
            <Sparkles className="w-3.5 h-3.5" /> Shared discovery
          </TabsTrigger>
        </TabsList>

        {/* Live browsing feed */}
        <TabsContent value="feed" className="space-y-4">
          <Card className="border-primary/20 bg-primary/5 p-4">
            <div className="flex items-start gap-2.5">
              <Shield className="mt-0.5 w-4 h-4 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-semibold text-primary">Live browsing — consent required</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Friends only see activity you&apos;ve approved. Sensitive sites (email, banking,
                  medical) are always hidden — even from close friends.
                </p>
              </div>
            </div>
          </Card>

          <div className="space-y-3">
            {onlineFriends
              .filter((f) => f.currentActivity && f.currentActivity.visibility !== "private")
              .map((f, i) => (
                <LiveBrowsingCard key={f.id} friend={f} index={i} />
              ))}
            {onlineFriends.filter((f) => f.currentActivity && f.currentActivity.visibility !== "private").length === 0 && (
              <div className="rounded-xl border border-dashed border-border/60 p-8 text-center text-sm text-muted-foreground">
                No friends are sharing activity right now.
              </div>
            )}
          </div>
        </TabsContent>

        {/* Friends list */}
        <TabsContent value="friends">
          <div className="grid gap-3 sm:grid-cols-2">
            {filtered.map((f, i) => (
              <FriendCard key={f.id} friend={f} index={i} />
            ))}
          </div>
        </TabsContent>

        {/* Shared discovery */}
        <TabsContent value="shared" className="space-y-4">
          <Card className="border-border/50 bg-card/40 p-5">
            <SectionHeader
              title="Shared discovery"
              subtitle="Interest overlap — without exposing every page"
              icon={<Sparkles className="w-4 h-4" />}
            />
            <div className="space-y-3">
              {FRIENDS.slice(0, 4).map((f) => (
                <div key={f.id} className="rounded-lg border border-border/50 bg-card/30 p-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={f.avatar} alt={f.name} />
                      <AvatarFallback>{f.name[0]}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        You and {f.name} both follow
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {f.sharedInterests.map((i) => (
                      <InterestPill key={i} name={i} />
                    ))}
                  </div>
                  <div className="mt-2.5 rounded-md bg-muted/40 p-2">
                    <p className="text-[11px] text-muted-foreground">
                      <span className="font-medium text-foreground">{f.name}</span> recently discovered:
                    </p>
                    <p className="mt-0.5 text-xs">· New solar installation guide</p>
                    <p className="text-xs">· AI coding assistant comparison</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="border-border/50 bg-card/40 p-5">
            <SectionHeader
              title="Your interest overlap map"
              subtitle="Where your graph meets your network"
              icon={<Compass className="w-4 h-4" />}
            />
            <div className="flex flex-wrap gap-2">
              {INTEREST_GRAPH.filter((i) => i.level >= 4).map((i) => (
                <Badge
                  key={i.id}
                  variant="outline"
                  className="gap-1.5 border-primary/30 px-3 py-1.5"
                >
                  {i.name}
                  <span className="text-[10px] text-muted-foreground">
                    · {Math.floor(Math.random() * 5) + 2} friends
                  </span>
                </Badge>
              ))}
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function LiveBrowsingCard({ friend, index }: { friend: Friend; index: number }) {
  const act = friend.currentActivity!;
  const Icon = ACTIVITY_ICON[act.type] ?? Compass;
  const visLabel = {
    close: "Close friends",
    friends: "Friends",
    followers: "Followers",
    public: "Public",
    private: "Private",
  }[act.visibility];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className="border-border/50 bg-card/40 p-4">
        <div className="flex items-start gap-3">
          <div className="relative">
            <Avatar className="h-10 w-10">
              <AvatarImage src={friend.avatar} alt={friend.name} />
              <AvatarFallback>{friend.name[0]}</AvatarFallback>
            </Avatar>
            <span className="absolute -bottom-0.5 -right-0.5">
              <PresenceDot status={friend.presence} />
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="truncate text-sm font-semibold">{friend.name}</p>
              <Badge variant="outline" className="gap-1 text-[9px]">
                <Icon className="w-2.5 h-2.5" /> {friend.presence}
              </Badge>
            </div>
            <p className="truncate text-[11px] text-muted-foreground">{friend.role} · {friend.group}</p>
          </div>
          <Badge variant="outline" className="gap-1 text-[9px]">
            <Eye className="w-2.5 h-2.5" /> {visLabel}
          </Badge>
        </div>
        <div className="mt-3 flex items-center gap-3 rounded-lg border border-border/50 bg-muted/30 p-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{act.title}</p>
            <p className="truncate text-[11px] text-muted-foreground">{act.domain}</p>
          </div>
          <Button variant="ghost" size="sm" className="h-7 gap-1 text-[11px]" onClick={() => openFriendLink(act.domain)}>
            <Link2 className="w-3 h-3" /> Open
          </Button>
          <Button variant="ghost" size="sm" className="h-7 gap-1 text-[11px]" onClick={() => useAppStore.getState().openDM(friend.id)}>
            <MessageCircle className="w-3 h-3" /> Chat
          </Button>
        </div>
      </Card>
    </motion.div>
  );
}

function FriendCard({ friend, index }: { friend: Friend; index: number }) {
  const Icon = friend.currentActivity ? ACTIVITY_ICON[friend.currentActivity.type] : null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
    >
      <Card className="border-border/50 bg-card/40 p-4">
        <div className="flex items-start gap-3">
          <div className="relative">
            <Avatar className="h-11 w-11">
              <AvatarImage src={friend.avatar} alt={friend.name} />
              <AvatarFallback>{friend.name[0]}</AvatarFallback>
            </Avatar>
            {friend.online && (
              <span className="absolute -bottom-0.5 -right-0.5">
                <PresenceDot status={friend.presence} />
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-semibold">{friend.name}</p>
              {(friend.unreadCount ?? 0) > 0 && (
                <Badge className="bg-rose-500 text-[9px] hover:bg-rose-600">{friend.unreadCount}</Badge>
              )}
            </div>
            <p className="truncate text-[11px] text-muted-foreground">{friend.role}</p>
            <Badge variant="outline" className="mt-1 text-[9px]">{friend.group}</Badge>
          </div>
        </div>
        {friend.currentActivity && (
          <div className="mt-2.5 flex items-center gap-2 rounded-md bg-muted/30 px-2.5 py-1.5">
            {Icon && <Icon className="w-3 h-3 shrink-0 text-primary" />}
            <p className="truncate text-[11px] text-muted-foreground">
              <span className="font-medium text-foreground/80">{friend.presence}:</span>{" "}
              {friend.currentActivity.title}
            </p>
          </div>
        )}
        <div className="mt-2.5 flex flex-wrap gap-1">
          {friend.sharedInterests.slice(0, 3).map((i) => (
            <Badge key={i} variant="outline" className="text-[9px]">{i}</Badge>
          ))}
        </div>
        <div className="mt-3 flex gap-1.5">
          <Button variant="outline" size="sm" className="h-7 flex-1 gap-1 text-[11px]" onClick={() => useAppStore.getState().openDM(friend.id)}>
            <MessageCircle className="w-3 h-3" /> Message
          </Button>
          <Button variant="ghost" size="sm" className="h-7 flex-1 gap-1 text-[11px]" onClick={() => { useAppStore.getState().setView("streams"); toast.info("Opening live streams…"); }}>
            <Radio className="w-3 h-3" /> Watch
          </Button>
        </div>
      </Card>
    </motion.div>
  );
}

/** Open a friend's currently-viewed page in a new tab. */
function openFriendLink(domain: string) {
  const url = domain.startsWith("http") ? domain : `https://${domain}`;
  try {
    window.open(url, "_blank", "noopener,noreferrer");
    toast.success(`Opened ${domain}`);
  } catch {
    toast.error("Couldn't open the link");
  }
}
