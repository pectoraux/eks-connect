# Eks Connect — Cross-Platform Architecture

Eks Connect is a privacy-first AI relationship & opportunity discovery product.
This document describes the architecture for shipping it as **three platforms from
one shared core**: a Next.js PWA, a Chrome/Edge/Brave/Arc Extension (Manifest V3),
and an iOS/Android mobile app (Capacitor).

---

## 1. Feasibility — what each platform can and cannot do

| Capability | Web PWA | Browser Extension (MV3) | Mobile App (Capacitor) |
|---|---|---|---|
| Build interest graph from browsing | Simulated only | **YES — local, native** | No (sandboxed) |
| Share current page URL/title with followers | Simulated | **YES — native** | Only inside in-app browser |
| Stream a tab to followers (metadata + AI summary) | Simulated | **YES — native** | N/A |
| Stream what's on screen (TikTok, Instagram, any app) | No | No | **YES — screen broadcast** |
| Read TikTok/Instagram URLs as structured data | No | No (sandbox) | **No (OS sandbox)** |
| Real-time chat / reactions / presence | YES | YES | YES |
| Local-first, no raw history upload | YES | **YES (strongest)** | YES |

### Key honest conclusions

1. **The browser extension is the natural home for browsing analysis and
   tab-streaming.** It has permitted access to the active tab. The web app can
   only simulate this. Moving the interest-graph builder into the extension's
   service worker is strictly more private and more accurate.

2. **Mobile cannot read what you watch on TikTok/Instagram.** iOS and Android
   sandbox apps. One app cannot read another app's URLs or content. This is an
   OS-level restriction, not a tooling gap.

3. **Mobile CAN screen-broadcast.** Using iOS `ReplayKit` and Android
   `MediaProjection`, the mobile app captures the entire screen (including
   TikTok/Instagram running natively) and streams it via WebRTC. Followers see
   your screen — like Discord mobile screen-share or Instagram Live. This is
   "share your screen," not "share this TikTok URL," but visually followers see
   exactly what you see. This requires a WebRTC media server (SFU).

4. **The optimal mobile experience is screen-broadcast streaming**, not
   structured activity sharing. The mobile app focuses on: consuming the
   interest graph (synced from the extension/web), discovery, chat, and
   screen-broadcast streaming.

---

## 2. Optimized architecture — pragmatic monorepo

We do NOT refactor the working Next.js app. We keep it as the shared core and add
two thin platform shells. This is lower-risk than a full workspace refactor and
is how many production companies ship cross-platform.

```
my-project/
├── src/                      # Shared Next.js PWA (the core, unchanged)
│   ├── app/                  #   routes, API
│   ├── components/           #   UI (reused by web + popup)
│   ├── lib/                  #   types, store, ai, seed-data
│   └── hooks/                #   use-realtime, etc.
├── prisma/                   # Shared schema
├── mini-services/
│   └── realtime/             # Socket.IO — shared by ALL platforms (chat, presence, stream metadata)
├── extension/                # NEW — Chrome MV3 extension (Milestone 1)
│   ├── manifest.json
│   ├── src/
│   │   ├── background.ts     #   Service worker — local browsing analysis engine
│   │   ├── content.ts        #   Content script — scroll/reading-time capture
│   │   ├── popup.tsx         #   Popup UI (React, reuses shared theme)
│   │   ├── sidepanel.tsx     #   Side panel UI (Chrome 114+)
│   │   ├── lib/
│   │   │   ├── privacy.ts    #   Sensitive-site detection + domain rules (shared logic)
│   │   │   ├── interest-graph.ts  # Local graph builder (port of web logic)
│   │   │   ├── storage.ts    #   chrome.storage adapter
│   │   │   └── realtime.ts   #   Socket.IO client (for tab-streaming)
│   │   └── icons/
│   ├── package.json          #   Independent Bun project
│   └── README.md             #   Load-unpacked instructions
├── mobile/                   # NEW — Capacitor shell (Milestone 2)
│   ├── capacitor.config.ts
│   ├── src/
│   │   ├── screen-capture.ts #   Native bridge: ReplayKit (iOS) + MediaProjection (Android)
│   │   └── webrtc-client.ts  #   WebRTC publisher → media server
│   └── README.md
├── media-server/             # NEW — WebRTC SFU (Milestone 3, optional)
│   └── (LiveKit / mediasoup / Janus — chosen at Milestone 3)
├── ARCHITECTURE.md           # This file
└── package.json              # Root — orchestrates builds
```

### Platform responsibilities

- **Web PWA** (`src/`): The full app. Hosts the API, AI, Prisma, the realtime
  service client. The "source of truth" UI. Works standalone. When the extension
  is installed, the web app reads the interest graph from `chrome.storage.local`
  (via `externally_connectable` or a shared storage bridge) instead of simulating
  it.
- **Extension** (`extension/`): The privacy-first browsing analysis engine. Runs
  locally in the browser. Builds the interest graph, enforces domain rules,
  auto-blocks sensitive sites, and broadcasts tab-stream metadata to the realtime
  service. The popup/side panel is a lightweight UI that reuses the web theme.
- **Mobile** (`mobile/`): Capacitor wraps the built PWA. Adds native
  screen-capture plugins for broadcasting. Syncs the interest graph from the
  cloud (the extension uploads anonymized embeddings, not raw history).
- **Realtime service** (`mini-services/realtime/`): Shared by all three. Handles
  chat, presence, stream-metadata events. Unchanged.
- **Media server** (`media-server/`, Milestone 3): WebRTC SFU for mobile
  screen-broadcast video. Separate from the realtime metadata service.

