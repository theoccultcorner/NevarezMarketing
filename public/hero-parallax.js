(() => {
  "use strict";
  const art = document.querySelector(".hero-art");
  if (!art || !window.requestAnimationFrame) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let scheduled = false;
  let visible = true;
  function draw() {
    scheduled = false;
    if (reduced.matches || !visible) {
      art.style.setProperty("--hero-shift", "0px");
      return;
    }
    const rect = art.getBoundingClientRect();
    const view = window.innerHeight || document.documentElement.clientHeight;
    // Keep the image inside its frame, and reduce travel on smaller devices.
    const range = Math.min(window.innerWidth < 768 ? 10 : 20, rect.height * 0.035);
    const progress = Math.max(-1, Math.min(1, (view / 2 - rect.top - rect.height / 2) / (view / 2 + rect.height / 2)));
    art.style.setProperty("--hero-shift", (progress * range).toFixed(2) + "px");
  }
  function schedule() {
    if (!scheduled) {
      scheduled = true;
      window.requestAnimationFrame(draw);
    }
  }
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      schedule();
    }, {rootMargin: "60px"});
    observer.observe(art);
  }
  window.addEventListener("scroll", schedule, {passive: true});
  window.addEventListener("resize", schedule, {passive: true});
  if (reduced.addEventListener) reduced.addEventListener("change", schedule);
  schedule();
})();
