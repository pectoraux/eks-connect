"use client";

import * as React from "react";
import Link from "next/link";
import { useAppStore } from "@/lib/store";
import { NAV_ITEMS } from "@/components/nav-config";
import { cn } from "@/lib/utils";
import {
  ShieldCheck,
  Eye,
  EyeOff,
  Github,
  Chrome,
  Smartphone,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export function AppFooter() {
  const privateMode = useAppStore((s) => s.privateMode);
  const togglePrivateMode = useAppStore((s) => s.togglePrivateMode);
  const permissions = useAppStore((s) => s.permissions);
  const grantedCount = Object.values(permissions).filter(Boolean).length;

  return (
    <footer className="mt-auto border-t border-border/60 bg-card/40 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 py-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5 font-medium text-foreground/70">
              <ShieldCheck className="w-3.5 h-3.5 text-primary" />
              Eks Connect
            </span>
            <span className="flex items-center gap-1.5">
              <span className={cn("w-1.5 h-1.5 rounded-full", privateMode ? "bg-rose-400" : "bg-emerald-400")} />
              {privateMode ? "Private session active" : "Standard session"}
            </span>
            <span>{grantedCount}/10 permissions granted</span>
            <span className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">Local-first · Zero raw history uploaded</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant={privateMode ? "destructive" : "outline"}
              className="h-8 gap-1.5 text-xs"
              onClick={togglePrivateMode}
            >
              {privateMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {privateMode ? "Exit Private Mode" : "Private Mode"}
            </Button>
            <div className="hidden md:flex items-center gap-1.5 text-xs text-muted-foreground">
              <PlatformBadge icon={Chrome} label="Chrome MV3" />
              <PlatformBadge icon={Smartphone} label="PWA" />
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 rounded-md border border-border/60 px-2 py-1 transition-colors hover:bg-muted"
              >
                <Github className="w-3.5 h-3.5" />
                <span>Open Source</span>
              </a>
            </div>
          </div>
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground/70">
          Eks Connect is a privacy-first AI companion. Browsing analysis runs only after explicit
          permission. Sensitive sites (banking, medical, email, government) are never shared. You can
          pause, export, or delete everything at any time from the Privacy dashboard.
        </p>
      </div>
    </footer>
  );
}

function PlatformBadge({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
  return (
    <span className="flex items-center gap-1.5 rounded-md border border-border/60 px-2 py-1">
      <Icon className="w-3.5 h-3.5" />
      <span>{label}</span>
    </span>
  );
}

export { Link };
