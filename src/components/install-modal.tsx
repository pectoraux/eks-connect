"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  X,
  Download,
  Puzzle,
  CheckCircle2,
  ArrowRight,
  Chrome,
  ExternalLink,
  Copy,
} from "lucide-react";

interface InstallModalProps {
  open: boolean;
  onClose: () => void;
  type: "extension" | "mobile";
}

export function InstallModal({ open, onClose, type }: InstallModalProps) {
  if (type === "extension") {
    return <ExtensionInstallModal open={open} onClose={onClose} />;
  }
  return <MobileInstallModal open={open} onClose={onClose} />;
}

function ExtensionInstallModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [downloaded, setDownloaded] = React.useState(false);

  const handleDownload = () => {
    // Trigger the ZIP download
    const link = document.createElement("a");
    link.href = "/downloads/eks-connect-extension.zip";
    link.download = "eks-connect-extension.zip";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setDownloaded(true);
    toast.success("Extension downloaded! Follow the steps below to load it.");
  };

  const copyUrl = () => {
    navigator.clipboard.writeText("chrome://extensions");
    toast.success("Copied! Paste it in a new tab.");
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-background/80 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 280, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-border/60 bg-card p-5 scrollbar-thin sm:rounded-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 text-primary">
                  <Puzzle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold">Install the browser extension</h3>
                  <p className="text-[11px] text-muted-foreground">
                    Privacy-first local browsing analysis · Chrome / Edge / Brave / Arc
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
                <X className="w-4 h-4" />
              </Button>
            </div>

            {/* Why install */}
            <div className="mt-4 rounded-lg border border-primary/20 bg-primary/5 p-3">
              <p className="text-xs leading-relaxed text-foreground/80">
                The extension builds your <span className="font-semibold text-primary">real interest graph locally</span> from
                your actual browsing — the web app can&apos;t do this. It auto-blocks sensitive sites,
                lets you share pages and start tab streams, and syncs anonymized embeddings (opt-in).
                Raw URLs never leave your device.
              </p>
            </div>

            {/* Step 1: Download */}
            <Step
              number={1}
              title="Download the extension"
              done={downloaded}
            >
              <Button onClick={handleDownload} className="w-full gap-2" size="sm">
                <Download className="w-4 h-4" />
                {downloaded ? "Downloaded — get it again" : "Download eks-connect-extension.zip"}
              </Button>
              <p className="mt-1.5 text-[11px] text-muted-foreground">
                ~17 KB · Contains the built extension (manifest, service worker, popup, icons)
              </p>
            </Step>

            {/* Step 2: Unzip */}
            <Step
              number={2}
              title="Unzip the file"
              done={false}
            >
              <p className="text-xs text-muted-foreground">
                Double-click the downloaded <code className="rounded bg-muted px-1 py-0.5 text-[10px]">eks-connect-extension.zip</code> to
                extract it. Remember where you saved the folder — you&apos;ll need it in step 4.
              </p>
            </Step>

            {/* Step 3: Open chrome://extensions */}
            <Step
              number={3}
              title="Open the extensions page"
              done={false}
            >
              <p className="text-xs text-muted-foreground mb-2">
                Open a new tab and go to <code className="rounded bg-muted px-1 py-0.5 text-[10px]">chrome://extensions</code> (or
                the equivalent for your browser — <code className="text-[10px]">edge://extensions</code>,
                <code className="text-[10px]"> brave://extensions</code>, etc.)
              </p>
              <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={copyUrl}>
                <Copy className="w-3 h-3" /> Copy the URL
              </Button>
            </Step>

            {/* Step 4: Enable dev mode + load unpacked */}
            <Step
              number={4}
              title="Enable Developer mode & load"
              done={false}
            >
              <ol className="space-y-1.5 text-xs text-muted-foreground">
                <li className="flex gap-2">
                  <span className="font-semibold text-foreground">a.</span>
                  Toggle <span className="font-medium text-foreground">Developer mode</span> on (top-right corner)
                </li>
                <li className="flex gap-2">
                  <span className="font-semibold text-foreground">b.</span>
                  Click <span className="font-medium text-foreground">Load unpacked</span> (top-left)
                </li>
                <li className="flex gap-2">
                  <span className="font-semibold text-foreground">c.</span>
                  Select the unzipped <span className="font-medium text-foreground">eks-connect-extension</span> folder
                </li>
              </ol>
            </Step>

            {/* Step 5: Pin & use */}
            <Step
              number={5}
              title="Pin it & start browsing"
              done={false}
            >
              <p className="text-xs text-muted-foreground">
                Click the puzzle icon in your toolbar → pin Eks Connect. Click the Eks icon to see your
                live interest graph build as you browse. Toggle <span className="font-medium">Sync to web app</span> in the popup
                to connect it here.
              </p>
            </Step>

            {/* Browser links */}
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-border/50 bg-card/30 p-2.5">
              <Chrome className="w-4 h-4 shrink-0 text-muted-foreground" />
              <span className="flex-1 text-[11px] text-muted-foreground">
                Works with Chromium-based browsers (Chrome, Edge, Brave, Arc, Vivaldi)
              </span>
            </div>

            <div className="mt-4 flex gap-2">
              <Button variant="outline" className="flex-1" onClick={onClose}>
                Close
              </Button>
              <Button
                className="flex-1 gap-1.5"
                onClick={() => {
                  if (!downloaded) {
                    handleDownload();
                  } else {
                    window.open("chrome://extensions", "_blank");
                  }
                }}
              >
                {downloaded ? (
                  <>Open extensions <ArrowRight className="w-4 h-4" /></>
                ) : (
                  <>Start <ArrowRight className="w-4 h-4" /></>
                )}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function MobileInstallModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <AnimatePresence>
      {open && (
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
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-border/60 bg-card p-5 scrollbar-thin sm:rounded-2xl"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 text-primary">
                  <Puzzle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold">Get the mobile app</h3>
                  <p className="text-[11px] text-muted-foreground">Screen-broadcast streaming · iOS & Android</p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
                <X className="w-4 h-4" />
              </Button>
            </div>

            <div className="mt-4 rounded-lg border border-primary/20 bg-primary/5 p-3">
              <p className="text-xs leading-relaxed text-foreground/80">
                The mobile app wraps this PWA and adds <span className="font-semibold text-primary">screen-broadcast
                streaming</span> — share what you&apos;re watching on TikTok, Instagram, or any app with your followers.
              </p>
            </div>

            <div className="mt-4 space-y-3">
              <Card className="border-border/50 bg-card/30 p-4">
                <p className="text-sm font-semibold">Android</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Open the <code className="rounded bg-muted px-1 text-[10px]">mobile/android/</code> folder in Android
                  Studio, sync Gradle, and run on an emulator or device. Includes a WebView host + MediaProjection
                  screen-capture service.
                </p>
                <a
                  href="https://github.com/pectoraux/eks-connect/tree/main/mobile/android"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  View on GitHub <ExternalLink className="w-3 h-3" />
                </a>
              </Card>

              <Card className="border-border/50 bg-card/30 p-4">
                <p className="text-sm font-semibold">iOS (via Capacitor)</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  On a Mac with Xcode, run <code className="rounded bg-muted px-1 text-[10px]">npx cap add ios</code> then
                  <code className="rounded bg-muted px-1 text-[10px]"> npx cap open ios</code>. Uses ReplayKit for
                  screen-broadcast.
                </p>
                <a
                  href="https://github.com/pectoraux/eks-connect/blob/main/mobile/README.md"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  Setup guide <ExternalLink className="w-3 h-3" />
                </a>
              </Card>
            </div>

            <div className="mt-4 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
              <p className="text-[11px] leading-relaxed text-amber-700 dark:text-amber-200/80">
                <span className="font-semibold">Honest limit:</span> Mobile apps cannot read TikTok/Instagram URLs (OS
                sandbox). They CAN screen-broadcast your screen so followers see what you see — like Discord mobile
                screen-share.
              </p>
            </div>

            <Button variant="outline" className="mt-4 w-full" onClick={onClose}>
              Close
            </Button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Step({
  number,
  title,
  done,
  children,
}: {
  number: number;
  title: string;
  done: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-4 flex gap-3">
      <div
        className={cn(
          "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold",
          done ? "bg-emerald-500 text-white" : "bg-muted text-muted-foreground"
        )}
      >
        {done ? <CheckCircle2 className="w-4 h-4" /> : number}
      </div>
      <div className="min-w-0 flex-1">
        <p className={cn("text-sm font-medium", done && "text-muted-foreground line-through")}>{title}</p>
        <div className="mt-1">{children}</div>
      </div>
    </div>
  );
}
