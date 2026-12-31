/* Enhancements Module for Step to Grow (Qadam / قَدَم):
 * Undo Toast, Sound Tone Picker, Custom Theme Builder, Peak Hours Insight,
 * Two-Week Comparison Table, Sticky Notes (Pin), Vision Board 2027,
 * Recurring Tasks roll-forward, Quick Launch URLs, Auto-Lock Idle Timer.
 */
window.STG_ENH = (() => {
  'use strict';

  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const addDays = (iso, n) => { const [y, m, d] = iso.split('-').map(Number); const dt = new Date(y, m - 1, d); dt.setDate(dt.getDate() + n); return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`; };

  // ---------- 1. Selectable Chime Tone Engine ----------
  function playTone(type = 'soft') {
    if (type === 'mute') return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const presets = {
        soft: { freqs: [523.25, 659.25, 783.99], wave: 'sine', gap: 0.16, dur: 0.42 },
        bell: { freqs: [880, 1174.66], wave: 'triangle', gap: 0.22, dur: 0.55 },
        warm: { freqs: [392.0, 493.88, 587.33], wave: 'sine', gap: 0.2, dur: 0.5 },
      };
      const cfg = presets[type] || presets.soft;
      cfg.freqs.forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = cfg.wave; o.frequency.value = f;
        g.gain.setValueAtTime(0.001, ctx.currentTime + i * cfg.gap);
        g.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + i * cfg.gap + 0.03);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * cfg.gap + cfg.dur);
        o.connect(g); g.connect(ctx.destination);
        o.start(ctx.currentTime + i * cfg.gap);
        o.stop(ctx.currentTime + i * cfg.gap + cfg.dur + 0.04);
      });
    } catch {}
  }

  // ---------- 2. Undo Toast Helper ----------
  let undoTimer = null;
  function showUndoToast(msg, onUndo, ar) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.innerHTML = `<span>${esc(msg)}</span> <button type="button" class="toast-undo-btn" id="btn-toast-undo">${ar ? 'تراجع' : 'Undo'}</button>`;
    el.classList.remove('hidden');
    const btn = document.getElementById('btn-toast-undo');
    if (btn) btn.onclick = () => {
      clearTimeout(undoTimer);
      el.classList.add('hidden');
      if (typeof onUndo === 'function') onUndo();
    };
    clearTimeout(undoTimer);
    undoTimer = setTimeout(() => { el.classList.add('hidden'); }, 5200);
  }

  // ---------- 3. Custom Theme Applier ----------
  function applyCustomTheme(ct) {
    const root = document.documentElement;
    if (!ct || !ct.enabled) return;
    if (ct.bg) root.style.setProperty('--bg', ct.bg);
    if (ct.primary) {
      root.style.setProperty('--primary', ct.primary);
      root.style.setProperty('--primary-soft', `${ct.primary}29`);
    }
    if (ct.teal) root.style.setProperty('--teal', ct.teal);
  }
  function clearCustomThemeProps() {
    const root = document.documentElement;
    root.style.removeProperty('--bg');
    root.style.removeProperty('--primary');
    root.style.removeProperty('--primary-soft');
    root.style.removeProperty('--teal');
  }

  // ---------- 4. Peak Focus Hours Insight ----------
  function computePeakHour(studyLogs, ar) {
    const buckets = {};
    (studyLogs || []).forEach((l) => {
      if (typeof l.hour === 'number') buckets[l.hour] = (buckets[l.hour] || 0) + (Number(l.minutes) || 0);
    });
    const entries = Object.entries(buckets).sort((a, b) => b[1] - a[1]);
    if (!entries.length) return ar ? 'أكمل جلسات Pomodoro لمعرفة ساعة ذروتك.' : 'Complete focus sessions to reveal your peak hour.';
    const h = Number(entries[0][0]);
    const lbl = `${h % 12 || 12}:00 ${h >= 12 ? (ar ? 'م' : 'PM') : (ar ? 'ص' : 'AM')}`;
    return ar ? `⚡ أكثر ساعة تركيز وإنجاز عندك: ${lbl} (${entries[0][1]} دقيقة)` : `⚡ Your peak focus hour: ${lbl} (${entries[0][1]} min)`;
  }

  // ---------- 5. Two-Week Side-by-Side Comparison ----------
  function renderTwoWeekComparison(state, moneyFn, ar) {
    const el = document.getElementById('two-week-compare');
    if (!el) return;
    const td = todayISO();
    const sumRange = (startOffset, endOffset) => {
      let prayers = 0, study = 0, water = 0, move = 0, exp = 0, habits = 0;
      for (let i = startOffset; i <= endOffset; i++) {
        const dt = addDays(td, -i);
        const pl = state.prayerLogs && state.prayerLogs[dt];
        if (pl) prayers += ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].filter((k) => pl[k]).length;
        water += (state.waterLogs && state.waterLogs[dt]) || 0;
        move += (state.moveLogs && state.moveLogs[dt] && state.moveLogs[dt].minutes) || 0;
        study += (state.studyLogs || []).filter((l) => l.date === dt).reduce((s, l) => s + (Number(l.minutes) || 0), 0);
        exp += (state.expenses || []).filter((e) => e.date === dt).reduce((s, e) => s + (Number(e.amount) || 0), 0);
        habits += (state.habits || []).filter((h) => h.logs && h.logs[dt]).length;
      }
      return { prayers, study, water, move, exp, habits };
    };
    const cur = sumRange(0, 6), prev = sumRange(7, 13);
    const row = (lbl, c, p, invertBad = false) => {
      const diff = c - p;
      const cls = diff === 0 ? '' : (invertBad ? (diff < 0 ? 'good' : 'bad') : (diff > 0 ? 'good' : 'bad'));
      const sym = diff > 0 ? '↑' : diff < 0 ? '↓' : '=';
      return `<div class="tw-row"><span>${lbl}</span><span><strong>${c}</strong> <small class="muted-text">(${p})</small> <em class="tw-diff ${cls}">${sym}</em></span></div>`;
    };
    el.innerHTML = `<div class="tw-grid">
      ${row(ar ? '🕌 الصلوات' : '🕌 Prayers', cur.prayers, prev.prayers)}
      ${row(ar ? '⏱ مذاكرة (د)' : '⏱ Study (m)', cur.study, prev.study)}
      ${row(ar ? '✦ العادات' : '✦ Habits', cur.habits, prev.habits)}
      ${row(ar ? '💧 المية (كوب)' : '💧 Water', cur.water, prev.water)}
      ${row(ar ? '🏃 حركة (د)' : '🏃 Move (m)', cur.move, prev.move)}
      ${row(ar ? '💸 مصاريف' : '💸 Spend', Math.round(cur.exp), Math.round(prev.exp), true)}
    </div>`;
  }

  // ---------- 6. Recurring Tasks Roll-Forward ----------
  function ensureRecurringTasksForToday(state) {
    const td = todayISO();
    const dow = new Date().getDay(); // 0=Sun..6=Sat
    let added = 0;
    const templates = (state.tasks || []).filter((t) => t.repeat && t.repeat !== 'none' && t.due && t.due < td && !t.repeatSpawnedFor?.includes(td));
    templates.forEach((tpl) => {
      const dayDiff = Math.round((new Date(td + 'T12:00:00') - new Date(tpl.due + 'T12:00:00')) / 86400000);
      const customDays = Math.max(2, Number(tpl.repeatEveryDays) || 2);
      const shouldSpawn = tpl.repeat === 'daily'
        || (tpl.repeat === 'weekdays' && dow >= 0 && dow <= 4)
        || (tpl.repeat === 'weekly' && new Date(tpl.due + 'T12:00:00').getDay() === dow)
        || (tpl.repeat === 'biweekly' && dayDiff > 0 && dayDiff % 14 === 0)
        || (tpl.repeat === 'monthly' && Number(tpl.due.slice(8, 10)) === new Date().getDate())
        || (tpl.repeat === 'custom' && dayDiff > 0 && dayDiff % customDays === 0);
      if (shouldSpawn) {
        tpl.repeatSpawnedFor = tpl.repeatSpawnedFor || [];
        tpl.repeatSpawnedFor.push(td);
        const exists = state.tasks.some((x) => x.title === tpl.title && x.due === td);
        if (!exists) {
          state.tasks.unshift({
            id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
            title: tpl.title,
            description: tpl.description || '',
            category: tpl.category || tpl.tag || '',
            priority: tpl.priority,
            tag: tpl.tag || '',
            estMin: tpl.estMin || 30,
            actualMin: 0,
            notes: tpl.notes || '',
            subtasks: Array.isArray(tpl.subtasks) ? tpl.subtasks.map((s) => ({ ...s, done: false })) : [],
            due: td,
            done: false,
            status: 'todo',
            repeat: 'none',
          });
          added++;
        }
      }
    });
    return added;
  }

  // ---------- 7. Auto-Lock on Idle ----------
  let idleTimer = null;
  function setupAutoLock(getMinsFn, lockFn) {
    const reset = () => {
      clearTimeout(idleTimer);
      const mins = Number(getMinsFn()) || 0;
      if (mins > 0) {
        idleTimer = setTimeout(() => { lockFn(); }, mins * 60000);
      }
    };
    ['mousemove', 'keydown', 'click', 'touchstart'].forEach((ev) => {
      document.addEventListener(ev, reset, { passive: true });
    });
    reset();
  }

  return {
    playTone, showUndoToast, applyCustomTheme, clearCustomThemeProps,
    computePeakHour, renderTwoWeekComparison, ensureRecurringTasksForToday, setupAutoLock,
  };
})();
