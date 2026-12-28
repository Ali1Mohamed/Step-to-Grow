/* Turbo Power-Up Pack (v20) for Step to Grow (Qadam / قَدَم):
 * 1. Top-3 Must-Win Tasks (MIT) card with live 0/3→3/3 progress & +25 Gold bonus
 * 2. 7-Day Daily Score Sparkline SVG + trend delta vs previous week
 * 3. Floating Liquid-Glass Quick-Capture FAB (1-tap actions from any screen)
 * 4. 4 Signature Liquid Glass Presets (classic / frost / aurora / obsidian)
 * 5. Standalone Monthly Executive HTML Report exporter (print/PDF-ready)
 * 6. Gentle 20-20-20 Eye Break reminder during active focus sessions
 */
window.STG_TURBO = (() => {
  'use strict';

  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const addDays = (iso, n) => { const [y, m, d] = iso.split('-').map(Number); const dt = new Date(y, m - 1, d); dt.setDate(dt.getDate() + n); return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`; };

  const GLASS_PRESETS = {
    classic: { labelAr: 'كلاسيك', labelEn: 'Classic', blur: 20, cls: 'glass-classic' },
    frost: { labelAr: 'ثلجي ناعم', labelEn: 'Frost', blur: 30, cls: 'glass-frost' },
    aurora: { labelAr: 'أورورا ملوّن', labelEn: 'Aurora', blur: 22, cls: 'glass-aurora' },
    obsidian: { labelAr: 'أوبسيديان داكن', labelEn: 'Obsidian', blur: 18, cls: 'glass-obsidian' },
  };

  let eyeTimer = null;

  function ensureTurboState(state) {
    state.turbo = state.turbo || {};
    const tb = state.turbo;
    if (!tb.mitByDate) tb.mitByDate = {}; // { 'YYYY-MM-DD': [taskId1, taskId2, taskId3] }
    if (!tb.mitBonusPaid) tb.mitBonusPaid = {}; // { 'YYYY-MM-DD': true }
    if (!tb.glassPreset) tb.glassPreset = 'classic';
    if (typeof tb.eyeBreak !== 'boolean') tb.eyeBreak = true;
    return tb;
  }

  function applyGlassPreset(state) {
    const tb = ensureTurboState(state);
    const p = GLASS_PRESETS[tb.glassPreset] || GLASS_PRESETS.classic;
    Object.values(GLASS_PRESETS).forEach((x) => document.body.classList.remove(x.cls));
    document.body.classList.add(p.cls);
  }

  // ---------- 1. Top-3 Must-Win Tasks (MIT) + 2. 7-Day Sparkline ----------
  function renderOverviewPowerUps(ctx) {
    const el = document.getElementById('ov-turbo-card');
    if (!el) return;
    const { state, scoreFn, ar } = ctx;
    const tb = ensureTurboState(state);
    const td = todayISO();

    // MIT ids filtered to existing tasks
    const validIds = (tb.mitByDate[td] || []).filter((id) => (state.tasks || []).some((t) => t.id === id)).slice(0, 3);
    tb.mitByDate[td] = validIds;
    const mitTasks = validIds.map((id) => state.tasks.find((t) => t.id === id));
    const mitDone = mitTasks.filter((t) => t.done).length;
    const candidates = (state.tasks || []).filter((t) => !t.done && !validIds.includes(t.id)).slice(0, 8);

    // 7-day Sparkline vs previous 7 days
    const cur7 = [], prev7 = [];
    for (let i = 6; i >= 0; i--) {
      const s = scoreFn(addDays(td, -i));
      cur7.push({ dt: addDays(td, -i), val: Number(s && s.total) || 0 });
    }
    for (let i = 13; i >= 7; i--) {
      const s = scoreFn(addDays(td, -i));
      prev7.push(Number(s && s.total) || 0);
    }
    const avgCur = Math.round(cur7.reduce((a, b) => a + b.val, 0) / 7);
    const avgPrev = Math.round(prev7.reduce((a, b) => a + b, 0) / 7);
    const delta = avgCur - avgPrev;
    const W = 260, H = 64, pad = 8;
    const pts = cur7.map((c, i) => {
      const x = pad + (i / 6) * (W - pad * 2);
      const y = (H - 12) - (Math.min(100, c.val) / 100) * (H - 22);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
    const lastPt = pts.split(' ').pop().split(',');

    el.innerHTML = `<div class="grid-2" style="margin-bottom:14px">
      <div class="card mit-card">
        <div class="card-header">
          <div>
            <h3>⭐ ${ar ? 'أهم 3 مهام اليوم (Must-Win MIT)' : 'Top 3 Must-Win Tasks (MIT)'}</h3>
            <small class="subtitle">${ar ? 'أنهِ الـ 3 مهام واربح +25 🪙 بونص يومي!' : 'Finish all 3 to earn +25 🪙 daily bonus!'}</small>
          </div>
          <span class="tag-emerald" dir="ltr">${mitDone} / 3</span>
        </div>
        <div class="list-stack" style="margin-bottom:8px">${mitTasks.map((tk) => `
          <div class="task-row ${tk.done ? 'done' : ''}">
            <button type="button" class="task-check ${tk.done ? 'checked' : ''}" data-toggle-task="${esc(tk.id)}">${tk.done ? '✓' : ''}</button>
            <div class="task-body"><div class="task-title">${esc(tk.title)}</div></div>
            <button type="button" class="row-del" data-tb-unpin="${esc(tk.id)}" title="${ar ? 'إزالة من الـ Top 3' : 'Unpin'}">✕</button>
          </div>`).join('') || `<div class="empty-state" style="padding:10px">${ar ? 'اختَر أهم 3 مهام لليوم من القائمة بالأسفل 👇' : 'Pin your top 3 tasks below 👇'}</div>`}
        </div>
        ${validIds.length < 3 && candidates.length ? `
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <select id="tb-mit-pick" style="flex:1;min-width:140px;padding:6px 8px">
              <option value="">${ar ? '+ اختَر مهمة لتثبيتها في Top 3...' : '+ Pin a task to Top 3...'}</option>
              ${candidates.map((t) => `<option value="${esc(t.id)}">${esc(t.title)}</option>`).join('')}
            </select>
            <button type="button" class="btn btn-primary btn-sm" id="tb-mit-pin-btn">⭐</button>
          </div>` : ''}
      </div>

      <div class="card spark-card">
        <div class="card-header">
          <div>
            <h3>📈 ${ar ? 'مؤشر أدائك (آخر 7 أيام)' : '7-Day Performance Sparkline'}</h3>
            <small class="subtitle">${ar ? 'المتوسط:' : 'Avg:'} <strong>${avgCur}/100</strong></small>
          </div>
          <span class="tag-emerald" style="${delta < 0 ? 'background:var(--rose-soft);color:var(--rose)' : ''}">
            ${delta >= 0 ? `↑ +${delta}` : `↓ ${delta}`}
          </span>
        </div>
        <svg class="spark-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
          <defs><linearGradient id="tbSpGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--primary)" stop-opacity="0.32"/><stop offset="100%" stop-color="var(--primary)" stop-opacity="0"/></linearGradient></defs>
          <polygon points="${pad},${H - 12} ${pts} ${W - pad},${H - 12}" fill="url(#tbSpGrad)"/>
          <polyline points="${pts}" fill="none" stroke="var(--primary)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="${lastPt[0]}" cy="${lastPt[1]}" r="4" fill="var(--emerald)" stroke="#fff" stroke-width="1.6"/>
        </svg>
        <div class="spark-days">${cur7.map((c) => `<span>${c.dt.slice(8)}</span>`).join('')}</div>
      </div>
    </div>`;
  }

  function checkMitBonus(state, toastFn, awardGoldFn, ar) {
    const tb = ensureTurboState(state);
    const td = todayISO();
    const ids = (tb.mitByDate[td] || []).filter((id) => (state.tasks || []).some((t) => t.id === id));
    if (ids.length === 3 && !tb.mitBonusPaid[td]) {
      const allDone = ids.every((id) => {
        const t = state.tasks.find((x) => x.id === id);
        return t && t.done;
      });
      if (allDone) {
        tb.mitBonusPaid[td] = true;
        if (awardGoldFn) awardGoldFn(25);
        if (toastFn) toastFn(ar ? '🏆 عاش! أنهيت أهم 3 مهام اليوم (+25 🪙 بونص!)' : '🏆 All 3 Must-Win tasks done! (+25 🪙)');
      }
    }
  }

  // ---------- 5. Standalone Monthly Executive HTML Report ----------
  function exportMonthlyHTMLReport(state, moneyFn, monthKey, ar) {
    const expRows = (state.expenses || []).filter((e) => (e.date || '').startsWith(monthKey));
    const totalExp = expRows.reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const inc = Number(state.monthlyPlan && state.monthlyPlan.income) || 0;
    const savedGoals = (state.savingsGoals || []).reduce((s, g) => s + (Number(g.saved) || 0), 0);
    const owedMe = (state.debts || []).filter((d) => !d.settled && d.type === 'owed_to_me').reduce((s, d) => s + Number(d.amount || 0), 0);
    const iOwe = (state.debts || []).filter((d) => !d.settled && d.type === 'i_owe').reduce((s, d) => s + Number(d.amount || 0), 0);
    const netWorth = savedGoals + owedMe - iOwe;

    const tasksDone = (state.tasks || []).filter((t) => t.done).length;
    const tasksAll = (state.tasks || []).length;
    const studyMin = (state.studyLogs || []).filter((l) => (l.date || '').startsWith(monthKey)).reduce((s, l) => s + (Number(l.minutes) || 0), 0);
    const prayerDays = Object.entries(state.prayerLogs || {}).filter(([d]) => d.startsWith(monthKey));
    const prayersTotal = prayerDays.reduce((s, [, p]) => s + ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].filter((k) => p && p[k]).length, 0);
    const name = (state.settings && state.settings.userName) || 'Step to Grow';
    const gold = (state.sky && state.sky.gold) || 0;
    const rmDone = state.academy && state.academy.completedSteps ? Object.keys(state.academy.completedSteps).length : 0;

    const docHtml = `<!DOCTYPE html>
<html lang="${ar ? 'ar' : 'en'}" dir="${ar ? 'rtl' : 'ltr'}">
<head>
<meta charset="UTF-8"><title>Step to Grow Report — ${esc(monthKey)}</title>
<style>
  body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;background:#f8fafc;color:#0f172a;margin:0;padding:32px}
  .sheet{max-width:800px;margin:0 auto;background:#fff;border-radius:18px;padding:32px;box-shadow:0 12px 36px rgba(15,23,42,.08)}
  h1{margin:0 0 4px;color:#4f46e5}.sub{color:#64748b;margin:0 0 24px}
  .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:24px}
  .kpi{padding:16px;border-radius:12px;background:#f1f5f9}.kpi small{color:#64748b;display:block}.kpi strong{font-size:1.35rem}
  table{width:100%;border-collapse:collapse;margin-top:10px}th,td{padding:8px 10px;border-bottom:1px solid #e2e8f0;text-align:start;font-size:.9rem}
  @media print{body{background:#fff;padding:0}.sheet{box-shadow:none}}
</style></head><body>
<div class="sheet">
  <h1>Step to Grow — ${esc(monthKey)}</h1>
  <p class="sub">${ar ? 'التقرير الشهري التنفيذي لحساب' : 'Executive Monthly Report for'} <strong>${esc(name)}</strong></p>
  <div class="grid">
    <div class="kpi"><small>${ar ? 'الصلوات المسجلة' : 'Prayers Logged'}</small><strong>${prayersTotal}</strong></div>
    <div class="kpi"><small>${ar ? 'المهام المنجزة' : 'Tasks Completed'}</small><strong>${tasksDone} / ${tasksAll}</strong></div>
    <div class="kpi"><small>${ar ? 'دقائق المذاكرة' : 'Focus Minutes'}</small><strong>${studyMin}m</strong></div>
    <div class="kpi"><small>${ar ? 'مصاريف الشهر' : 'Monthly Expenses'}</small><strong>${esc(moneyFn(totalExp))}</strong></div>
    <div class="kpi"><small>${ar ? 'صافي الثروة' : 'Net Worth'}</small><strong>${esc(moneyFn(netWorth))}</strong></div>
    <div class="kpi"><small>${ar ? 'الذهب / خطوات Roadmap' : 'Gold / Roadmap'}</small><strong>🪙 ${gold} • ${rmDone}</strong></div>
  </div>
  ${inc > 0 ? `<p>${ar ? 'الدخل الشهري المسجّل:' : 'Monthly Income:'} <strong>${esc(moneyFn(inc))}</strong></p>` : ''}
  <h3>${ar ? 'آخر المصاريف' : 'Recent Expenses'}</h3>
  <table><thead><tr><th>${ar ? 'التاريخ' : 'Date'}</th><th>${ar ? 'الوصف' : 'Note'}</th><th>${ar ? 'المبلغ' : 'Amount'}</th></tr></thead>
  <tbody>${expRows.slice(0, 25).map((e) => `<tr><td>${esc(e.date)}</td><td>${esc(e.note || e.category)}</td><td>${esc(moneyFn(e.amount))}</td></tr>`).join('') || '<tr><td colspan="3">—</td></tr>'}</tbody></table>
</div></body></html>`;

    const blob = new Blob([docHtml], { type: 'text/html;charset=utf-8' });
    const u = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = u;
    a.download = `step-to-grow-report-${monthKey}.html`;
    a.click();
    URL.revokeObjectURL(u);
  }

  // ---------- 6. Gentle 20-20-20 Eye Break Reminder ----------
  function startEyeBreakWatcher(getStateFn, isPomoRunningFn, toastFn, arFn) {
    if (eyeTimer) clearInterval(eyeTimer);
    eyeTimer = setInterval(() => {
      const st = getStateFn();
      const tb = ensureTurboState(st);
      if (tb.eyeBreak && isPomoRunningFn()) {
        toastFn(arFn() ? '👀 استراحة 20-20-20: انظر بعيداً 20 ثانية وأرح عينيك وكتفيك!' : '👀 20-20-20 break: look 20ft away for 20s!');
      }
    }, 20 * 60 * 1000);
  }

  // ---------- 3. Floating Quick-Capture FAB & Events ----------
  function bindEvents(ctx) {
    const { getState, save, renderAll, toast, ar, onAddWater, onOpenQuickExp, onOpenEmoji, onOpenZen, onGoTasks, onStartPomo, getMoney, getMonthKey } = ctx;

    // Render Glass Presets inside Settings
    const gpWrap = document.getElementById('tb-glass-presets');
    if (gpWrap) {
      const tb = ensureTurboState(getState());
      gpWrap.innerHTML = Object.entries(GLASS_PRESETS).map(([k, p]) =>
        `<button type="button" class="pill ${tb.glassPreset === k ? 'active' : ''}" data-tb-gpreset="${k}">${ar() ? p.labelAr : p.labelEn}</button>`
      ).join('');
    }

    // FAB Toggle
    const fabBtn = document.getElementById('stg-fab-btn');
    const fabMenu = document.getElementById('stg-fab-menu');
    fabBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      fabMenu?.classList.toggle('hidden');
      fabBtn.classList.toggle('open');
    });

    document.addEventListener('click', (e) => {
      if (fabMenu && !fabMenu.classList.contains('hidden') && !e.target.closest('#stg-fab-wrap')) {
        fabMenu.classList.add('hidden');
        fabBtn?.classList.remove('open');
      }
      const fabAct = e.target.closest('[data-fab-act]');
      if (fabAct) {
        fabMenu?.classList.add('hidden');
        fabBtn?.classList.remove('open');
        const act = fabAct.dataset.fabAct;
        if (act === 'task') onGoTasks();
        else if (act === 'expense') onOpenQuickExp();
        else if (act === 'water') onAddWater();
        else if (act === 'pomo') onStartPomo();
        else if (act === 'emoji') onOpenEmoji();
        else if (act === 'zen') onOpenZen();
        return;
      }

      const st = getState(), tb = ensureTurboState(st);
      // Pin / Unpin MIT
      if (e.target.closest('#tb-mit-pin-btn')) {
        const val = document.getElementById('tb-mit-pick')?.value;
        if (!val) return;
        const td = todayISO();
        tb.mitByDate[td] = tb.mitByDate[td] || [];
        if (tb.mitByDate[td].length < 3 && !tb.mitByDate[td].includes(val)) {
          tb.mitByDate[td].push(val); save(); renderAll();
          toast(ar() ? '⭐ ثُبّتت في أهم 3 مهام اليوم!' : '⭐ Pinned to Top 3!');
        }
        return;
      }
      const unpin = e.target.closest('[data-tb-unpin]');
      if (unpin) {
        const td = todayISO();
        tb.mitByDate[td] = (tb.mitByDate[td] || []).filter((x) => x !== unpin.dataset.tbUnpin);
        save(); renderAll(); return;
      }
      // Glass Preset buttons
      const gp = e.target.closest('[data-tb-gpreset]');
      if (gp) {
        const k = gp.dataset.tbGpreset;
        const preset = GLASS_PRESETS[k];
        if (preset) {
          tb.glassPreset = k;
          st.settings.liquidGlass = true;
          st.settings.glassBlur = preset.blur;
          document.body.classList.add('liquid-glass');
          document.documentElement.style.setProperty('--lg-blur', `${preset.blur}px`);
          applyGlassPreset(st);
          document.querySelectorAll('#tb-glass-presets [data-tb-gpreset]').forEach((b) => b.classList.toggle('active', b.dataset.tbGpreset === k));
          const bl = document.getElementById('set-glass-blur'); if (bl) bl.value = String(preset.blur);
          save(); toast(`🧊 ${ar() ? preset.labelAr : preset.labelEn}`);
        }
      }
    });

    document.getElementById('btn-export-report-html')?.addEventListener('click', () => {
      exportMonthlyHTMLReport(getState(), getMoney(), getMonthKey(), ar());
      toast(ar() ? '📄 تم تنزيل التقرير الشهري (HTML)' : '📄 Monthly report downloaded');
    });

    document.getElementById('set-eye-break')?.addEventListener('change', (e) => {
      const st = getState();
      ensureTurboState(st).eyeBreak = e.target.checked;
      save();
    });
  }

  return {
    GLASS_PRESETS, ensureTurboState, applyGlassPreset,
    renderOverviewPowerUps, checkMitBonus, exportMonthlyHTMLReport,
    startEyeBreakWatcher, bindEvents,
  };
})();
