(() => {
  "use strict";
  const cards = Array.from(document.querySelectorAll(".service-art"));
  if (!cards.length) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  let queued = false;
  function draw() {
    queued = false;
    if (reduced.matches) {
      for (const card of cards) {
        card.style.setProperty("--service-smoke-y", "0px");
        card.style.setProperty("--service-smoke-x", "0px");
      }
      return;
    }
    const viewport = window.visualViewport;
    const view = viewport?.height || window.innerHeight || document.documentElement.clientHeight;
    const viewportTop = viewport?.offsetTop || 0;
    for (const card of cards) {
      const r = card.getBoundingClientRect();
      // Match the hero: scroll from +64% to -64% throughout visibility.
      const progress = clamp((view + viewportTop - r.top) / (view + r.height), 0, 1);
      const shift = r.height * .64 * (1 - 2 * progress);
      card.style.setProperty("--service-smoke-y", shift.toFixed(2) + "px");
      card.style.setProperty("--service-smoke-x", (shift * (card.classList.contains("service-art--social") ? -.12 : .12)).toFixed(2) + "px");
    }
  }
  function schedule() {
    if (!queued) {
      queued = true;
      window.requestAnimationFrame(draw);
    }
  }
  window.addEventListener("scroll",schedule,{passive:true});
  window.addEventListener("resize",schedule,{passive:true});
  window.addEventListener("pageshow",schedule,{passive:true});
  document.addEventListener("touchmove",schedule,{passive:true});
  if(window.visualViewport){
    window.visualViewport.addEventListener("scroll",schedule,{passive:true});
    window.visualViewport.addEventListener("resize",schedule,{passive:true});
  }
  if(reduced.addEventListener)reduced.addEventListener("change",schedule);
  else if(reduced.addListener)reduced.addListener(schedule);
  schedule();
})();
