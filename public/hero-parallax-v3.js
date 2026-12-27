(() => {
  "use strict";
  const art = document.querySelector(".hero-art");
  if (!art) return;
  const track = art.parentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = window.matchMedia("(max-width: 767px)");
  let scheduled = false;
  let visible = true;
  const frame = window.requestAnimationFrame ? window.requestAnimationFrame.bind(window) : cb => window.setTimeout(cb, 16);
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  function draw() {
    scheduled = false;
    if (reduced.matches) {
      art.style.setProperty("--hero-shift", "0px");
      art.style.setProperty("--smoke-shift", "0px");
      art.style.setProperty("--smoke-drift", "0px");
      return;
    }
    if (!visible) return;
    const rect = track.getBoundingClientRect();
    const view = window.visualViewport?.height || window.innerHeight || document.documentElement.clientHeight;
    let shift;
    if (mobile.matches) {
      // The outer track stays in flow; the portrait drifts down within
      // its reserved margin, so it scrolls slower than nearby text.
      const travel = 64;
      const progress = clamp((view * 0.78 - rect.top) / (view * 0.78 + art.offsetHeight * 0.4), 0, 1);
      shift = travel * progress;
    } else {
      const range = Math.min(24, rect.height * 0.04);
      const progress = clamp((view / 2 - rect.top - rect.height / 2) / (view / 2 + rect.height / 2), -1, 1);
      shift = Math.max(0, progress) * range;
    }
    art.style.setProperty("--hero-shift", shift.toFixed(2) + "px");
    // Background moves upward much faster than the foreground as the user scrolls.
    const travel = art.offsetHeight * 0.39;
    const smokeShift = clamp((rect.top + art.offsetHeight / 2 - view / 2) * 0.65, -travel, travel);
    art.style.setProperty("--smoke-shift", smokeShift.toFixed(2) + "px");
    art.style.setProperty("--smoke-drift", (smokeShift * 0.13).toFixed(2) + "px");
  }
  function schedule() {
    if (!scheduled) {
      scheduled = true;
      frame(draw);
    }
  }
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      schedule();
    }, {rootMargin: "100px"});
    observer.observe(track);
  }
  window.addEventListener("scroll", schedule, {passive: true});
  window.addEventListener("resize", schedule, {passive: true});
  window.addEventListener("pageshow", schedule, {passive: true});
  document.addEventListener("touchmove", schedule, {passive: true});
  if (window.visualViewport) {
    window.visualViewport.addEventListener("scroll", schedule, {passive: true});
    window.visualViewport.addEventListener("resize", schedule, {passive: true});
  }
  for (const query of [reduced, mobile]) {
    if (query.addEventListener) query.addEventListener("change", schedule);
    else if (query.addListener) query.addListener(schedule);
  }
  schedule();
})();

