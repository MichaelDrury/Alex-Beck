/* ============================================================
   Spotlight — scroll behaviour for the webinar funnel pages.
   Two independent, self-terminating modules that talk only through
   the real window.scrollY:
     A. Smooth eased wheel scrolling (desktop/fine-pointer only).
     B. Reactive gradient — parallax drift + velocity bloom, driven
        into CSS vars on .stage and rendered by .stage::before.
   Both bail out under prefers-reduced-motion.
   ============================================================ */

/* ---------- Module A: smooth eased wheel scroll ---------- */
(function(){
  "use strict";
  var mq = window.matchMedia;
  if (mq("(prefers-reduced-motion: reduce)").matches) return;
  if (mq("(pointer: coarse)").matches) return;        // touch keeps native momentum
  if (!("requestAnimationFrame" in window)) return;

  var EASE = 0.115;
  var target = window.scrollY, current = target, running = false;

  function maxScroll(){ return Math.max(0, document.documentElement.scrollHeight - window.innerHeight); }
  function clamp(v){ var m = maxScroll(); return v < 0 ? 0 : (v > m ? m : v); }

  function frame(){
    var d = target - current;
    current += d * EASE;
    if (Math.abs(d) < 0.4){ current = target; running = false; }
    window.scrollTo({ top: current, behavior: "instant" });   // 'instant' overrides CSS smooth
    if (running) requestAnimationFrame(frame);
  }

  window.addEventListener("wheel", function(e){
    if (e.ctrlKey || e.metaKey || e.altKey) return;           // never hijack zoom / modified scroll
    if (document.querySelector(".modal.show")) return;        // don't scroll the page behind an open pop-up
    e.preventDefault();
    var unit = e.deltaMode === 1 ? 16 : (e.deltaMode === 2 ? window.innerHeight : 1);
    target = clamp(target + e.deltaY * unit);
    if (!running){ running = true; current = window.scrollY; requestAnimationFrame(frame); }
  }, { passive:false });

  // resync target when scrolled by other means (anchors/scrollIntoView, keyboard, scrollbar)
  window.addEventListener("scroll", function(){ if (!running){ target = current = window.scrollY; } }, { passive:true });
  window.addEventListener("resize", function(){ target = clamp(target); }, { passive:true });
})();

/* ---------- Module B: reactive gradient (drift + bloom) ---------- */
(function(){
  "use strict";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!("requestAnimationFrame" in window)) return;

  var stage = document.querySelector(".stage");
  if (!stage) return;

  var PARALLAX_MAX = 60;     // px the crest drifts across the whole page (±30 from centre)
  var VEL_TO_GLOW  = 0.0038; // scroll velocity (px/frame) -> glow units (proportional: faster = brighter)
  var GLOW_MAX     = 1;
  var GLOW_DECAY   = 0.90;   // glow multiplier each idle frame (gentle settle)

  var lastY = window.scrollY, glow = 0, running = false;

  function maxScroll(){ return Math.max(1, document.documentElement.scrollHeight - window.innerHeight); }

  function frame(){
    var y = window.scrollY;                 // the only per-frame layout read
    var v = Math.abs(y - lastY);
    lastY = y;

    glow = Math.min(GLOW_MAX, glow * GLOW_DECAY + v * VEL_TO_GLOW);
    var shift = (y / maxScroll() - 0.5) * PARALLAX_MAX;

    stage.style.setProperty("--stage-glow", glow.toFixed(4));
    stage.style.setProperty("--stage-shift", shift.toFixed(2) + "px");

    if (glow < 0.002 && v < 0.5){           // settled -> stop the loop
      stage.style.setProperty("--stage-glow", "0");
      running = false;
      return;
    }
    requestAnimationFrame(frame);
  }

  function start(){ if (!running){ running = true; lastY = window.scrollY; requestAnimationFrame(frame); } }

  window.addEventListener("scroll", start, { passive:true });
  window.addEventListener("resize", start, { passive:true });
  start();   // set the initial parallax for the first paint
})();