### Data flow

```
Browser (extension) ──builds graph locally──> chrome.storage.local
                       │
                       └──anonymized embeddings (opt-in)──> Web API ──> Prisma
                                                                    │
Mobile app <──reads graph + matches──> Web API <──────────────────┘
    │
    └──screen capture (ReplayKit/MediaProjection)──> WebRTC ──> Media server ──> viewers
```

---

## 3. What's shared vs. platform-specific

| Layer | Shared | Platform-specific |
|---|---|---|
| Types (`src/lib/types.ts`) | YES — imported everywhere | — |
| Seed data | YES | — |
| AI helpers (`src/lib/ai.ts`) | YES (server-only) | — |
| Realtime hooks | YES | Extension adds tab-stream publisher; mobile adds screen-capture publisher |
| UI components (shadcn) | YES | Popup uses a subset; mobile uses full |
| Interest-graph logic | YES (pure TS, portable) | Extension runs it in service worker; web runs it (simulated) |
| Privacy rules engine | YES (pure TS) | Extension enforces at capture time; web shows in Privacy dashboard |
| Browsing capture | — | Extension: `chrome.tabs`/`webNavigation`. Mobile: in-app browser only |
| Screen video capture | — | Mobile: `ReplayKit`/`MediaProjection`. Extension: `chrome.tabCapture` (audio/video of a tab) |
| WebRTC video pipeline | — | Mobile + (optional) extension tab-capture |

---

## 4. Privacy invariants (must hold on every platform)

1. Raw browsing history is NEVER uploaded from any platform. Only anonymized
   embeddings or explicit user shares.
2. Sensitive categories (banking, medical, email, government, NSFW, etc.) are
   auto-blocked on every platform — never shared, never streamed, even if the
   user tries.
3. The extension's analysis runs entirely in the service worker + `chrome.storage.local`.
   The graph leaves the device only as embeddings, and only if the user opted in.
4. Mobile screen-broadcast shows a clear "live" indicator and can be stopped
   instantly. The broadcaster sees what's being shared.
5. Private Mode is a kill switch on all platforms — when on, NOTHING is shared or
   analyzed, no exceptions.

---

## 5. Milestone roadmap

### Milestone 1 — Chrome Extension (MV3) foundation ✅ (this phase)
- `extension/manifest.json` (MV3, permissions: storage, tabs, activeTab, scripting; host permissions on-demand)
- Background service worker: `chrome.tabs.onUpdated` + `webNavigation` listeners, page classification, reading-time tracking, sensitive-site auto-block, domain rules, local interest-graph builder, private-mode respect
- Content script: scroll-depth + reading-time capture on user-approved domains
- Popup UI (React, reuses theme): privacy status, current page analysis, top interests, quick toggles, "Share this page to feed", "Start a tab stream", "Open Eks Connect"
- `/api/feed/share` endpoint: accepts a consented page share, broadcasts via realtime `feed:browsing`
- Build with Bun, load-unpacked instructions, icons
- **Testable**: load unpacked in Chrome, browse, see the graph build locally

### Milestone 2 — Mobile (Capacitor) shell
- `mobile/capacitor.config.ts` wrapping the built PWA
- Native plugin scaffold: `ScreenCapture` bridge (iOS ReplayKit + Android MediaProjection)
- Sync interest graph from cloud (reads embeddings the extension uploaded)
- Mobile-only "Go live — share my screen" button (uses the native plugin)
- Docs: how to build/run on iOS/Android simulators
- **Honest limit noted**: cannot read TikTok/Instagram URLs; can screen-broadcast them

### Milestone 3 — WebRTC media server (for mobile screen-broadcast video)
- Standalone SFU (LiveKit recommended — managed, or self-hosted mediasoup)
- Publisher pipeline: mobile screen capture → WebRTC → SFU
- Viewer pipeline: web/extension/mobile subscribes → renders video stream
- Stream metadata (title, category, chat) still flows through the existing realtime service
- **Requires real infrastructure** — cannot fully run in this sandbox; scaffold + docs only

### Milestone 4 — Cross-platform sync
- Extension uploads anonymized embeddings to the web API (opt-in)
- Web + mobile consume the real graph (not simulated)
- Shared identity: one account across web/extension/mobile
- Cross-device presence

### Milestone 5 — Extension tab-capture streaming (bonus)
- `chrome.tabCapture` to capture a tab's audio/video and publish to the SFU
- Lets desktop extension users stream a tab's VIDEO (not just metadata) — e.g. stream a YouTube watch party
- Bridges the gap between mobile screen-broadcast and extension tab-metadata streaming

### Milestone 6 — Store readiness
- Chrome Web Store MV3 submission (privacy policy, permissions justification, single-purpose)
- iOS App Store + Google Play (Capacitor build, screen-capture usage descriptions)
- PWA installability audit

---

## 6. Why this architecture

- **Keeps the working app intact.** No risky refactor. The Next.js app stays the
  source of truth and works standalone.
- **Each platform does what it's best at.** Extension = browsing analysis (local,
  private). Mobile = screen-broadcast (the only way to "share" TikTok/IG). Web =
  the full experience + API host.
- **Honest about OS limits.** We don't pretend mobile can read TikTok URLs. We
  give it the one capability it actually has (screen broadcast) and make it great.
- **Shared backbone.** The realtime service + types + privacy engine are written
  once, used everywhere.
- **Incremental.** Each milestone ships something testable. Milestone 1 (the
  extension) is the highest-value, most-testable-in-this-sandbox piece, so it
  comes first.
