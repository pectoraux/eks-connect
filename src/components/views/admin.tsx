"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { SectionHeader } from "@/components/shared";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  ShieldCheck,
  Users,
  Clock,
  Check,
  X,
  Mail,
  RefreshCw,
  Inbox,
  UserPlus,
} from "lucide-react";

interface WaitlistEntry {
  id: string;
  email: string;
  name: string | null;
  userType: string;
  intentions: string[];
  status: string;
  createdAt: string;
  reviewedAt: string | null;
  note: string | null;
}

export function AdminView() {
  const [entries, setEntries] = React.useState<WaitlistEntry[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [approving, setApproving] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/waitlist");
      const data = await res.json();
      if (data?.entries) setEntries(data.entries);
    } catch {
      toast.error("Failed to load waitlist");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const approve = async (id: string) => {
    setApproving(id);
    try {
      const res = await fetch("/api/admin/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "approve", entryId: id }),
      });
      const data = await res.json();
      if (data.ok) {
        toast.success(`Account created. Temp password: ${data.tempPassword}`, { duration: 8000 });
        load();
      } else {
        toast.error(data.error || "Failed to approve");
      }
    } catch {
      toast.error("Failed to approve");
    } finally {
      setApproving(null);
    }
  };

  const reject = async (id: string) => {
    try {
      const res = await fetch("/api/admin/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reject", entryId: id }),
      });
      const data = await res.json();
      if (data.ok) {
        toast.success("Entry rejected");
        load();
      } else {
        toast.error(data.error || "Failed to reject");
      }
    } catch {
      toast.error("Failed to reject");
    }
  };

  const pending = entries.filter((e) => e.status === "pending");
  const approved = entries.filter((e) => e.status === "approved");
  const rejected = entries.filter((e) => e.status === "rejected");

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Admin — Waitlist & Users"
        subtitle="Approve waitlist entries to create user accounts."
        icon={<ShieldCheck className="w-4 h-4" />}
        action={
          <Button variant="outline" size="sm" onClick={load} disabled={loading} className="gap-1.5">
            <RefreshCw className={cn("w-3.5 h-3.5", loading && "animate-spin")} /> Refresh
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="border-border/50 bg-card/40 p-4">
          <Clock className="w-4 h-4 text-amber-400" />
          <p className="mt-2 text-2xl font-bold tabular-nums">{pending.length}</p>
          <p className="text-[11px] text-muted-foreground">Pending</p>
        </Card>
        <Card className="border-border/50 bg-card/40 p-4">
          <Check className="w-4 h-4 text-emerald-400" />
          <p className="mt-2 text-2xl font-bold tabular-nums">{approved.length}</p>
          <p className="text-[11px] text-muted-foreground">Approved</p>
        </Card>
        <Card className="border-border/50 bg-card/40 p-4">
          <X className="w-4 h-4 text-rose-400" />
          <p className="mt-2 text-2xl font-bold tabular-nums">{rejected.length}</p>
          <p className="text-[11px] text-muted-foreground">Rejected</p>
        </Card>
      </div>

      {/* Pending list */}
      <Card className="border-border/50 bg-card/40 p-5">
        <SectionHeader
          title="Pending approvals"
          subtitle={`${pending.length} waiting`}
          icon={<Inbox className="w-4 h-4" />}
        />
        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-16 rounded-lg bg-muted/40 shimmer" />
            ))}
          </div>
        ) : pending.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border/60 p-8 text-center">
            <Inbox className="mx-auto h-8 w-8 text-muted-foreground/50" />
            <p className="mt-2 text-sm text-muted-foreground">No pending requests.</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {pending.map((entry, i) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="flex flex-col gap-3 rounded-lg border border-border/50 bg-card/30 p-3 sm:flex-row sm:items-center"
              >
                <Avatar className="h-10 w-10 shrink-0">
                  <AvatarFallback>{(entry.name || entry.email)[0].toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{entry.name || entry.email}</p>
                  <p className="truncate text-[11px] text-muted-foreground flex items-center gap-1">
                    <Mail className="w-3 h-3" /> {entry.email}
                  </p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    <Badge variant="outline" className="text-[9px] capitalize">{entry.userType}</Badge>
                    {entry.intentions?.slice(0, 3).map((it) => (
                      <Badge key={it} variant="outline" className="text-[9px]">{it}</Badge>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    className="gap-1.5"
                    disabled={approving === entry.id}
                    onClick={() => approve(entry.id)}
                  >
                    {approving === entry.id ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <UserPlus className="w-3.5 h-3.5" />
                    )}
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1.5"
                    onClick={() => reject(entry.id)}
                  >
                    <X className="w-3.5 h-3.5" /> Reject
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </Card>

      {/* Approved + rejected history */}
      {(approved.length > 0 || rejected.length > 0) && (
        <Card className="border-border/50 bg-card/40 p-5">
          <SectionHeader
            title="History"
            subtitle={`${approved.length} approved · ${rejected.length} rejected`}
            icon={<Users className="w-4 h-4" />}
          />
          <div className="space-y-1.5">
            {[...approved, ...rejected].map((entry) => (
              <div
                key={entry.id}
                className="flex items-center gap-2 rounded-md border border-border/40 bg-card/30 px-2.5 py-1.5"
              >
                <span className={cn(
                  "flex h-6 w-6 items-center justify-center rounded-full text-[10px]",
                  entry.status === "approved" ? "bg-emerald-500/15 text-emerald-400" : "bg-rose-500/15 text-rose-400"
                )}>
                  {entry.status === "approved" ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                </span>
                <span className="flex-1 truncate text-xs">{entry.email}</span>
                <Badge variant="outline" className="text-[9px] capitalize">{entry.userType}</Badge>
                <span className="text-[10px] text-muted-foreground">
                  {entry.reviewedAt ? new Date(entry.reviewedAt).toLocaleDateString() : ""}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Admin info */}
      <Card className="border-primary/20 bg-primary/5 p-4">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 w-4 h-4 shrink-0 text-primary" />
          <div>
            <p className="text-sm font-semibold text-primary">How approval works</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              When you approve a waitlist entry, Eks creates a real user account with a temporary
              password. In production, this password would be emailed to the user. For now, it&apos;s
              shown in a toast (8 seconds) — copy it and share it with the user manually.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
