/* Essentials Module (20 Indispensable Upgrades) for Step to Grow (Qadam / قَدَم):
 * Offline banner, Font scaler (A-/A/A+), Income sources, Net Worth, Date-range filter,
 * Qada prayers, Quran Bookmark (Surah/Ayah/Juz), Custom Adhkar, Stopwatch, Focus log,
 * Health summary, Overdue tasks count, Copy Daily Summary, Help Guide, Multi-CSV exports,
 * Smart Merge JSON Import, Change Password / Account Delete, Edit Task/Goal/Bill helper.
 */
window.STG_ESS = (() => {
  'use strict';

  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const addDays = (iso, n) => { const [y, m, d] = iso.split('-').map(Number); const dt = new Date(y, m - 1, d); dt.setDate(dt.getDate() + n); return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`; };

  function ensureEssState(state) {
    state.ess = state.ess || {};
    const es = state.ess;
    if (!Array.isArray(es.incomes)) es.incomes = [];
    if (!es.qada) es.qada = { Fajr: 0, Dhuhr: 0, Asr: 0, Maghrib: 0, Isha: 0 };
    if (!es.quranBookmark) es.quranBookmark = { surah: 'الفاتحة', ayah: 1, juz: 1 };
    if (!Array.isArray(es.customAdhkar)) es.customAdhkar = [];
    if (typeof es.fontScale !== 'number') es.fontScale = 1;
    return es;
  }

  // ---------- 15. Font Scale ----------
  function applyFontScale(scale = 1) {
    const clamped = Math.max(0.88, Math.min(1.2, Number(scale) || 1));
    document.documentElement.style.fontSize = `${Math.round(clamped * 16)}px`;
  }

  // ---------- 16. Online / Offline Indicator ----------
  function setupOfflineBanner(ar) {
    const el = document.getElementById('offline-banner');
    if (!el) return;
    const upd = () => {
      if (navigator.onLine) el.classList.add('hidden');
      else {
        el.textContent = ar() ? '📴 أنت الآن بدون إنترنت — كل تعديلاتك محفوظة محلياً وستُزامَن فور عودة الاتصال.' : '📴 Offline — changes are saved locally and will sync automatically when back online.';
        el.classList.remove('hidden');
      }
    };
    window.addEventListener('online', upd);
    window.addEventListener('offline', upd);
    upd();
  }

  // ---------- 8 & 9. Incomes + Net Worth Calculator ----------
  function renderIncomeAndNetWorth(state, selectedMonth, moneyFn, ar) {
    const el = document.getElementById('ess-income-networth');
    if (!el) return;
    const es = ensureEssState(state);
    const monthIncomes = es.incomes.filter((i) => (i.date || '').startsWith(selectedMonth));
    const extraIncomeTotal = monthIncomes.reduce((s, i) => s + (Number(i.amount) || 0), 0);
    const totalSaved = (state.savingsGoals || []).reduce((s, g) => s + (Number(g.saved) || 0), 0);
    const owedMe = (state.debts || []).filter((d) => !d.settled && d.type === 'owed_to_me').reduce((s, d) => s + Number(d.amount || 0), 0);
    const iOwe = (state.debts || []).filter((d) => !d.settled && d.type === 'i_owe').reduce((s, d) => s + Number(d.amount || 0), 0);
    const netWorth = totalSaved + owedMe - iOwe;

    el.innerHTML = `
      <div class="leak-summary" style="margin-bottom:10px">
        <span>💎 ${ar ? 'صافي الثروة (Net Worth):' : 'Net Worth:'} <strong style="color:var(--emerald)">${moneyFn(netWorth)}</strong></span>
        <span>${ar ? 'مداخيل إضافية للشهر:' : 'Extra Income:'} <strong>${moneyFn(extraIncomeTotal)}</strong></span>
      </div>
      <form id="ess-income-form" class="inline-form" style="grid-template-columns:1.3fr 100px auto;margin-bottom:8px">
        <input type="text" id="ess-inc-src" placeholder="${ar ? 'مصدر دخل (مرتب/فريلانس/مكافأة)' : 'Income source'}" required />
        <input type="number" id="ess-inc-amt" min="1" step="any" placeholder="${ar ? 'المبلغ' : 'Amount'}" required />
        <button class="btn btn-primary btn-sm">+</button>
      </form>
      <div class="list-stack">${monthIncomes.map((i) => `<div class="bill-row"><span>💵 <strong>${esc(i.source)}</strong> (${esc(i.date)})</span><span>${moneyFn(i.amount)} <button type="button" class="row-del" data-ess-del-inc="${esc(i.id)}">🗑</button></span></div>`).join('') || ''}</div>
    `;
  }

  // ---------- 5 & 11. Qada Prayers & Quran Bookmark ----------
  function renderPrayerEss(state, prayerLabelFn, ar) {
    const el = document.getElementById('ess-prayer-extras');
    if (!el) return;
    const es = ensureEssState(state);
    const bm = es.quranBookmark || { surah: 'الفاتحة', ayah: 1, juz: 1 };
    const qKeys = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
    const qTotal = qKeys.reduce((s, k) => s + (Number(es.qada[k]) || 0), 0);

    el.innerHTML = `<div class="grid-2" style="margin-top:0">
      <div class="card">
        <div class="card-header"><h3>📌 ${ar ? 'علامة توقّف القرآن (Bookmark)' : 'Quran Bookmark'}</h3><span class="tag-emerald">${ar ? `الجزء ${bm.juz}` : `Juz ${bm.juz}`}</span></div>
        <form id="ess-bm-form" class="form-row-3">
          <label class="field"><span>${ar ? 'السورة' : 'Surah'}</span><input type="text" id="ess-bm-surah" value="${esc(bm.surah)}" /></label>
          <label class="field"><span>${ar ? 'الآية' : 'Ayah'}</span><input type="number" id="ess-bm-ayah" min="1" max="286" value="${bm.ayah}" /></label>
          <label class="field"><span>${ar ? 'الجزء' : 'Juz'}</span><input type="number" id="ess-bm-juz" min="1" max="30" value="${bm.juz}" /></label>
        </form>
        <button type="button" class="btn btn-soft btn-sm" id="btn-ess-save-bm" style="margin-top:8px">${ar ? 'حفظ العلامة' : 'Save Bookmark'}</button>
      </div>
      <div class="card">
        <div class="card-header"><h3>🕰️ ${ar ? 'سجل قضاء الصلوات الفائتة' : 'Qada Prayer Tracker'}</h3><span class="tag-emerald">${qTotal}</span></div>
        <div class="qada-grid">${qKeys.map((k) => `
          <div class="qada-item">
            <strong>${prayerLabelFn(k)}</strong>
            <div class="qada-ctrl">
              <button type="button" class="chip-btn" data-qada-adj="${k}" data-d="-1">−</button>
              <span>${es.qada[k] || 0}</span>
              <button type="button" class="chip-btn" data-qada-adj="${k}" data-d="1">+</button>
            </div>
          </div>
        `).join('')}</div>
      </div>
    </div>`;
  }

  // ---------- 10. Custom Adhkar ----------
  function renderCustomAdhkar(state, ar) {
    const el = document.getElementById('ess-custom-adhkar-wrap');
    if (!el) return;
    const es = ensureEssState(state);
    el.innerHTML = `
      <form id="ess-adhkar-form" class="inline-form" style="grid-template-columns:1fr 78px auto;margin-top:10px;margin-bottom:8px">
        <input type="text" id="ess-ad-text" placeholder="${ar ? 'أضف ذكراً مخصصاً لقائمة الأذكار...' : 'Add custom dhikr...'}" required />
        <input type="number" id="ess-ad-target" min="1" value="3" />
        <button class="btn btn-soft btn-sm">+</button>
      </form>
      <div class="list-stack">${es.customAdhkar.map((a) => `<div class="bill-row"><span>${esc(a.text)} (${a.target}×)</span><button type="button" class="row-del" data-ess-del-ad="${esc(a.id)}">🗑</button></div>`).join('')}</div>
    `;
  }

  // ---------- 12 & 13. Stopwatch + Focus Session Log ----------
  const sw = { running: false, startedAt: 0, elapsedMs: 0, timerId: null };
  function formatStopwatch(ms) {
    const s = Math.floor(ms / 1000);
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }
  function renderStudyExtras(state, ar) {
    const el = document.getElementById('ess-study-extras');
    if (!el) return;
    const recent = [...(state.studyLogs || [])].reverse().slice(0, 10);
    el.innerHTML = `<div class="grid-2" style="margin-top:0">
      <div class="card" style="text-align:center">
        <h3>⏱ ${ar ? 'مؤقت تصاعدي حر (Stopwatch)' : 'Free Stopwatch'}</h3>
        <div class="countdown-clock lg" id="ess-sw-display" style="margin:12px 0">${formatStopwatch(sw.elapsedMs)}</div>
        <div class="pomo-controls">
          <button type="button" class="btn btn-primary btn-sm" id="ess-sw-toggle">${sw.running ? (ar ? 'إيقاف' : 'Pause') : (ar ? 'ابدأ' : 'Start')}</button>
          <button type="button" class="btn btn-soft btn-sm" id="ess-sw-log">${ar ? 'حفظ كمذاكرة' : 'Save Study'}</button>
          <button type="button" class="btn btn-ghost btn-sm" id="ess-sw-reset">${ar ? 'تصفير' : 'Reset'}</button>
        </div>
      </div>
      <div class="card">
        <h3>📜 ${ar ? 'سجل آخر جلسات التركيز' : 'Recent Focus Sessions'}</h3>
        <div class="list-stack">${recent.map((l) => {
          const sub = (state.subjects || []).find((s) => s.id === l.subjectId);
          return `<div class="bill-row"><span>📘 ${esc(sub ? sub.name : '—')} • ${esc(l.date)}${typeof l.hour === 'number' ? ` (${l.hour}:00)` : ''}</span><strong>${l.minutes}m</strong></div>`;
        }).join('') || `<div class="empty-state" style="padding:8px">—</div>`}</div>
      </div>
    </div>`;
  }
  function toggleStopwatch(displayUpdater) {
    if (sw.running) {
      sw.elapsedMs += Date.now() - sw.startedAt;
      sw.running = false;
      clearInterval(sw.timerId);
    } else {
      sw.startedAt = Date.now();
      sw.running = true;
      sw.timerId = setInterval(() => {
        const tot = sw.elapsedMs + (Date.now() - sw.startedAt);
        const d = document.getElementById('ess-sw-display');
        if (d) d.textContent = formatStopwatch(tot);
      }, 500);
    }
    if (displayUpdater) displayUpdater();
  }
  function getStopwatchMinutes() {
    const tot = sw.elapsedMs + (sw.running ? Date.now() - sw.startedAt : 0);
    return Math.floor(tot / 60000);
  }
  function resetStopwatch() {
    clearInterval(sw.timerId);
    sw.running = false; sw.elapsedMs = 0; sw.startedAt = 0;
  }

  // ---------- 18. Weekly Health Summary ----------
  function renderHealthSummary(state, ar) {
    const el = document.getElementById('ess-health-summary');
    if (!el) return;
    const td = todayISO();
    let water = 0, move = 0, steps = 0, goodSleep = 0;
    for (let i = 0; i < 7; i++) {
      const dt = addDays(td, -i);
      water += (state.waterLogs && state.waterLogs[dt]) || 0;
      const mv = state.moveLogs && state.moveLogs[dt];
      if (mv) { move += Number(mv.minutes) || 0; steps += Number(mv.steps) || 0; }
      const sl = state.sleepLogs && state.sleepLogs[dt];
      if (sl && sl.inBed && sl.phoneAway) goodSleep++;
    }
    el.innerHTML = `<div class="extras-grid">
      <div class="mini-stat"><span class="mini-stat-label">${ar ? 'متوسط المية/يوم' : 'Avg Water/day'}</span><strong>${(water / 7).toFixed(1)}</strong></div>
      <div class="mini-stat"><span class="mini-stat-label">${ar ? 'حركة الأسبوع' : 'Weekly Move'}</span><strong>${move}m</strong></div>
      <div class="mini-stat"><span class="mini-stat-label">${ar ? 'خطوات الأسبوع' : 'Weekly Steps'}</span><strong>${steps.toLocaleString('en-US')}</strong></div>
      <div class="mini-stat"><span class="mini-stat-label">${ar ? 'ليالي نوم ممتازة' : 'Good Sleep Nights'}</span><strong>${goodSleep}/7</strong></div>
    </div>`;
  }

  // ---------- 6. Multi-CSV Exports (Tasks & Prayers) ----------
  function downloadCSV(filename, header, rows) {
    const lines = [header.join(','), ...rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))];
    const b = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const u = URL.createObjectURL(b), a = document.createElement('a');
    a.href = u; a.download = filename; a.click(); URL.revokeObjectURL(u);
  }
  function exportTasksCSV(state) {
    downloadCSV(`step-to-grow-tasks-${todayISO()}.csv`, ['Title', 'Priority', 'Due', 'Tag', 'Done', 'Repeat'],
      (state.tasks || []).map((t) => [t.title, t.priority, t.due || '', t.tag || '', t.done ? 'Yes' : 'No', t.repeat || 'none']));
  }
  function exportPrayersCSV(state) {
    const rows = Object.entries(state.prayerLogs || {}).sort((a, b) => b[0].localeCompare(a[0]))
      .map(([dt, p]) => [dt, p.Fajr ? 1 : 0, p.Dhuhr ? 1 : 0, p.Asr ? 1 : 0, p.Maghrib ? 1 : 0, p.Isha ? 1 : 0]);
    downloadCSV(`step-to-grow-prayers-${todayISO()}.csv`, ['Date', 'Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'], rows);
  }

  // ---------- 20. Copy Daily Summary Text for WhatsApp ----------
  function buildDailySummaryText(state, scoreObj, moneyFn, ar) {
    const td = todayISO();
    const name = state.settings.userName || 'Step to Grow';
    return ar
      ? `✨ ملخص يومي — ${name} (${td})\n⭐ التقييم: ${scoreObj.total}/100\n🕌 الصلوات: ${scoreObj.prayersDone}/5\n✓ المهام: ${scoreObj.tasksDone}/${scoreObj.tasksTotal}\n✦ العادات: ${scoreObj.habitsDone}/${scoreObj.habitsTotal}\n💧 المية: ${scoreObj.waterDone}/${scoreObj.waterTarget} كوبايات\n⏱ المذاكرة: ${scoreObj.studyMin} دقيقة\n💰 مصروف اليوم: ${moneyFn(scoreObj.dayExp)}\n\n#StepToGrow`
      : `✨ Daily Summary — ${name} (${td})\n⭐ Score: ${scoreObj.total}/100\n🕌 Prayers: ${scoreObj.prayersDone}/5\n✓ Tasks: ${scoreObj.tasksDone}/${scoreObj.tasksTotal}\n✦ Habits: ${scoreObj.habitsDone}/${scoreObj.habitsTotal}\n💧 Water: ${scoreObj.waterDone}/${scoreObj.waterTarget} cups\n⏱ Study: ${scoreObj.studyMin} min\n💰 Spent: ${moneyFn(scoreObj.dayExp)}\n\n#StepToGrow`;
  }

  // ---------- 19. Smart Merge JSON Import ----------
  function smartMergeState(localState, imported) {
    if (!imported || typeof imported !== 'object') return localState;
    const mergeById = (a = [], b = []) => {
      const map = new Map();
      a.forEach((x) => x && x.id && map.set(x.id, x));
      b.forEach((x) => x && x.id && map.set(x.id, x));
      return [...map.values()];
    };
    return {
      ...localState,
      ...imported,
      tasks: mergeById(localState.tasks, imported.tasks),
      timeBlocks: mergeById(localState.timeBlocks, imported.timeBlocks),
      habits: mergeById(localState.habits, imported.habits),
      expenses: mergeById(localState.expenses, imported.expenses),
      savingsGoals: mergeById(localState.savingsGoals, imported.savingsGoals),
      recurringBills: mergeById(localState.recurringBills, imported.recurringBills),
      debts: mergeById(localState.debts, imported.debts),
      prayerLogs: { ...(localState.prayerLogs || {}), ...(imported.prayerLogs || {}) },
      waterLogs: { ...(localState.waterLogs || {}), ...(imported.waterLogs || {}) },
      journal: { ...(localState.journal || {}), ...(imported.journal || {}) },
      energyLogs: { ...(localState.energyLogs || {}), ...(imported.energyLogs || {}) },
      dailyFocus: { ...(localState.dailyFocus || {}), ...(imported.dailyFocus || {}) },
      ess: { ...(localState.ess || {}), ...(imported.ess || {}) },
      sky: { ...(localState.sky || {}), ...(imported.sky || {}) },
      academy: {
        ...(localState.academy || {}),
        ...(imported.academy || {}),
        completedSteps: { ...((localState.academy && localState.academy.completedSteps) || {}), ...((imported.academy && imported.academy.completedSteps) || {}) },
      },
      turbo: { ...(localState.turbo || {}), ...(imported.turbo || {}) },
      profile: { ...(localState.profile || {}), ...(imported.profile || {}) },
      p610: { ...(localState.p610 || {}), ...(imported.p610 || {}) },
      p1115: { ...(localState.p1115 || {}), ...(imported.p1115 || {}) },
      p1620: { ...(localState.p1620 || {}), ...(imported.p1620 || {}) },
    };
  }

  // ---------- 7. Expense Date-Range Summary ----------
  function calcRangeTotal(expenses, from, to) {
    return (expenses || []).filter((e) => (!from || e.date >= from) && (!to || e.date <= to))
      .reduce((s, e) => s + (Number(e.amount) || 0), 0);
  }

  return {
    ensureEssState, applyFontScale, setupOfflineBanner,
    renderIncomeAndNetWorth, renderPrayerEss, renderCustomAdhkar,
    renderStudyExtras, toggleStopwatch, getStopwatchMinutes, resetStopwatch,
    renderHealthSummary, exportTasksCSV, exportPrayersCSV,
    buildDailySummaryText, smartMergeState, calcRangeTotal, uid, todayISO,
  };
})();
