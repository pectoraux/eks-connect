// Popup UI — rendered into popup.html. Vanilla TS (no React) for a lightweight,
// fast popup. Reads state from chrome.storage.local via the background worker.

import { getState, setState, type ExtensionState } from "./lib/storage";
import { topInterests } from "./lib/interest-graph";
import { classifyDomain, decideVisibility } from "./lib/privacy";

const root = document.getElementById("root")!;

function render(state: ExtensionState) {
  const interests = topInterests(state.interestGraph, 5);
  const session = state.currentSession;
  const sessionSeconds = session ? Math.round((Date.now() - session.startedAt) / 1000) : 0;

  root.innerHTML = `
    <div class="container">
      <header>
        <div class="brand">
          <div class="logo">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
              <circle cx="6" cy="6" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>
              <circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none"/>
              <path d="M6 6L12 12M18 6L12 12M6 18L12 12M18 18L12 12"/>
            </svg>
          </div>
          <div>
            <div class="title">Eks Connect</div>
            <div class="subtitle">Privacy-first companion</div>
          </div>
        </div>
        <div class="status ${state.privateMode ? "status-private" : state.trackingPaused ? "status-paused" : "status-active"}">
          ${state.privateMode ? "Private" : state.trackingPaused ? "Paused" : "Active"}
        </div>
      </header>

      ${session ? `
        <section class="card">
          <div class="card-label">Current page</div>
          <div class="page-title">${escapeHtml(session.title)}</div>
          <div class="page-domain">${escapeHtml(session.domain)} · ${formatTime(sessionSeconds)}</div>
          <div class="badge ${session.sensitivity === "private" ? "badge-private" : session.sensitivity === "sensitive" ? "badge-sensitive" : "badge-safe"}">
            ${session.sensitivity === "private" ? "🔒 Private — never shared" : session.sensitivity === "sensitive" ? "⚠️ Sensitive" : "✓ Safe"}
            ${session.category ? ` · ${session.category}` : ""}
          </div>
        </section>
      ` : `
        <section class="card card-empty">
          <div class="card-label">No page being tracked</div>
          <div class="muted">Open a webpage to start analysis.</div>
        </section>
      `}

      <section class="card">
        <div class="card-label">Your interest graph <span class="muted">(${Object.keys(state.interestGraph).length})</span></div>
        ${interests.length === 0 ? `<div class="muted">Start browsing to build your graph. It stays local.</div>` : interests.map((i) => `
          <div class="interest-row">
            <div class="interest-name">${escapeHtml(i.name)}</div>
            <div class="interest-bar">
              <div class="interest-bar-fill" style="width:${i.weight * 100}%"></div>
            </div>
            <div class="interest-level">${"★".repeat(i.level)}${"☆".repeat(5 - i.level)}</div>
          </div>
        `).join("")}
      </section>

      <section class="card">
        <div class="card-label">Quick controls</div>
        <label class="toggle-row">
          <span>Private mode</span>
          <button class="toggle ${state.privateMode ? "on" : ""}" data-action="private"></button>
        </label>
        <label class="toggle-row">
          <span>Tracking</span>
          <button class="toggle ${!state.trackingPaused ? "on" : ""}" data-action="tracking"></button>
        </label>
        <label class="toggle-row">
          <span>Discoverable</span>
          <button class="toggle ${state.discoverable ? "on" : ""}" data-action="discoverable"></button>
        </label>
        <label class="toggle-row">
          <span>Sync to web app <span class="muted">(embeddings only)</span></span>
          <button class="toggle ${state.permissions.shareEmbeddings ? "on" : ""}" data-action="sync"></button>
        </label>
      </section>

      <section class="actions">
        <button class="btn btn-primary" data-action="share" ${!session || session.sensitivity !== "safe" ? "disabled" : ""}>
          Share this page to feed
        </button>
        <button class="btn btn-secondary" data-action="stream" ${!session || session.sensitivity !== "safe" ? "disabled" : ""}>
          Start a tab stream
        </button>
        <button class="btn btn-tertiary" data-action="open-app">
          Open Eks Connect ↗
        </button>
      </section>

      <section class="stats">
        <div><strong>${state.stats.totalPages}</strong> pages · <strong>${formatTime(state.stats.totalSeconds)}</strong> tracked · <strong>${state.stats.privateBlocked}</strong> blocked</div>
      </section>
    </div>
  `;

  attachHandlers();
}

function attachHandlers() {
  root.querySelectorAll("[data-action]").forEach((el) => {
    el.addEventListener("click", async (e) => {
      const action = (e.currentTarget as HTMLElement).dataset.action;
      const state = await getState();
      switch (action) {
        case "private":
          await setState({ privateMode: !state.privateMode });
          break;
        case "tracking":
          await setState({ trackingPaused: !state.trackingPaused });
          break;
        case "discoverable":
          await setState({ discoverable: !state.discoverable });
          break;
        case "sync":
          await setState({
            permissions: {
              ...state.permissions,
              shareEmbeddings: !state.permissions.shareEmbeddings,
            },
          });
          showFlash(
            !state.permissions.shareEmbeddings
              ? "Sync on — anonymized embeddings sent to web app"
              : "Sync off — graph stays local only"
          );
          break;
        case "share":
          if (state.currentSession) {
            try {
              const res = await chrome.runtime.sendMessage({
                type: "share-page",
                page: {
                  url: state.currentSession.domain,
                  domain: state.currentSession.domain,
                  title: state.currentSession.title,
                  visibility: "public",
                },
              });
              if (res?.ok) showFlash("Shared to your followers' feed");
              else showFlash("Couldn't share: " + (res?.error || "unknown"));
            } catch (err) {
              showFlash("Error: " + String(err));
            }
          }
          break;
        case "stream":
          if (state.currentSession) {
            const title = `Live: ${state.currentSession.domain}`;
            try {
              const res = await chrome.runtime.sendMessage({
                type: "start-tab-stream",
                stream: { title, category: "Research", audience: "public" },
              });
              if (res?.ok) showFlash("🔴 Tab stream started! Open Eks Connect to view.");
              else showFlash("Couldn't stream: " + (res?.error || "unknown"));
            } catch (err) {
              showFlash("Error: " + String(err));
            }
          }
          break;
        case "open-app":
          chrome.tabs.create({ url: "http://localhost:3000/" });
          window.close();
          break;
      }
    });
  });
}

function showFlash(msg: string) {
  const flash = document.createElement("div");
  flash.className = "flash";
  flash.textContent = msg;
  document.body.appendChild(flash);
  setTimeout(() => flash.remove(), 2500);
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}

function formatTime(sec: number): string {
  if (sec < 60) return `${sec}s`;
  if (sec < 3600) return `${Math.round(sec / 60)}m`;
  return `${(sec / 3600).toFixed(1)}h`;
}

// Initial render + subscribe to changes
getState().then(render);
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local") {
    getState().then(render);
  }
});

// Re-render every 5s to update session timer
setInterval(() => {
  getState().then(render);
}, 5000);
