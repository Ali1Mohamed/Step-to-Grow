/* Core Control Center & Design System Helpers for Step to Grow (Qadam / قَدَم)
 * Phase 1: Accent Color Picker (live CSS var overrides) + Calm UI tokens
 * Phase 2: Overview Control Strip (Energy 1–5, Daily Focus Intention, Learning Hours 7d, Wellness Score %, Quick Actions)
 *          + Hijri + Gregorian Date helper + Daily Summary Modal (End-of-Day Report)
 */
window.STG_V2 = (() => {
  'use strict';

  const ACCENTS = [
    { id: 'teal', color: '#35C9A5', hover: '#52D9B8', soft: 'rgba(53, 201, 165, 0.16)', ar: 'أخضر نعناعي', en: 'Mint Teal' },
    { id: 'violet', color: '#A78BFA', hover: '#C4B5FD', soft: 'rgba(167, 139, 250, 0.16)', ar: 'بنفسجي هادئ', en: 'Soft Violet' },
    { id: 'sky', color: '#38BDF8', hover: '#7DD3FC', soft: 'rgba(56, 189, 248, 0.16)', ar: 'أزرق سماوي', en: 'Sky Blue' },
    { id: 'gold', color: '#F5C451', hover: '#FBD47A', soft: 'rgba(245, 196, 81, 0.16)', ar: 'ذهبي دافئ', en: 'Warm Gold' },
    { id: 'rose', color: '#FB7185', hover: '#FDA4AF', soft: 'rgba(251, 113, 133, 0.16)', ar: 'وردي هادئ', en: 'Soft Rose' },
    { id: 'indigo', color: '#6366F1', hover: '#818CF8', soft: 'rgba(99, 102, 241, 0.16)', ar: 'نيلي كلاسيكي', en: 'Classic Indigo' },
  ];

  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const todayISO = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  const addDaysISO = (iso, n) => {
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + n);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  };

  function ensureState(state) {
    state.settings = state.settings || {};
    if (!state.settings.accentId) state.settings.accentId = 'default';
    if (!state.energyLogs || typeof state.energyLogs !== 'object') state.energyLogs = {};
    if (!state.dailyFocus || typeof state.dailyFocus !== 'object') state.dailyFocus = {};
  }

  // ---------- Phase 1: Accent Color Picker ----------
  function applyAccent(state) {
    ensureState(state);
    const root = document.documentElement;
    const acc = ACCENTS.find((a) => a.id === state.settings.accentId);
    if (!acc) {
      root.style.removeProperty('--primary');
      root.style.removeProperty('--primary-hover');
      root.style.removeProperty('--primary-soft');
    } else {
      root.style.setProperty('--primary', acc.color);
      root.style.setProperty('--primary-hover', acc.hover);
      root.style.setProperty('--primary-soft', acc.soft);
    }
    renderAccentPicker(state);
  }

  function renderAccentPicker(state) {
    const wrap = document.getElementById('v2-accent-picker');
    if (!wrap) return;
    ensureState(state);
    const cur = state.settings.accentId || 'default';
    wrap.innerHTML = `<button type="button" class="accent-dot ${cur === 'default' ? 'active' : ''}" data-v2-accent="default" title="Default" style="background:linear-gradient(135deg,#35C9A5 50%,#A78BFA 50%)"></button>` +
      ACCENTS.map((a) => `<button type="button" class="accent-dot ${cur === a.id ? 'active' : ''}" data-v2-accent="${a.id}" title="${esc(a.en)}" style="background:${a.color}"></button>`).join('');
  }

  // ---------- Phase 2: Hijri Date Formatter ----------
  function getHijriString(ar) {
    try {
      const fmt = new Intl.DateTimeFormat(ar ? 'ar-EG-u-ca-islamic' : 'en-US-u-ca-islamic', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
      return fmt.format(new Date());
    } catch {
      return '';
    }
  }

  // ---------- Phase 2: Compute Learning Hours (7d) & Wellness Score ----------
  function calcStats(state) {
    const td = todayISO();
    const l7 = new Set(Array.from({ length: 7 }, (_, i) => addDaysISO(td, -i)));
    const studyMin7d = (state.studyLogs || []).filter((l) => l7.has(l.date)).reduce((s, l) => s + (Number(l.minutes) || 0), 0);
    const learnHrs7d = (studyMin7d / 60).toFixed(1);

    const wt = Math.max(1, Number(state.settings?.waterTarget) || 8);
    const wc = (state.waterLogs && state.waterLogs[td]) || 0;
    const waterPct = Math.min(1, wc / wt);
    const mv = (state.moveLogs && state.moveLogs[td] && Number(state.moveLogs[td].minutes)) || 0;
    const movePct = Math.min(1, mv / 30);
    const sl = (state.sleepLogs && state.sleepLogs[td]) || {};
    const sleepPct = (sl.inBed ? 0.5 : 0) + (sl.phoneAway ? 0.5 : 0);
    const wellnessPct = Math.round(((waterPct * 0.4) + (movePct * 0.35) + (sleepPct * 0.25)) * 100);

    return { learnHrs7d, studyMin7d, wellnessPct, waterPct: Math.round(waterPct * 100) };
  }

  // ---------- Phase 2: Overview Control Strip ----------
  function renderOverviewStrip(ctx) {
    const el = document.getElementById('ov-v2-strip');
    if (!el) return;
    const { state, ar } = ctx;
    ensureState(state);
    const td = todayISO();
    const energy = Number(state.energyLogs[td]) || 0;
    const focus = String(state.dailyFocus[td] || '');
    const st = calcStats(state);
    const energyLabels = ['', '😴', '😕', '😐', '🙂', '⚡'];

    el.innerHTML = `
      <div class="v2-ctrl-card">
        <div class="v2-ctrl-grid">
          <div class="v2-ctrl-cell v2-focus-cell">
            <label for="v2-daily-focus-in" class="v2-lbl">🎯 ${ar ? 'تركيزك الرئيسي اليوم (Daily Focus)' : 'Main Focus Today'}</label>
            <input type="text" id="v2-daily-focus-in" class="v2-focus-input" value="${esc(focus)}" placeholder="${ar ? 'اكتب أهم شيء واحد تريد إنهاءه اليوم...' : 'One key outcome for today...'}" />
          </div>
          <div class="v2-ctrl-cell">
            <span class="v2-lbl">⚡ ${ar ? 'مستوى الطاقة اليوم' : 'Energy Level'}</span>
            <div class="v2-energy-row">${[1, 2, 3, 4, 5].map((n) => `
              <button type="button" class="v2-en-btn ${energy === n ? 'active' : ''}" data-v2-energy="${n}" title="${n}/5">${energyLabels[n]}</button>`).join('')}
            </div>
          </div>
          <div class="v2-stat-mini">
            <span class="v2-lbl">📚 ${ar ? 'التعلّم (7 أيام)' : 'Learning (7d)'}</span>
            <strong dir="ltr">${st.learnHrs7d} h</strong>
          </div>
          <div class="v2-stat-mini">
            <span class="v2-lbl">❤️ ${ar ? 'مؤشر الصحة' : 'Wellness Score'}</span>
            <strong dir="ltr" style="color:${st.wellnessPct >= 70 ? 'var(--emerald)' : st.wellnessPct >= 40 ? 'var(--amber)' : 'var(--text)'}">${st.wellnessPct}%</strong>
          </div>
        </div>
        <div class="v2-quick-actions">
          <button type="button" class="btn btn-soft btn-sm" data-goto="tasks">+ ${ar ? 'مهمة' : 'Task'}</button>
          <button type="button" class="btn btn-soft btn-sm" data-goto="schedule">📅 ${ar ? 'الجدول' : 'Schedule'}</button>
          <button type="button" class="btn btn-soft btn-sm" data-goto="pomodoro">▶ ${ar ? 'تركيز' : 'Focus'}</button>
          <button type="button" class="btn btn-primary btn-sm" id="v2-open-daily-summary">📋 ${ar ? 'ملخص اليوم' : 'Daily Summary'}</button>
        </div>
      </div>`;
  }

  // ---------- Phase 2: End-of-Day Daily Summary Modal ----------
  function buildSummaryHTML(state, ar) {
    const td = todayISO();
    const doneTasks = (state.tasks || []).filter((t) => t.done);
    const pendingTasks = (state.tasks || []).filter((t) => !t.done && (!t.due || t.due <= td));
    const pomoMins = (state.pomoStats?.byDate?.[td]?.minutes) || 0;
    const studyMins = (state.studyLogs || []).filter((l) => l.date === td).reduce((s, l) => s + (Number(l.minutes) || 0), 0);
    const doneHabits = (state.habits || []).filter((h) => h.logs && h.logs[td]);
    const pl = (state.prayerLogs && state.prayerLogs[td]) || {};
    const pCount = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].filter((k) => pl[k]).length;
    const energy = Number(state.energyLogs && state.energyLogs[td]) || 0;
    const focus = (state.dailyFocus && state.dailyFocus[td]) || '';

    return {
      html: `
        ${focus ? `<div class="v2-sum-focus">🎯 <strong>${ar ? 'هدف اليوم:' : 'Daily Focus:'}</strong> ${esc(focus)}</div>` : ''}
        <div class="p610-mini-stats" style="margin:10px 0">
          <div><small>${ar ? 'مهام مكتملة' : 'Tasks Done'}</small><strong style="color:var(--emerald)">${doneTasks.length}</strong></div>
          <div><small>${ar ? 'ساعات تركيز' : 'Focus Hrs'}</small><strong dir="ltr">${(pomoMins / 60).toFixed(1)} h</strong></div>
          <div><small>${ar ? 'ساعات مذاكرة' : 'Study Hrs'}</small><strong dir="ltr">${(studyMins / 60).toFixed(1)} h</strong></div>
          <div><small>${ar ? 'صلوات / عادات' : 'Prayers / Habits'}</small><strong dir="ltr">${pCount}/5 • ${doneHabits.length}</strong></div>
        </div>
        ${energy ? `<p class="subtitle" style="margin-bottom:8px">⚡ ${ar ? 'مستوى طاقتك اليوم:' : 'Energy today:'} <strong>${energy}/5</strong></p>` : ''}
        <div class="v2-sum-sec">
          <h4>✅ ${ar ? `ماذا أنجزت اليوم؟ (${doneTasks.length})` : `Completed Today (${doneTasks.length})`}</h4>
          ${doneTasks.length ? `<ul>${doneTasks.slice(0, 8).map((t) => `<li>${esc(t.title)}</li>`).join('')}</ul>` : `<small class="subtitle">${ar ? 'لم تُعلَّم مهام كمكتملة بعد' : 'No completed tasks yet'}</small>`}
        </div>
        <div class="v2-sum-sec">
          <h4>🌱 ${ar ? `العادات التي التزمت بها (${doneHabits.length})` : `Habits Done (${doneHabits.length})`}</h4>
          ${doneHabits.length ? `<div class="chip-grid">${doneHabits.map((h) => `<span class="habit-chip done">${esc(h.emoji || '✓')} ${esc(h.name)}</span>`).join('')}</div>` : `<small class="subtitle">—</small>`}
        </div>
        <div class="v2-sum-sec">
          <h4>⏳ ${ar ? `مهام لم تُنفَّذ بعد (${pendingTasks.length})` : `Still Pending (${pendingTasks.length})`}</h4>
          ${pendingTasks.length ? `<ul>${pendingTasks.slice(0, 8).map((t) => `<li>${esc(t.title)}</li>`).join('')}</ul>` : `<small class="tag-emerald">${ar ? 'رائع! أنهيت مهام اليوم كلها 🎉' : 'All caught up! 🎉'}</small>`}
        </div>`,
      text: ar
        ? `📋 ملخص يومي — Step to Grow (${td})\n${focus ? `🎯 التركيز: ${focus}\n` : ''}✅ مهام منجزة: ${doneTasks.length}\n⏱️ تركيز: ${(pomoMins / 60).toFixed(1)}h | 📚 مذاكرة: ${(studyMins / 60).toFixed(1)}h\n🕌 الصلوات: ${pCount}/5 | 🌱 عادات: ${doneHabits.length}\n⏳ متبقية: ${pendingTasks.length}`
        : `📋 Daily Summary — Step to Grow (${td})\n${focus ? `🎯 Focus: ${focus}\n` : ''}✅ Tasks done: ${doneTasks.length}\n⏱️ Focus: ${(pomoMins / 60).toFixed(1)}h | 📚 Study: ${(studyMins / 60).toFixed(1)}h\n🕌 Prayers: ${pCount}/5 | 🌱 Habits: ${doneHabits.length}\n⏳ Pending: ${pendingTasks.length}`,
    };
  }

  function openSummaryModal(state, ar, toast) {
    let modal = document.getElementById('v2-summary-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'v2-summary-modal';
      modal.className = 'modal-backdrop';
      modal.innerHTML = `<div class="modal" role="dialog" aria-modal="true">
        <div class="modal-header"><h3>📋 ${ar ? 'تقرير ملخص اليوم' : 'End-of-Day Summary'}</h3><button type="button" class="icon-btn" id="v2-sum-close">✕</button></div>
        <div class="modal-body" id="v2-sum-body"></div>
        <div class="form-actions" style="padding:0 18px 16px;display:flex;gap:8px;justify-content:flex-end">
          <button type="button" class="btn btn-soft btn-sm" id="v2-sum-copy">📲 ${ar ? 'نسخ الملخص' : 'Copy Summary'}</button>
          <button type="button" class="btn btn-primary btn-sm" id="v2-sum-ok">${ar ? 'إغلاق' : 'Close'}</button>
        </div>
      </div>`;
      document.body.appendChild(modal);
      modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.closest('#v2-sum-close') || e.target.closest('#v2-sum-ok')) modal.classList.add('hidden');
      });
    }
    const { html, text } = buildSummaryHTML(state, ar);
    document.getElementById('v2-sum-body').innerHTML = html;
    document.getElementById('v2-sum-copy').onclick = () => {
      navigator.clipboard?.writeText(text).catch(() => {});
      if (toast) toast(ar ? '📋 تم نسخ ملخص اليوم!' : '📋 Daily summary copied!');
    };
    modal.classList.remove('hidden');
  }

  function bindEvents(ctx) {
    const { getState, save, toast, ar } = ctx;
    document.addEventListener('click', (e) => {
      const acc = e.target.closest('[data-v2-accent]');
      if (acc) {
        const st = getState();
        ensureState(st);
        st.settings.accentId = acc.dataset.v2Accent;
        applyAccent(st);
        save();
        toast(ar() ? '🎨 تم تحديث اللون الرئيسي' : '🎨 Accent updated');
        return;
      }
      const en = e.target.closest('[data-v2-energy]');
      if (en) {
        const st = getState();
        ensureState(st);
        st.energyLogs[todayISO()] = Number(en.dataset.v2Energy) || 3;
        save();
        renderOverviewStrip({ state: st, ar: ar() });
        return;
      }
      if (e.target.closest('#v2-open-daily-summary')) {
        openSummaryModal(getState(), ar(), toast);
      }
    });

    document.addEventListener('change', (e) => {
      if (e.target && e.target.id === 'v2-daily-focus-in') {
        const st = getState();
        ensureState(st);
        st.dailyFocus[todayISO()] = e.target.value.trim();
        save();
        toast(ar() ? '🎯 تم حفظ تركيزك اليومي' : '🎯 Daily focus saved');
      }
    });
  }

  return {
    ACCENTS,
    ensureState,
    applyAccent,
    renderAccentPicker,
    getHijriString,
    renderOverviewStrip,
    openSummaryModal,
    bindEvents,
  };
})();
