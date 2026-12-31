/* Step to Grow — Unified Motion & Interaction Kit (Zero-Build Vanilla JS)
 * Synthesizes craft inspired by 9 open-source UI/motion libraries:
 *   1. Bézier Easing   (cubic-bezier Newton-Raphson solver + tuned curves)
 *   2. NumberFlow      (smooth tabular-nums rolling numeric transitions)
 *   3. Magic UI        (subtle border-beam & shimmer button sheen)
 *   4. Liquid Glass    (pointer-tracked specular rim + SVG refraction filter)
 *   5. React Bits      (calm cursor spotlight + tactile click ripple)
 *   6. Motion          (shared-element sliding tab pill + staggered view reveal)
 *   7. dnd kit         (elevated drag feedback + animated drop zones + settle)
 *   8. Affect UI       (state-morphing status pills & calm approval entrance)
 *   9. Animate UI      (crisp completion check pop & press physics)
 *
 * Strictly honors prefers-reduced-motion, AR RTL / EN LTR, 7 themes & CSP.
 */
window.STG_MOTION = (() => {
  'use strict';

  const REDUCED = () => Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const FINE_POINTER = () => Boolean(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);

  // ---------- 1. True Cubic-Bézier Solver (gre/bezier-easing style) ----------
  function createBezier(x1, y1, x2, y2) {
    const cx = 3 * x1;
    const bx = 3 * (x2 - x1) - cx;
    const ax = 1 - cx - bx;
    const cy = 3 * y1;
    const by = 3 * (y2 - y1) - cy;
    const ay = 1 - cy - by;
    const sampleX = (t) => ((ax * t + bx) * t + cx) * t;
    const sampleY = (t) => ((ay * t + by) * t + cy) * t;
    const derivX = (t) => (3 * ax * t + 2 * bx) * t + cx;
    const solveT = (x) => {
      let t = x;
      for (let i = 0; i < 6; i++) {
        const dx = sampleX(t) - x;
        const d = derivX(t);
        if (Math.abs(dx) < 1e-5) return t;
        if (Math.abs(d) < 1e-6) break;
        t -= dx / d;
      }
      let lo = 0, hi = 1;
      t = x;
      while (lo < hi) {
        const cur = sampleX(t);
        if (Math.abs(cur - x) < 1e-5) return t;
        if (x > cur) lo = t; else hi = t;
        t = (hi + lo) * 0.5;
        if (hi - lo < 1e-5) break;
      }
      return t;
    };
    return (x) => {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      return sampleY(solveT(x));
    };
  }

  const EASE = {
    expoOut: createBezier(0.22, 1, 0.36, 1),
    springSoft: createBezier(0.34, 1.38, 0.64, 1),
    snappy: createBezier(0.2, 0.9, 0.25, 1),
  };

  // ---------- 2. NumberFlow Smooth Rolling Counter ----------
  const activeFlows = new WeakMap();
  const SKIP_IDS = new Set(['pomo-display', 'ov-pomo-time', 'prod-live-timer-clock', 'prayer-countdown']);

  function flowNumber(el, targetVal, opts = {}) {
    if (!el || !Number.isFinite(targetVal)) return;
    const prefix = opts.prefix || '';
    const suffix = opts.suffix || '';
    const decimals = Number.isInteger(opts.decimals) ? opts.decimals : 0;
    const dur = REDUCED() ? 0 : (opts.duration !== undefined ? opts.duration : 460);
    const fmt = (n) => prefix + (decimals ? n.toFixed(decimals) : String(Math.round(n))) + suffix;

    const prevRaf = activeFlows.get(el);
    if (prevRaf) cancelAnimationFrame(prevRaf);

    const startVal = Number.isFinite(opts.from) ? opts.from : (Number(el.dataset.mkVal) || 0);
    el.dataset.mkVal = String(targetVal);
    el.classList.add('mk-numflow');

    if (dur <= 0 || Math.abs(targetVal - startVal) < 0.001) {
      el.textContent = fmt(targetVal);
      return;
    }

    const t0 = performance.now();
    el.classList.remove('mk-num-bump');
    void el.offsetWidth;
    el.classList.add('mk-num-bump');

    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const e = EASE.expoOut(p);
      const cur = startVal + (targetVal - startVal) * e;
      el.textContent = fmt(cur);
      if (p < 1) {
        activeFlows.set(el, requestAnimationFrame(step));
      } else {
        el.textContent = fmt(targetVal);
        activeFlows.delete(el);
      }
    };
    activeFlows.set(el, requestAnimationFrame(step));
  }

  function observeNumericElements() {
    const parseSingleNumber = (text) => {
      const m = String(text || '').match(/^([^0-9\-]*)(\-?\d+(?:\.\d+)?)(.*)$/);
      if (!m) return null;
      return { prefix: m[1], val: Number(m[2]), suffix: m[3], decimals: (m[2].split('.')[1] || '').length };
    };
    const targets = document.querySelectorAll('#ov-score-chip, #hdr-gold, .kpi-value');
    const seen = new WeakMap();
    const mo = new MutationObserver((muts) => {
      if (REDUCED()) return;
      muts.forEach((mu) => {
        const el = mu.target.nodeType === 1 ? mu.target : mu.target.parentElement;
        if (!el || SKIP_IDS.has(el.id) || el.dataset.mkFlowing === '1') return;
        const parsed = parseSingleNumber(el.textContent.trim());
        if (!parsed || !Number.isFinite(parsed.val)) return;
        // Skip compound strings like "1 / 5" or "25:00"
        if (/[:\/]/.test(parsed.suffix.replace(/\/100$/, ''))) return;
        const prev = seen.get(el);
        seen.set(el, parsed.val);
        if (prev === undefined || prev === parsed.val) return;
        el.dataset.mkFlowing = '1';
        flowNumber(el, parsed.val, { from: prev, prefix: parsed.prefix, suffix: parsed.suffix, decimals: parsed.decimals, duration: 420 });
        setTimeout(() => { delete el.dataset.mkFlowing; }, 480);
      });
    });
    targets.forEach((el) => {
      const p = parseSingleNumber(el.textContent.trim());
      if (p) seen.set(el, p.val);
      mo.observe(el, { childList: true, characterData: true, subtree: true });
    });
  }

  // ---------- 3. Liquid Glass SVG Edge Filter Injection (CSP-Safe) ----------
  function injectGlassFilter() {
    if (document.getElementById('stg-lg-svg')) return;
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.id = 'stg-lg-svg';
    svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    svg.innerHTML = `<defs>
      <filter id="stg-lg-refract" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.015 0.015" numOctaves="1" seed="7" result="noise"/>
        <feGaussianBlur in="noise" stdDeviation="2.4" result="soft"/>
        <feDisplacementMap in="SourceGraphic" in2="soft" scale="6" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
    </defs>`;
    document.body.appendChild(svg);
  }

  // ---------- 4. React Bits Spotlight & Liquid Glass Pointer Specular ----------
  let spotRaf = 0;
  let lastPtrEvt = null;
  function bindPointerSpotlight() {
    if (!FINE_POINTER()) return;
    document.addEventListener('pointermove', (e) => {
      if (REDUCED()) return;
      lastPtrEvt = e;
      if (spotRaf) return;
      spotRaf = requestAnimationFrame(() => {
        spotRaf = 0;
        const ev = lastPtrEvt;
        if (!ev) return;
        const card = ev.target && ev.target.closest ? ev.target.closest('.card, .kpi-card, .okr-card, .badge-card, .prod-timer-banner') : null;
        if (!card) return;
        const rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = ((ev.clientX - rect.left) / rect.width) * 100;
        const y = ((ev.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty('--spot-x', `${x.toFixed(1)}%`);
        card.style.setProperty('--spot-y', `${y.toFixed(1)}%`);
      });
    }, { passive: true });
  }

  // ---------- 5. Tactile Click Ripple & Animate UI Check Pop ----------
  function bindRipplesAndCheckPops() {
    document.addEventListener('pointerdown', (e) => {
      if (REDUCED()) return;
      const btn = e.target && e.target.closest ? e.target.closest('.btn-primary, .btn-soft, .pill, .nav-item') : null;
      if (!btn || btn.disabled) return;
      const rect = btn.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const size = Math.max(rect.width, rect.height) * 1.15;
      const ripple = document.createElement('span');
      ripple.className = 'mk-ripple';
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
      btn.classList.add('mk-ripple-host');
      btn.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
    }, { passive: true });

    document.addEventListener('click', (e) => {
      if (REDUCED()) return;
      const chk = e.target && e.target.closest ? e.target.closest('.task-check, .habit-day-btn, .prayer-chip') : null;
      if (!chk) return;
      chk.classList.remove('mk-check-pop');
      void chk.offsetWidth;
      chk.classList.add('mk-check-pop');
    }, { passive: true });
  }

  // ---------- 6. Motion Shared-Element Sliding Indicator (Filter/Tab Pills) ----------
  function syncPillIndicator(container) {
    if (!container) return;
    const active = container.querySelector('.pill.active');
    let ind = container.querySelector(':scope > .mk-pill-ind');
    if (!active) {
      if (ind) ind.style.opacity = '0';
      return;
    }
    if (!ind) {
      ind = document.createElement('span');
      ind.className = 'mk-pill-ind';
      ind.setAttribute('aria-hidden', 'true');
      container.classList.add('mk-pill-track');
      container.prepend(ind);
    }
    const cRect = container.getBoundingClientRect();
    const aRect = active.getBoundingClientRect();
    if (!aRect.width || !aRect.height) return;
    ind.style.opacity = '1';
    ind.style.width = `${aRect.width}px`;
    ind.style.height = `${aRect.height}px`;
    ind.style.transform = `translate3d(${(aRect.left - cRect.left + container.scrollLeft).toFixed(1)}px, ${(aRect.top - cRect.top + container.scrollTop).toFixed(1)}px, 0)`;
  }

  function refreshAllPillIndicators() {
    document.querySelectorAll('.filter-pills').forEach(syncPillIndicator);
  }

  function bindPillIndicators() {
    document.addEventListener('click', (e) => {
      if (e.target.closest('.pill')) {
        requestAnimationFrame(() => requestAnimationFrame(refreshAllPillIndicators));
      }
    });
    window.addEventListener('resize', () => requestAnimationFrame(refreshAllPillIndicators), { passive: true });
    // Watch dynamic tab re-renders inside panels
    const mo = new MutationObserver(() => requestAnimationFrame(refreshAllPillIndicators));
    document.querySelectorAll('.view').forEach((v) => mo.observe(v, { attributes: true, attributeFilter: ['class'] }));
    setTimeout(refreshAllPillIndicators, 300);
  }

  // ---------- 7. Motion Staggered Card Reveal on View Switch ----------
  function staggerActiveView() {
    if (REDUCED()) return;
    const active = document.querySelector('.view.active');
    if (!active) return;
    const items = active.querySelectorAll(':scope > .card, :scope > .grid-2 > .card, :scope > .grid-3 > .card, :scope > div > .card');
    items.forEach((card, i) => {
      if (i > 9) return;
      card.style.setProperty('--stagger-i', String(i));
      card.classList.remove('mk-stagger-in');
      void card.offsetWidth;
      card.classList.add('mk-stagger-in');
    });
  }

  function bindViewStagger() {
    const mo = new MutationObserver((muts) => {
      muts.forEach((m) => {
        if (m.target.classList && m.target.classList.contains('active')) {
          staggerActiveView();
          requestAnimationFrame(refreshAllPillIndicators);
        }
      });
    });
    document.querySelectorAll('.view').forEach((v) => mo.observe(v, { attributes: true, attributeFilter: ['class'] }));
  }

  // ---------- 8. dnd kit Elevated Drag Feedback for Kanban ----------
  function bindDragEnhancements() {
    document.addEventListener('dragstart', (e) => {
      const card = e.target && e.target.closest ? e.target.closest('.kanban-card') : null;
      if (!card) return;
      card.classList.add('mk-dragging');
      document.body.classList.add('mk-is-dragging');
    });
    document.addEventListener('dragend', () => {
      document.querySelectorAll('.mk-dragging, .mk-drop-active').forEach((el) => {
        el.classList.remove('mk-dragging', 'mk-drop-active');
      });
      document.body.classList.remove('mk-is-dragging');
    });
    document.addEventListener('dragover', (e) => {
      const col = e.target && e.target.closest ? e.target.closest('.kanban-col') : null;
      document.querySelectorAll('.kanban-col.mk-drop-active').forEach((c) => {
        if (c !== col) c.classList.remove('mk-drop-active');
      });
      if (col) col.classList.add('mk-drop-active');
    });
    document.addEventListener('drop', (e) => {
      const col = e.target && e.target.closest ? e.target.closest('.kanban-col') : null;
      document.querySelectorAll('.mk-dragging, .mk-drop-active').forEach((el) => el.classList.remove('mk-dragging', 'mk-drop-active'));
      document.body.classList.remove('mk-is-dragging');
      if (col && !REDUCED()) {
        col.classList.remove('mk-drop-settle');
        void col.offsetWidth;
        col.classList.add('mk-drop-settle');
      }
    });
  }

  // ---------- 9. Apply Subtle Magic UI Shimmer + Hero Border Beam ----------
  function enhanceStaticAffordances() {
    document.querySelectorAll('.btn-primary').forEach((b) => b.classList.add('mk-shimmer-btn'));
    const heroCard = document.querySelector('#view-growth .card, .rec-card');
    if (heroCard) heroCard.classList.add('mk-border-beam');
  }

  // ---------- Boot ----------
  function init() {
    if (init._done) return;
    init._done = true;
    injectGlassFilter();
    enhanceStaticAffordances();
    bindPointerSpotlight();
    bindRipplesAndCheckPops();
    bindPillIndicators();
    bindViewStagger();
    bindDragEnhancements();
    observeNumericElements();
    staggerActiveView();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }

  return {
    createBezier,
    EASE,
    flowNumber,
    staggerActiveView,
    refreshAllPillIndicators,
    init,
  };
})();
