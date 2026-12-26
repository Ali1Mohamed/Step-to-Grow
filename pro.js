/* Pro Features Module for Step to Grow (Qadam / قَدَم):
 * Confetti celebrations, Streak Freeze math, Smart Daily Coach, Analytics Pro SVG Charts.
 */
window.STG_PRO = (() => {
  'use strict';

  // ---------- Confetti Burst Engine ----------
  let confRaf = null;
  function launchConfetti(durationMs = 2400) {
    const cv = document.getElementById('confetti-canvas');
    if (!cv) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = cv.getContext('2d');
    cv.width = window.innerWidth;
    cv.height = window.innerHeight;
    cv.classList.remove('hidden');

    const colors = ['#4f46e5', '#0d9488', '#10b981', '#f59e0b', '#ec4899', '#38bdf8', '#a78bfa'];
    const pieces = Array.from({ length: 120 }, () => ({
      x: Math.random() * cv.width,
      y: -20 - Math.random() * cv.height * 0.35,
      w: 7 + Math.random() * 7,
      h: 5 + Math.random() * 8,
      vx: (Math.random() - 0.5) * 4.5,
      vy: 3 + Math.random() * 4.5,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.22,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    const start = performance.now();
    cancelAnimationFrame(confRaf);
    function frame(now) {
      const elapsed = now - start;
      ctx.clearRect(0, 0, cv.width, cv.height);
      const fade = elapsed > durationMs - 600 ? Math.max(0, (durationMs - elapsed) / 600) : 1;
      ctx.globalAlpha = fade;
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.06;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (elapsed < durationMs) {
        confRaf = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, cv.width, cv.height);
        cv.classList.add('hidden');
      }
    }
    confRaf = requestAnimationFrame(frame);
  }

  // ---------- Streak with Freeze Shield Support ----------
  function addDaysLocal(iso, delta) {
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + delta);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  }
  function todayLocal() {
    const dt = new Date();
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  }

  function computeProtectedStreak(dayScores, frozenDates = []) {
    const frozen = new Set(frozenDates || []);
    const td = todayLocal();
    let streak = 0;
    let cursor = (dayScores[td] > 0 || frozen.has(td)) ? td : addDaysLocal(td, -1);
    while (dayScores[cursor] > 0 || frozen.has(cursor)) {
      streak++;
      cursor = addDaysLocal(cursor, -1);
      if (streak > 999) break;
    }
    return streak;
  }

  // ---------- Smart Daily Coach ("خطة اليوم الذهبية") ----------
  function buildCoachSteps(state, budgetStats, prayerLabels, ar) {
    const steps = [];
    const td = todayLocal();
    const pKeys = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

    // 1. Weakest prayer across last 7 days
    if (state.settings.modules && state.settings.modules.prayer !== false) {
      const counts = pKeys.map((k) => {
        let c = 0;
        for (let i = 0; i < 7; i++) {
          const dt = addDaysLocal(td, -i);
          if (state.prayerLogs[dt] && state.prayerLogs[dt][k]) c++;
        }
        return { k, c };
      }).sort((a, b) => a.c - b.c);
      const weak = counts[0];
      if (weak.c < 5) {
        steps.push(ar
          ? `🕌 ركّز اليوم على صلاة ${prayerLabels[weak.k] || weak.k} (سجّلتها ${weak.c}/7 أيام فقط الأسبوع ده).`
          : `🕌 Focus on ${prayerLabels[weak.k] || weak.k} today (logged ${weak.c}/7 days this week).`);
      } else {
        steps.push(ar
          ? '🕌 ما شاء الله! التزامك بالصلوات ممتاز — حافظ عليه وأضف أذكار ما بعد الصلاة.'
          : '🕌 Strong prayer consistency this week — keep it up and add short post-prayer adhkar!');
      }
    }

    // 2. Top pending high-priority task or study target
    const highPending = (state.tasks || []).find((t) => !t.done && t.priority === 'high');
    if (highPending) {
      steps.push(ar
        ? `🎯 ابدأ أول جلسة تركيز بإنجاز مهمتك الأهم: «${highPending.title}».`
        : `🎯 Start your first focus block on your top task: "${highPending.title}".`);
    } else {
      steps.push(ar
        ? '⏱ افتح وضع التركيز الكامل (Zen Mode) لجلسة 25 دقيقة بدون موبايل.'
        : '⏱ Try one 25-min Zen Focus session without distractions today.');
    }

    // 3. Budget insight
    if (budgetStats && budgetStats.topCategory && budgetStats.plan && budgetStats.plan.spendBudget > 0) {
      steps.push(ar
        ? `💰 أكبر صرف الشهر ده في «${budgetStats.topCategory.label}» (${Math.round(budgetStats.topCategory.pct)}%) — التزم بالحد اليومي الآمن.`
        : `💰 Top spend is "${budgetStats.topCategory.label}" (${Math.round(budgetStats.topCategory.pct)}%) — stay under your daily safe allowance.`);
    } else {
      steps.push(ar
        ? '💧 ابدأ يومك بكوب ماء وحدّد هدفك المالي الشهري لو لسه محددتوش.'
        : '💧 Start with a glass of water and set your monthly budget plan if not yet set.');
    }

    return steps;
  }

  // ---------- 30-Day Daily Score Line/Area Chart (SVG) ----------
  function render30DayChartSVG(points) {
    if (!points || !points.length) return '';
    const W = 680, H = 190, padL = 32, padR = 14, padT = 18, padB = 30;
    const cw = W - padL - padR, ch = H - padT - padB;
    const stepX = points.length > 1 ? cw / (points.length - 1) : cw;

    const coords = points.map((pt, i) => ({
      x: padL + i * stepX,
      y: padT + ch - (Math.max(0, Math.min(100, pt.score)) / 100) * ch,
      ...pt,
    }));

    const lineD = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ');
    const areaD = `${lineD} L ${coords[coords.length - 1].x.toFixed(1)} ${padT + ch} L ${coords[0].x.toFixed(1)} ${padT + ch} Z`;

    const grid = [0, 50, 100].map((v) => {
      const y = padT + ch - (v / 100) * ch;
      return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="var(--border)" stroke-dasharray="3 3" />
        <text x="${padL - 6}" y="${y + 4}" text-anchor="end" fill="var(--text-muted)" font-size="10">${v}</text>`;
    }).join('');

    const dots = coords.map((c, i) => (i % 5 === 0 || i === coords.length - 1)
      ? `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="3.5" fill="var(--primary)"><title>${c.date}: ${c.score}/100</title></circle>
         <text x="${c.x.toFixed(1)}" y="${H - 10}" text-anchor="middle" fill="var(--text-muted)" font-size="9.5">${c.date.slice(5)}</text>`
      : `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="3" fill="transparent"><title>${c.date}: ${c.score}/100</title></circle>`
    ).join('');

    return `<svg class="bar-chart-svg" viewBox="0 0 ${W} ${H}">
      <defs>
        <linearGradient id="stgAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--primary)" stop-opacity="0.32" />
          <stop offset="100%" stop-color="var(--primary)" stop-opacity="0.02" />
        </linearGradient>
      </defs>
      ${grid}
      <path d="${areaD}" fill="url(#stgAreaGrad)"></path>
      <path d="${lineD}" fill="none" stroke="var(--primary)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"></path>
      ${dots}
    </svg>`;
  }

  // ---------- Mood vs Productivity Bar Chart ----------
  function renderMoodChartHTML(journal, scoreFn, ar) {
    const groups = {};
    Object.entries(journal || {}).forEach(([dt, entry]) => {
      if (!entry || !entry.mood) return;
      const sc = scoreFn(dt).total;
      if (!groups[entry.mood]) groups[entry.mood] = { sum: 0, count: 0 };
      groups[entry.mood].sum += sc;
      groups[entry.mood].count += 1;
    });
    const rows = Object.entries(groups).map(([mood, g]) => ({ mood, avg: Math.round(g.sum / g.count), count: g.count }))
      .sort((a, b) => b.avg - a.avg);
    if (!rows.length) {
      return `<div class="empty-state" style="padding:14px">${ar ? 'اكتب تقييمك في المفكرة لتظهر علاقة مزاجك بإنتاجيتك.' : 'Log your mood in Journal to see how mood impacts your productivity.'}</div>`;
    }
    return `<div class="cat-legend">${rows.map((r) => `
      <div class="cat-bar-row">
        <div class="cat-bar-head"><span>${r.mood} (${r.count} ${ar ? 'يوم' : 'd'})</span><span>${r.avg}/100</span></div>
        <div class="progress-bar"><div class="progress-fill fill-teal" style="width:${r.avg}%"></div></div>
      </div>
    `).join('')}</div>`;
  }

  return { launchConfetti, computeProtectedStreak, buildCoachSteps, render30DayChartSVG, renderMoodChartHTML };
})();
