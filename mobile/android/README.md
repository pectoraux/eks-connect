# Eks Connect — Android App

A standalone Android Studio project that wraps the Eks Connect PWA in a WebView
and adds **native screen-broadcast streaming** via MediaProjection.

This is a real, openable Android Studio project — not a Capacitor wrapper. It
builds with standard Android tooling (Gradle, Kotlin, AGP 8.2).

## What it does

- **Wraps the PWA** in a WebView (loads `http://10.0.2.2:3000/` in the emulator,
  or your deployed URL on a real device).
- **Exposes a native bridge** (`window.AndroidBridge`) so the web app can:
  - `startScreenBroadcast(title, category, audience)` — launches the system
    MediaProjection permission dialog, then starts the foreground capture service.
  - `stopScreenBroadcast()` — stops the service.
  - `isScreenBroadcasting()` — checks if currently broadcasting.
  - `getAppInfo()` — returns platform + capabilities JSON.
- **ScreenCaptureService** — a `FOREGROUND_SERVICE_MEDIA_PROJECTION` that
  captures the screen via `MediaProjection` + `VirtualDisplay` + `ImageReader`.
  In production, frames would be encoded and published via WebRTC to an SFU
  (Milestone 3). Here, frames are captured and counted as a scaffold.

## Honest capability note

This app **cannot** read what you watch on TikTok/Instagram (Android sandbox
prevents apps from reading other apps' content). What it **can** do is
screen-broadcast: capture your entire screen (including TikTok/Instagram) and
share it with followers — like Discord mobile screen-share.

## Open in Android Studio

1. Install [Android Studio](https://developer.android.com/studio) (Hedgehog or later).
2. Open Android Studio → **File → Open** → select the `mobile/android/` directory.
3. Gradle sync runs automatically. (First sync downloads the Android Gradle
   Plugin + dependencies — requires internet.)
4. The project targets:
   - `compileSdk = 34`, `minSdk = 24`, `targetSdk = 34`
   - Kotlin 1.9.20, AGP 8.2.0, Gradle 8.2

## Build & run

### Emulator
1. Create an AVD (Android Virtual Device) — API 24+ recommended.
2. Start the Eks Connect web app on your dev machine (`bun run dev` in the
   project root → runs on port 3000).
3. In Android Studio, select the AVD and click **Run** ▶.
4. The app loads `http://10.0.2.2:3000/` (10.0.2.2 = host localhost from the
   emulator).

### Real device
1. Edit `MainActivity.kt` → change the URL in `webView.loadUrl(...)` to your
   machine's LAN IP (e.g. `http://192.168.1.50:3000/`) or your deployed URL.
2. Enable USB debugging on the device, connect, and click **Run** ▶.

## Test screen broadcasting

The web app can call the native bridge. To test from the PWA, open the browser
console and run:

```js
// Start screen broadcast (triggers the system permission dialog)
AndroidBridge.startScreenBroadcast("My live stream", "Entertainment", "followers")

// Listen for the result
window.addEventListener("screen-broadcast-started", (e) => {
  console.log("Broadcast started:", e.detail.ok)
})

// Stop
AndroidBridge.stopScreenBroadcast()
```

A persistent notification ("🔴 Eks Connect — Live") appears while broadcasting
(Android requires this for media-projection foreground services). Logcat shows
frame-capture counts every 30 frames.

## Project structure

```
mobile/android/
├── settings.gradle              # Gradle settings
├── build.gradle                 # Project-level build config
├── gradle.properties
├── gradle/wrapper/
│   └── gradle-wrapper.properties
├── .gitignore
└── app/
    ├── build.gradle             # App module build config (AGP 8.2, Kotlin 1.9)
    ├── proguard-rules.pro
    └── src/main/
        ├── AndroidManifest.xml  # Permissions + service declaration
        ├── java/com/eksconnect/app/
        │   ├── MainActivity.kt       # WebView host + AndroidBridge
        │   └── ScreenCaptureService.kt  # MediaProjection foreground service
        └── res/
            ├── layout/activity_main.xml
            ├── values/{strings,themes,colors}.xml
            ├── xml/network_security_config.xml
            ├── drawable/ic_launcher_foreground.xml
            └── mipmap-*/              # Launcher icons (PNG + adaptive XML)
```

## Permissions explained

| Permission | Why |
|---|---|
| `INTERNET`, `ACCESS_NETWORK_STATE` | Load the PWA + realtime |
| `FOREGROUND_SERVICE` | Screen-capture runs as a foreground service |
| `FOREGROUND_SERVICE_MEDIA_PROJECTION` | Android 14+ requires the typed permission |
| `POST_NOTIFICATIONS` | The persistent "live" notification (Android 13+) |
| `RECORD_AUDIO`, `MODIFY_AUDIO_SETTINGS` | Optional: stream with audio |

No permission reads your browsing history or other apps' content. The
MediaProjection captures only what the user explicitly approves via the system
dialog.

## What's NOT here (Milestone 3+)

- **WebRTC publishing**: frames are captured but not yet sent to a media server.
  Milestone 3 adds a WebRTC SFU (LiveKit/mediasoup) and wires the publisher.
- **App store assets**: screenshots, store listing, signed release build.
- **Interest-graph sync from mobile**: mobile can't read browsing, so it reads
  the graph the extension uploaded (Milestone 4 cross-platform sync).

## Troubleshooting

- **"Gradle sync failed"**: ensure you have Android Studio Hedgehog+ and JDK 17.
  The wrapper downloads Gradle 8.2 automatically.
- **WebView shows blank**: confirm the web app is running on port 3000 and
  `10.0.2.2` resolves (emulator only). For real devices, use your LAN IP.
- **Screen capture permission denied**: the system dialog must be approved. The
  service won't start on denial — the web app gets `ok: false`.
- **Notification doesn't appear (Android 13+)**: grant POST_NOTIFICATIONS at
  runtime (the app requests it on first broadcast).
