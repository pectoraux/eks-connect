# Eks Connect — Mobile App

Two approaches, both included:

## 1. Android — standalone Studio project (`android/`)

A real, openable Android Studio project (NOT Capacitor-dependent) that wraps the
PWA in a WebView and adds native screen-broadcast streaming via MediaProjection.

**Open in Android Studio:** `File → Open → mobile/android/`. See
[`android/README.md`](./android/README.md) for full build instructions.

Features:
- WebView host with a `window.AndroidBridge` JavaScript interface
- `ScreenCaptureService` — MediaProjection foreground service (captures screen)
- Adaptive launcher icon
- Network security config for localhost dev
- Targets API 24–34, Kotlin 1.9, AGP 8.2

## 2. iOS — Capacitor (`capacitor.config.ts`)

Use Capacitor to wrap the PWA for iOS. The config is at `capacitor.config.ts`.
On a Mac with Xcode:

```bash
bun add -D @capacitor/core @capacitor/cli @capacitor/ios
npx cap init "Eks Connect" "com.eksconnect.app" --web-dir=out
npx cap add ios
npx cap copy
npx cap open ios
```

Screen-broadcast on iOS uses `ReplayKit` — see `src/screen-capture.ts` for the
native bridge interface.

## Honest capability summary

| Feature | Possible on mobile? | How |
|---|---|---|
| Read browsing history from other apps (TikTok, Instagram, Chrome) | **NO** | OS sandbox prevents it |
| Build interest graph from in-app browsing | Yes (limited) | In-app WebView with content extraction |
| Sync interest graph from extension (via cloud) | **YES** | Extension uploads embeddings → mobile reads them via `/api/profile/sync` |
| Discover people, chat, reactions, presence | **YES** | Reuses the web app + realtime service |
| Stream your SCREEN (including TikTok/Instagram) to followers | **YES** | MediaProjection (Android) / ReplayKit (iOS) → WebRTC |
| Stream a specific TikTok/Instagram URL as structured data | **NO** | OS sandbox — cannot read other apps' URLs |

**Bottom line:** mobile users can screen-broadcast what they're watching on
TikTok/Instagram (followers see their screen), but the app cannot read the
TikTok/Instagram content as data. This is an OS-level restriction, not a
tooling gap.
