# Eks Connect — Browser Extension (Manifest V3)

The privacy-first AI browsing companion. This extension runs the **local browsing
analysis engine** — it builds your evolving interest graph on-device, applies
domain privacy rules, auto-blocks sensitive sites, and lets you share consented
pages or start tab streams with your followers.

## What it does (that the web app can't)

- **Real local browsing analysis.** The web app only simulates the interest
  graph. The extension builds it from your actual browsing — locally, in the
  service worker, with your permission.
- **Tab streaming.** Share the current tab's metadata (URL, title, AI summary)
  with followers, live. Sensitive tabs are auto-blocked.
- **Per-page privacy decisions.** Every page is classified (safe / sensitive /
  private) in real time. Private pages never enter the graph or get shared.
- **Reading-time tracking.** Time spent on each safe page accumulates and
  weights your interest graph — all locally.

## Privacy invariants (enforced in code)

1. **Raw URLs are never uploaded.** Only derived interests leave the device, and
   only if you enable "Share anonymized embeddings" (off by default).
2. **Sensitive categories are auto-blocked.** Banking, medical, email,
   government, NSFW, password managers, cloud storage, HR portals — never shared,
   never in the graph, even if you try.
3. **Private mode is a kill switch.** When on, nothing is analyzed, nothing is
   shared, in-memory sessions are cleared.
4. **All state is local.** Everything lives in `chrome.storage.local`. You can
   wipe it anytime.

## Build

```bash
cd extension
bun install
bun run build
```

This produces `background.js`, `content.js`, and `popup.js` in the extension
root.

## Load as an unpacked extension (Chrome / Edge / Brave / Arc)

1. Build the extension (see above).
2. Open `chrome://extensions` (or `edge://extensions`, `brave://extensions`).
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked**.
5. Select the `extension/` directory (the one containing `manifest.json`).
6. The Eks Connect icon appears in your toolbar. Pin it for easy access.

## Use it

1. **Browse normally.** Open any safe webpage (e.g. a Wikipedia article, a
   dev.to blog post, an arxiv paper). The popup shows the current page
   classification and your interest graph building up.
2. **Open the popup** (click the toolbar icon) to see:
   - Current page: title, domain, time spent, sensitivity badge.
   - Your interest graph: top 5 interests with star levels and attention bars.
   - Quick controls: Private mode, Tracking, Discoverable toggles.
   - "Share this page to feed" — broadcasts the page to your followers' live
     browsing feed (consented, one-off).
   - "Start a tab stream" — begins a live tab stream your followers can watch.
   - "Open Eks Connect" — opens the full web app.
3. **Visit a banking or email site.** The popup shows "🔒 Private — never
   shared" and the page is excluded from the graph automatically.
4. **Toggle Private mode** to pause all analysis instantly.

## Architecture

```
extension/
├── manifest.json              # MV3 manifest
├── popup.html                 # Popup entry HTML
├── src/
│   ├── background.ts          # Service worker — the analysis engine
│   ├── content.ts             # Content script — scroll-depth capture
│   ├── popup.ts               # Popup UI (vanilla TS, no React)
│   ├── lib/
│   │   ├── privacy.ts         # Sensitive-site detection + rules (pure TS, shared)
│   │   ├── interest-graph.ts  # Local graph builder (pure TS, shared)
│   │   └── storage.ts         # chrome.storage.local adapter
│   └── icons/
└── package.json
```

### Files

- **`background.ts`** — the service worker. Listens to `chrome.tabs.onUpdated`
  and `onActivated`, classifies each page, accumulates reading time, flushes
  safe sessions to the interest graph in `chrome.storage.local`, and handles
  "share page" / "start tab stream" messages from the popup.
- **`content.ts`** — injected into pages (with permission). Captures scroll
  depth and reports it to the background worker (throttled).
- **`popup.ts`** — the popup UI. Reads state from storage, renders the current
  page analysis + interest graph + controls, and sends messages to the
  background worker.
- **`lib/privacy.ts`** — pure TS. Pattern-based sensitive-site detection,
  domain-rule matching, and the final visibility decision. This file is
  portable — it can be imported by the web app's Privacy dashboard too.
- **`lib/interest-graph.ts`** — pure TS. Keyword-based interest detection,
  graph mutation, weight recomputation, trend computation. Portable.
- **`lib/storage.ts`** — typed wrapper around `chrome.storage.local` with
  defaults merging and change subscriptions.

## Web app integration

The extension posts shared pages and stream starts to the web app's
`/api/feed/share` endpoint, which stores them and (in production) relays to the
realtime Socket.IO service for broadcast to followers. The web app's Friends →
Live browsing feed reads from `GET /api/feed/share` to show extension-shared
pages.

## Permissions explained (for Chrome Web Store review)

- `storage` — store the interest graph and settings locally.
- `tabs` — read tab URL/title for analysis (only when not in private mode).
- `activeTab` — access the active tab on user action.
- `scripting` — inject the content script for scroll-depth capture.
- `optional_host_permissions: ["<all_urls>"]` — requested on-demand, not at
  install. The extension works with whatever the user grants.

The single purpose: **build a private, local interest graph from browsing to
help users discover relevant people and opportunities.**

## Development

```bash
bun run dev   # rebuild on file change
```

After rebuilding, reload the extension in `chrome://extensions` (click the
reload arrow on the Eks Connect card).
