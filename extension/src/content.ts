// Content script — injected into pages the user is browsing (with permission).
// Captures scroll depth and sends it to the background service worker.

(() => {
  let lastDepth = 0;
  let lastReport = 0;

  const reportDepth = () => {
    const now = Date.now();
    if (now - lastReport < 3000) return; // throttle to every 3s
    lastReport = now;

    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const depth = scrollHeight > 0 ? Math.min(1, scrollTop / scrollHeight) : 0;
    if (Math.abs(depth - lastDepth) < 0.05) return; // only report meaningful changes
    lastDepth = depth;

    try {
      chrome.runtime.sendMessage({ type: "scroll-depth", depth });
    } catch {
      // service worker may be inactive; ignore
    }
  };

  // Throttled scroll listener
  let scrollTimer: ReturnType<typeof setTimeout> | null = null;
  window.addEventListener(
    "scroll",
    () => {
      if (scrollTimer) return;
      scrollTimer = setTimeout(() => {
        reportDepth();
        scrollTimer = null;
      }, 500);
    },
    { passive: true }
  );

  // Report once on load
  setTimeout(reportDepth, 2000);
})();
