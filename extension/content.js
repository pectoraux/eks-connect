// src/content.ts
(() => {
  let lastDepth = 0;
  let lastReport = 0;
  const reportDepth = () => {
    const now = Date.now();
    if (now - lastReport < 3000)
      return;
    lastReport = now;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const depth = scrollHeight > 0 ? Math.min(1, scrollTop / scrollHeight) : 0;
    if (Math.abs(depth - lastDepth) < 0.05)
      return;
    lastDepth = depth;
    try {
      chrome.runtime.sendMessage({ type: "scroll-depth", depth });
    } catch {}
  };
  let scrollTimer = null;
  window.addEventListener("scroll", () => {
    if (scrollTimer)
      return;
    scrollTimer = setTimeout(() => {
      reportDepth();
      scrollTimer = null;
    }, 500);
  }, { passive: true });
  setTimeout(reportDepth, 2000);
})();
