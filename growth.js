/* Phase 4 — Personal Growth Engine for Step to Grow (Qadam / قَدَم)
 * - Advanced Habit Tracking (types, frequency, numeric targets, archive w/o losing logs, streaks, 30d consistency)
 * - Personal Goals Management (state.personalGoals — separate from financial savingsGoals!)
 * - Milestones & Action Plans (create, edit, reorder, complete, delete, link existing task IDs)
 * - Goal <-> Task <-> Habit Connections (NO duplicate records; transparent documented progress formula)
 * - Duplicate-Safe Achievement Awards (reuses existing DATA.ACHIEVEMENTS + SKY.awardGold — NO second XP system!)
 * - Rule-Based Growth Analytics & Insights (NO fake AI claims!)
 * - Weekly & Monthly Reviews with saved personal reflections
 * - Compact Overview Integration Widget
 */
window.STG_GROWTH = (() => {
  'use strict';

  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const uid = (p = 'gr') => `${p}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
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
  const isoDow = (iso) => {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d).getDay();
  };

  const GOAL_CATS = [
    { id: 'education', ar: 'التعليم', en: 'Education', icon: '🎓' },
    { id: 'career', ar: 'المسار المهني', en: 'Career', icon: '💼' },
    { id: 'health', ar: 'الصحة واللياقة', en: 'Health & Fitness', icon: '❤️' },
    { id: 'personal', ar: 'التطوير الشخصي', en: 'Personal Dev', icon: '🌱' },
    { id: 'finance_lit', ar: 'الثقافة المالية', en: 'Financial Literacy', icon: '📚' },
    { id: 'relationships', ar: 'العلاقات', en: 'Relationships', icon: '🤝' },
    { id: 'creativity', ar: 'الإبداع', en: 'Creativity', icon: '🎨' },
    { id: 'other', ar: 'أخرى', en: 'Other', icon: '✨' },
  ];

  const WEEKDAY_LABELS_AR = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
  const WEEKDAY_LABELS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  let habitTab = 'active'; // 'active' | 'archived'
  let growthTab = 'goals'; // 'goals' | 'analytics' | 'weekly' | 'monthly' | 'reviews'
  let goalFilter = 'active'; // 'active' | 'upcoming' | 'completed' | 'archived'
  let expandedGoalId = null;

  function ensureState(state) {
    if (!Array.isArray(state.habits)) state.habits = [];
    if (!Array.isArray(state.tasks)) state.tasks = [];
    if (!Array.isArray(state.personalGoals)) state.personalGoals = [];
    if (!Array.isArray(state.growthReviews)) state.growthReviews = [];
    if (!state.growthAwards || typeof state.growthAwards !== 'object' || Array.isArray(state.growthAwards)) {
      state.growthAwards = {};
    }
    state.habits.forEach((h) => {
      if (!h || typeof h !== 'object') return;
      if (!h.logs || typeof h.logs !== 'object' || Array.isArray(h.logs)) h.logs = {};
      if (!h.values || typeof h.values !== 'object' || Array.isArray(h.values)) h.values = {};
      if (!h.type) h.type = 'completion';
      if (!h.frequency) h.frequency = 'daily';
      if (!(Number(h.target) > 0)) h.target = 1;
      if (!h.color) h.color = '#35C9A5';
      if (!h.category) h.category = 'personal';
      h.archived = Boolean(h.archived);
    });
    state.personalGoals.forEach((g) => {
      if (!g || typeof g !== 'object') return;
      if (!Array.isArray(g.milestones)) g.milestones = [];
      if (!Array.isArray(g.linkedTaskIds)) g.linkedTaskIds = [];
      if (!Array.isArray(g.linkedHabitIds)) g.linkedHabitIds = [];
      if (!Array.isArray(g.habitProgressIds)) g.habitProgressIds = [];
      if (!g.status) g.status = 'active';
      if (!g.category) g.category = 'personal';
      if (!g.priority) g.priority = 'medium';
    });
    return state;
  }

  function catLabel(catId, ar) {
    const c = GOAL_CATS.find((x) => x.id === catId) || GOAL_CATS[GOAL_CATS.length - 1];
    return `${c.icon} ${ar ? c.ar : c.en}`;
  }

  // ---------- Habit Scheduling & Analytics ----------
  function isHabitScheduledOn(h, iso) {
    if (!h) return false;
    if (h.startDate && iso < h.startDate) return false;
    if (h.endDate && iso > h.endDate) return false;
    if (h.frequency === 'weekdays' && Array.isArray(h.weekdays) && h.weekdays.length) {
      return h.weekdays.includes(isoDow(iso));
    }
    return true;
  }

  function computeHabitStats(h) {
    const td = todayISO();
    const lg = h.logs || {};
    // Current streak
    let curStreak = 0;
    let cursor = lg[td] ? td : addDaysISO(td, -1);
    for (let i = 0; i < 400; i++) {
      if (!isHabitScheduledOn(h, cursor)) {
        cursor = addDaysISO(cursor, -1);
        continue;
      }
      if (lg[cursor]) {
        curStreak++;
        cursor = addDaysISO(cursor, -1);
      } else {
        break;
      }
    }
    // Longest streak across all recorded dates (up to 365 days back)
    let longest = curStreak;
    let run = 0;
    for (let i = 364; i >= 0; i--) {
      const d = addDaysISO(td, -i);
      if (lg[d]) {
        run++;
        if (run > longest) longest = run;
      } else if (isHabitScheduledOn(h, d)) {
        run = 0;
      }
    }
    // Weekly (last 7d) & Monthly (last 30d)
    const last7 = Array.from({ length: 7 }, (_, i) => addDaysISO(td, -i));
    const prev7 = Array.from({ length: 7 }, (_, i) => addDaysISO(td, -i - 7));
    const last30 = Array.from({ length: 30 }, (_, i) => addDaysISO(td, -i));

    const wSched = last7.filter((d) => isHabitScheduledOn(h, d)).length || 7;
    const wDone = last7.filter((d) => lg[d]).length;
    const pwDone = prev7.filter((d) => lg[d]).length;
    const target7 = h.frequency === 'weekly' ? Math.max(1, Number(h.target) || 1) : wSched;
    const weeklyPct = Math.min(100, Math.round((wDone / Math.max(1, target7)) * 100));
    const prevWeeklyPct = Math.min(100, Math.round((pwDone / Math.max(1, target7)) * 100));

    const mSched = last30.filter((d) => isHabitScheduledOn(h, d)).length || 30;
    const mDone = last30.filter((d) => lg[d]).length;
    const monthlyPct = Math.min(100, Math.round((mDone / Math.max(1, mSched)) * 100));
    const missed30 = Math.max(0, mSched - mDone);
    const cells30 = last30.slice().reverse().map((d) => ({ iso: d, done: Boolean(lg[d]), val: Number(h.values?.[d] || 0) }));

    return { curStreak, longest, wDone, wSched: target7, weeklyPct, prevWeeklyPct, mDone, mSched, monthlyPct, missed30, cells30 };
  }

  function computeHabitSummary(state) {
    ensureState(state);
    const active = state.habits.filter((h) => !h.archived);
    const td = todayISO();
    const todayDone = active.filter((h) => h.logs && h.logs[td]).length;
    const statsList = active.map((h) => ({ h, s: computeHabitStats(h) }));
    const avgWeekly = statsList.length ? Math.round(statsList.reduce((a, x) => a + x.s.weeklyPct, 0) / statsList.length) : 0;
    const avgPrevWeekly = statsList.length ? Math.round(statsList.reduce((a, x) => a + x.s.prevWeeklyPct, 0) / statsList.length) : 0;
    const avgMonthly = statsList.length ? Math.round(statsList.reduce((a, x) => a + x.s.monthlyPct, 0) / statsList.length) : 0;
    const bestStreak = statsList.reduce((m, x) => Math.max(m, x.s.longest), 0);
    const curBestStreak = statsList.reduce((m, x) => Math.max(m, x.s.curStreak), 0);
    const sorted = [...statsList].sort((a, b) => b.s.weeklyPct - a.s.weeklyPct);
    const bestHabits = sorted.slice(0, 3);
    const needAttention = [...statsList].filter((x) => x.s.weeklyPct < 60).sort((a, b) => a.s.weeklyPct - b.s.weeklyPct).slice(0, 3);
    return { activeCount: active.length, todayDone, avgWeekly, avgPrevWeekly, avgMonthly, bestStreak, curBestStreak, bestHabits, needAttention, statsList };
  }

  // ---------- Goal Progress Engine (Transparent, Documented Formula!) ----------
  function computeGoalProgress(state, g) {
    ensureState(state);
    const parts = [];
    const ms = Array.isArray(g.milestones) ? g.milestones : [];
    const msDone = ms.filter((m) => m.done).length;
    if (ms.length) {
      parts.push({ key: 'milestones', pct: Math.round((msDone / ms.length) * 100), detail: `${msDone}/${ms.length}` });
    }
    const validTaskIds = (g.linkedTaskIds || []).filter((id) => state.tasks.some((t) => t.id === id));
    if (validTaskIds.length) {
      const doneT = validTaskIds.filter((id) => state.tasks.find((t) => t.id === id)?.done).length;
      parts.push({ key: 'tasks', pct: Math.round((doneT / validTaskIds.length) * 100), detail: `${doneT}/${validTaskIds.length}` });
    }
    const optHabitIds = (g.habitProgressIds || []).filter((id) => (g.linkedHabitIds || []).includes(id) && state.habits.some((h) => h.id === id));
    if (optHabitIds.length) {
      const avgH = Math.round(optHabitIds.reduce((s, id) => {
        const h = state.habits.find((x) => x.id === id);
        return s + (h ? computeHabitStats(h).weeklyPct : 0);
      }, 0) / optHabitIds.length);
      parts.push({ key: 'habits', pct: avgH, detail: `${avgH}%` });
    }
    const pct = parts.length
      ? Math.round(parts.reduce((s, p) => s + p.pct, 0) / parts.length)
      : (g.status === 'completed' ? 100 : (Number(g.manualProgress) || 0));
    return { pct: Math.max(0, Math.min(100, pct)), msDone, msTotal: ms.length, tasksTotal: validTaskIds.length, optHabitsCount: optHabitIds.length, parts };
  }

  // Called whenever a task completion changes — updates milestones whose linked tasks are all done!
  // NEVER auto-marks the parent goal as completed!
  function syncTaskToGoals(state, taskId) {
    if (!taskId) return 0;
    ensureState(state);
    let updated = 0;
    state.personalGoals.forEach((g) => {
      (g.milestones || []).forEach((m) => {
        const tIds = Array.isArray(m.taskIds) ? m.taskIds : [];
        if (tIds.includes(taskId) && tIds.length > 0) {
          const allDone = tIds.every((id) => {
            const tk = state.tasks.find((t) => t.id === id);
            return Boolean(tk && tk.done);
          });
          if (allDone && !m.done) {
            m.done = true;
            m.completedAt = todayISO();
            updated++;
          } else if (!allDone && m.done) {
            m.done = false;
            m.completedAt = null;
            updated++;
          }
        }
      });
    });
    return updated;
  }

  // ---------- Growth Metrics Extension (Reused by Existing computeMetrics & Achievements!) ----------
  function getGrowthMetrics(state) {
    ensureState(state);
    const hs = computeHabitSummary(state);
    const td = todayISO();
    const goals = state.personalGoals;
    const activeGoals = goals.filter((g) => g.status === 'active').length;
    const completedGoals = goals.filter((g) => g.status === 'completed').length;
    const overdueGoals = goals.filter((g) => g.status === 'active' && g.targetDate && g.targetDate < td).length;
    const completedMilestones = goals.reduce((s, g) => s + (g.milestones || []).filter((m) => m.done).length, 0);
    const totalMilestones = goals.reduce((s, g) => s + (g.milestones || []).length, 0);
    const avgGoalProgress = activeGoals
      ? Math.round(goals.filter((g) => g.status === 'active').reduce((s, g) => s + computeGoalProgress(state, g).pct, 0) / activeGoals)
      : (completedGoals ? 100 : 0);
    return {
      bestHabitStreak: hs.bestStreak,
      curBestStreak: hs.curBestStreak,
      activeGoals,
      completedGoals,
      overdueGoals,
      completedMilestones,
      totalMilestones,
      avgGoalProgress,
      habitSummary: hs,
    };
  }

  // Duplicate-safe achievement bonus awarder (uses existing SKY.awardGold — NO second XP system!)
  function checkAndAwardNewBadges(state, metrics, achievements, onAwardGold, toast, ar) {
    ensureState(state);
    let newly = 0;
    (achievements || []).forEach((b) => {
      if (b.check(metrics) && !state.growthAwards[b.id]) {
        state.growthAwards[b.id] = new Date().toISOString();
        if (onAwardGold) onAwardGold(25);
        newly++;
        if (toast) toast(ar ? `🏆 وسام جديد: ${b.ar}! (+25 عملة)` : `🏆 New Badge: ${b.en}! (+25 gold)`);
      }
    });
    return newly;
  }

  // ---------- Rule-Based Insights (Strict Real Data — Zero Fake AI!) ----------
  function computeInsights(state, ar) {
    ensureState(state);
    const gm = getGrowthMetrics(state);
    const hs = gm.habitSummary;
    const td = todayISO();
    const soon = addDaysISO(td, 7);
    const out = [];

    if (hs.bestHabits.length && hs.bestHabits[0].s.wDone > 0) {
      const top = hs.bestHabits[0];
      out.push(ar
        ? `✅ أقوى عادة هذا الأسبوع: "${top.h.name}" — أُنجزت ${top.s.wDone} أيام (${top.s.weeklyPct}%).`
        : `✅ Top habit this week: "${top.h.name}" — ${top.s.wDone} days (${top.s.weeklyPct}%).`);
    }
    const approaching = state.personalGoals.filter((g) => g.status === 'active' && g.targetDate && g.targetDate >= td && g.targetDate <= soon);
    if (approaching.length) {
      out.push(ar
        ? `⏳ لديك ${approaching.length} هدف يقترب موعده النهائي خلال 7 أيام.`
        : `⏳ ${approaching.length} goal(s) approaching deadline within 7 days.`);
    }
    if (gm.overdueGoals > 0) {
      out.push(ar
        ? `⚠️ لديك ${gm.overdueGoals} هدف متأخر عن موعده — راجع المراحل أو عدّل التاريخ.`
        : `⚠️ ${gm.overdueGoals} overdue goal(s) — review milestones or adjust target dates.`);
    }
    if (hs.activeCount > 0) {
      const diff = hs.avgWeekly - hs.avgPrevWeekly;
      if (diff > 0) {
        out.push(ar ? `📈 تحسّن التزامك الأسبوعي بالعادات بنسبة +${diff}% عن الأسبوع السابق.` : `📈 Weekly habit consistency improved by +${diff}% vs last week.`);
      } else if (diff < 0) {
        out.push(ar ? `📉 تراجع التزامك الأسبوعي بالعادات بنسبة ${diff}% عن الأسبوع السابق.` : `📉 Weekly habit consistency dipped by ${diff}% vs last week.`);
      }
    }
    if (hs.needAttention.length) {
      out.push(ar
        ? `🎯 عادة تحتاج اهتماماً: "${hs.needAttention[0].h.name}" (${hs.needAttention[0].s.weeklyPct}% هذا الأسبوع).`
        : `🎯 Needs attention: "${hs.needAttention[0].h.name}" (${hs.needAttention[0].s.weeklyPct}% this week).`);
    }
    if (!out.length) {
      out.push(ar ? 'أضف أهدافاً شخصية وعادات منتظمة لتظهر لك تحليلات مبنية على بياناتك الفعلية.' : 'Add personal goals and habits to unlock data-driven insights.');
    }
    return out;
  }

  // ---------- Weekly & Monthly Review Computations ----------
  function computeReviewData(state, periodDays = 7) {
    ensureState(state);
    const td = todayISO();
    const start = addDaysISO(td, -(periodDays - 1));
    const prevStart = addDaysISO(start, -periodDays);
    const inRange = (iso) => Boolean(iso && iso >= start && iso <= td);
    const inPrev = (iso) => Boolean(iso && iso >= prevStart && iso < start);

    const tasksDone = state.tasks.filter((t) => t.done && inRange(t.completedAt ? t.completedAt.slice(0, 10) : t.due)).length;
    const tasksMissed = state.tasks.filter((t) => !t.done && t.due && t.due < td && t.due >= start).length;

    const activeHabits = state.habits.filter((h) => !h.archived);
    let hDone = 0, hPrevDone = 0;
    const totalPossible = Math.max(1, activeHabits.length * periodDays);
    activeHabits.forEach((h) => {
      Object.entries(h.logs || {}).forEach(([d, v]) => {
        if (!v) return;
        if (inRange(d)) hDone++;
        else if (inPrev(d)) hPrevDone++;
      });
    });
    const habitRate = activeHabits.length ? Math.round((hDone / totalPossible) * 100) : 0;
    const prevHabitRate = activeHabits.length ? Math.round((hPrevDone / totalPossible) * 100) : 0;

    const goalsCompleted = state.personalGoals.filter((g) => g.status === 'completed' && inRange(g.completedAt)).length;
    const milestonesCompleted = state.personalGoals.reduce((s, g) => s + (g.milestones || []).filter((m) => m.done && inRange(m.completedAt)).length, 0);
    const avgGoalProg = getGrowthMetrics(state).avgGoalProgress;
    const badgesUnlocked = Object.keys(state.growthAwards || {}).length;
    const badgeInPeriod = Object.values(state.growthAwards || {}).filter((ts) => inRange(String(ts).slice(0, 10))).length;

    return { start, end: td, tasksDone, tasksMissed, habitRate, prevHabitRate, goalsCompleted, milestonesCompleted, avgGoalProg, badgesUnlocked, badgeInPeriod };
  }

  // ---------- Render: Advanced Habits Panel (inside view-habits) ----------
  function renderHabitsPanel(ctx) {
    const el = document.getElementById('growth-habits-panel');
    if (!el) return;
    const { state, ar } = ctx;
    ensureState(state);
    const td = todayISO();
    const list = state.habits.filter((h) => habitTab === 'archived' ? h.archived : !h.archived);
    const hs = computeHabitSummary(state);

    el.innerHTML = `<div class="card" style="margin-top:14px">
      <div class="card-header" style="flex-wrap:wrap;gap:8px">
        <div>
          <h3>🧭 ${ar ? 'تتبّع العادات المتقدّم والسلاسل' : 'Advanced Habit Tracking & Streaks'}</h3>
          <small class="subtitle">${ar ? `اليوم: ${hs.todayDone}/${hs.activeCount} • أسبوعي: ${hs.avgWeekly}% • شهري: ${hs.avgMonthly}% • أطول سلسلة: ${hs.bestStreak} يوم` : `Today: ${hs.todayDone}/${hs.activeCount} • Weekly: ${hs.avgWeekly}% • Monthly: ${hs.avgMonthly}% • Best streak: ${hs.bestStreak}d`}</small>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button type="button" class="pill ${habitTab === 'active' ? 'active' : ''}" data-gr-htab="active">${ar ? 'النشطة' : 'Active'} (${state.habits.filter((h) => !h.archived).length})</button>
          <button type="button" class="pill ${habitTab === 'archived' ? 'active' : ''}" data-gr-htab="archived">${ar ? 'المؤرشفة' : 'Archived'} (${state.habits.filter((h) => h.archived).length})</button>
          <button type="button" class="btn btn-primary btn-sm" id="gr-new-habit-btn">+ ${ar ? 'عادة متقدمة' : 'Advanced Habit'}</button>
        </div>
      </div>
      <div class="gr-habits-grid">${list.map((h) => {
        const s = computeHabitStats(h);
        const doneToday = Boolean(h.logs && h.logs[td]);
        const curVal = Number(h.values?.[td] || 0);
        const typeLbl = h.type === 'numeric' ? (ar ? 'رقمية' : 'Numeric') : h.type === 'negative' ? (ar ? 'تجنّب عادة سلبية' : 'Avoidance') : (ar ? 'إنجاز' : 'Check-in');
        const freqLbl = h.frequency === 'weekly' ? (ar ? `أسبوعياً (${h.target}×)` : `Weekly (${h.target}x)`) : h.frequency === 'weekdays' ? (ar ? 'أيام محددة' : 'Weekdays') : (ar ? 'يومية' : 'Daily');
        return `<div class="okr-card gr-habit-card" style="border-inline-start:3px solid ${esc(h.color || '#35C9A5')}">
          <div class="cat-bar-head" style="gap:8px">
            <strong>${esc(h.emoji || '⭐')} ${esc(h.name)}</strong>
            <div style="display:flex;gap:4px">
              <button type="button" class="row-edit" data-gr-hedit="${esc(h.id)}" aria-label="Edit habit">✏️</button>
              <button type="button" class="row-edit" data-gr-harch="${esc(h.id)}" title="${h.archived ? (ar ? 'استعادة' : 'Restore') : (ar ? 'أرشفة بدون حذف السجل' : 'Archive (keep logs)')}" aria-label="Archive habit">${h.archived ? '♻️' : '📦'}</button>
            </div>
          </div>
          ${h.description ? `<small class="subtitle" style="display:block;margin:2px 0 6px">${esc(h.description)}</small>` : ''}
          <div class="task-meta" style="margin:6px 0">
            <span class="tag-emerald">${typeLbl}</span>
            <span>${freqLbl}</span>
            ${h.reminder ? `<span dir="ltr">🔔 ${esc(h.reminder)}</span>` : ''}
          </div>
          <div style="display:flex;gap:8px;align-items:center;margin:8px 0;flex-wrap:wrap">
            ${h.type === 'numeric'
              ? `<input type="number" min="0" step="1" value="${curVal}" data-gr-hval="${esc(h.id)}" aria-label="Today value" style="width:76px;padding:5px 8px" />
                 <small class="subtitle">/ ${h.target} ${esc(h.unit || '')}</small>
                 <button type="button" class="btn btn-soft btn-sm" data-gr-htog="${esc(h.id)}">${doneToday ? '✓' : (ar ? 'تسجيل' : 'Log')}</button>`
              : `<button type="button" class="btn ${doneToday ? 'btn-primary' : 'btn-soft'} btn-sm" data-gr-htog="${esc(h.id)}">${doneToday ? (h.type === 'negative' ? (ar ? '✓ تم التجنّب اليوم' : '✓ Avoided today') : (ar ? '✓ مكتملة اليوم' : '✓ Done today')) : (h.type === 'negative' ? (ar ? 'تأكيد التجنّب' : 'Mark avoided') : (ar ? 'إنجاز اليوم' : 'Check in'))}</button>`}
          </div>
          <div class="p610-mini-stats" style="margin:8px 0">
            <div><small>${ar ? 'الحالية' : 'Streak'}</small><strong dir="ltr">🔥 ${s.curStreak}</strong></div>
            <div><small>${ar ? 'الأطول' : 'Best'}</small><strong dir="ltr">${s.longest}</strong></div>
            <div><small>${ar ? 'الأسبوع' : 'Week'}</small><strong dir="ltr">${s.weeklyPct}%</strong></div>
            <div><small>${ar ? 'الشهر' : 'Month'}</small><strong dir="ltr">${s.monthlyPct}%</strong></div>
          </div>
          <div class="gr-cal30" title="${ar ? 'آخر 30 يوماً' : 'Last 30 days'}">${s.cells30.map((c) => `<span class="gr-c30 ${c.done ? 'on' : ''}" style="${c.done ? `background:${esc(h.color || '#35C9A5')}` : ''}" title="${c.iso}${c.done ? ' ✓' : ''}"></span>`).join('')}</div>
          <small class="subtitle">${ar ? `فائت (30 يوماً): ${s.missed30}` : `Missed (30d): ${s.missed30}`}</small>
        </div>`;
      }).join('') || `<div class="empty-state">${habitTab === 'archived' ? (ar ? 'لا توجد عادات مؤرشفة.' : 'No archived habits.') : (ar ? 'أضف عادة متقدمة للبدء.' : 'Add an advanced habit to begin.')}</div>`}</div>
    </div>`;
  }

  // ---------- Render: Personal Growth Hub (inside view-growth) ----------
  function renderGrowthHub(ctx) {
    const el = document.getElementById('growth-hub-panel');
    if (!el) return;
    const { state, ar } = ctx;
    ensureState(state);
    const td = todayISO();
    const gm = getGrowthMetrics(state);

    let body = '';
    if (growthTab === 'goals') {
      const goals = state.personalGoals.filter((g) => g.status === goalFilter);
      body = `
        <div class="filter-pills" style="margin-bottom:12px">
          <button type="button" class="pill ${goalFilter === 'active' ? 'active' : ''}" data-gr-gfilter="active">${ar ? 'النشطة' : 'Active'} (${state.personalGoals.filter((g) => g.status === 'active').length})</button>
          <button type="button" class="pill ${goalFilter === 'upcoming' ? 'active' : ''}" data-gr-gfilter="upcoming">${ar ? 'القادمة' : 'Upcoming'} (${state.personalGoals.filter((g) => g.status === 'upcoming').length})</button>
          <button type="button" class="pill ${goalFilter === 'completed' ? 'active' : ''}" data-gr-gfilter="completed">${ar ? 'المكتملة' : 'Completed'} (${state.personalGoals.filter((g) => g.status === 'completed').length})</button>
          <button type="button" class="pill ${goalFilter === 'archived' ? 'active' : ''}" data-gr-gfilter="archived">${ar ? 'المؤرشفة' : 'Archived'} (${state.personalGoals.filter((g) => g.status === 'archived').length})</button>
          <button type="button" class="btn btn-primary btn-sm" id="gr-new-goal-btn" style="margin-inline-start:auto">+ ${ar ? 'هدف شخصي جديد' : 'New Personal Goal'}</button>
        </div>
        <small class="subtitle" style="display:block;margin-bottom:10px">${ar ? '💡 الأهداف الشخصية هنا منفصلة تماماً عن حصّالات التوفير المالية. التقدّم يُحسب كمتوسط شفاف من المراحل (Milestones) والمهام المرتبطة والعادات المفعّل مساهمتها.' : '💡 Personal goals are separate from financial savings goals. Progress averages milestones, linked tasks, and opted-in linked habits.'}</small>
        <div class="list-stack">${goals.map((g) => {
          const prog = computeGoalProgress(state, g);
          const isExp = expandedGoalId === g.id;
          const overdue = g.status === 'active' && g.targetDate && g.targetDate < td;
          const msHTML = (g.milestones || []).map((m, idx) => {
            const linkedNames = (m.taskIds || []).map((tid) => state.tasks.find((t) => t.id === tid)?.title).filter(Boolean);
            return `<div class="bill-row" style="gap:8px;flex-wrap:wrap">
              <button type="button" class="task-check ${m.done ? 'checked' : ''}" data-gr-mtog="${esc(g.id)}|${esc(m.id)}" aria-label="Toggle milestone">${m.done ? '✓' : ''}</button>
              <div style="flex:1;min-width:140px">
                <strong style="${m.done ? 'text-decoration:line-through;opacity:0.65' : ''}">${esc(m.title)}</strong>
                <div class="subtitle" style="font-size:0.75rem">${m.dueDate ? `<span dir="ltr">📅 ${esc(m.dueDate)}</span>` : ''}${linkedNames.length ? ` • 🔗 ${esc(linkedNames.join('، '))}` : ''}</div>
              </div>
              <div style="display:flex;gap:4px">
                <button type="button" class="icon-btn" data-gr-mmove="${esc(g.id)}|${esc(m.id)}|-1" aria-label="Move up" ${idx === 0 ? 'disabled' : ''}>↑</button>
                <button type="button" class="icon-btn" data-gr-mmove="${esc(g.id)}|${esc(m.id)}|1" aria-label="Move down" ${idx === g.milestones.length - 1 ? 'disabled' : ''}>↓</button>
                <button type="button" class="row-del" data-gr-mdel="${esc(g.id)}|${esc(m.id)}" aria-label="Delete milestone">🗑</button>
              </div>
            </div>`;
          }).join('') || `<small class="subtitle">${ar ? 'لا توجد مراحل بعد — أضف مرحلة لتقسيم الهدف.' : 'No milestones yet.'}</small>`;

          return `<div class="okr-card" style="${overdue ? 'border-color:var(--rose)' : ''}">
            <div class="cat-bar-head" style="gap:8px;flex-wrap:wrap">
              <div>
                <strong>${esc(g.title)}</strong>
                <div class="task-meta" style="margin-top:4px">
                  <span class="tag-emerald">${catLabel(g.category, ar)}</span>
                  ${g.targetDate ? `<span dir="ltr">${overdue ? '⚠️' : '📅'} ${esc(g.targetDate)}</span>` : ''}
                  <span dir="ltr">🏁 ${prog.msDone}/${prog.msTotal}</span>
                </div>
              </div>
              <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
                <strong dir="ltr" style="color:var(--primary)">${prog.pct}%</strong>
                <button type="button" class="btn btn-soft btn-sm" data-gr-gexp="${esc(g.id)}">${isExp ? (ar ? 'إخفاء التفاصيل' : 'Hide') : (ar ? 'المراحل والربط' : 'Milestones & Links')}</button>
                ${g.status !== 'completed' ? `<button type="button" class="btn btn-soft btn-sm" data-gr-gdone="${esc(g.id)}" title="${ar ? 'إكمال الهدف' : 'Mark complete'}">✓</button>` : ''}
                <button type="button" class="row-edit" data-gr-gedit="${esc(g.id)}" aria-label="Edit goal">✏️</button>
              </div>
            </div>
            <div class="progress-bar" style="margin:8px 0"><div class="progress-fill fill-emerald" style="width:${prog.pct}%"></div></div>
            ${g.description ? `<small class="subtitle">${esc(g.description)}</small>` : ''}
            ${isExp ? `<div style="margin-top:12px;border-top:1px solid var(--border);padding-top:10px">
              <div class="cat-bar-head" style="margin-bottom:8px"><strong>🏁 ${ar ? 'المراحل (Milestones)' : 'Milestones'}</strong></div>
              <div class="list-stack" style="margin-bottom:10px">${msHTML}</div>
              <form class="form-row-3 gr-ms-form" data-goal-id="${esc(g.id)}" style="margin-bottom:12px">
                <input type="text" name="title" placeholder="${ar ? 'مرحلة جديدة...' : 'New milestone...'}" required />
                <input type="date" name="dueDate" aria-label="Milestone due date" />
                <div style="display:flex;gap:6px">
                  <select name="taskId" aria-label="Link task" style="flex:1">
                    <option value="">${ar ? '— ربط مهمة —' : '— Link task —'}</option>
                    ${state.tasks.map((t) => `<option value="${esc(t.id)}">${esc(t.title)}</option>`).join('')}
                  </select>
                  <button type="submit" class="btn btn-primary btn-sm">+</button>
                </div>
              </form>
              <div class="grid-2">
                <div>
                  <strong style="font-size:0.84rem">🔗 ${ar ? 'مهام مرتبطة بالهدف' : 'Linked Tasks'}</strong>
                  <div style="display:flex;gap:6px;margin:6px 0">
                    <select id="gr-lt-${esc(g.id)}" style="flex:1" aria-label="Pick task to link">
                      <option value="">${ar ? 'اختر مهمة موجودة...' : 'Pick existing task...'}</option>
                      ${state.tasks.filter((t) => !(g.linkedTaskIds || []).includes(t.id)).map((t) => `<option value="${esc(t.id)}">${esc(t.title)}</option>`).join('')}
                    </select>
                    <button type="button" class="btn btn-soft btn-sm" data-gr-link-task="${esc(g.id)}">+</button>
                  </div>
                  <div class="chip-grid">${(g.linkedTaskIds || []).map((tid) => {
                    const tk = state.tasks.find((t) => t.id === tid);
                    if (!tk) return '';
                    return `<span class="tag-emerald">${tk.done ? '✓' : '○'} ${esc(tk.title)} <button type="button" class="link-btn" data-gr-unlink-task="${esc(g.id)}|${esc(tid)}" aria-label="Unlink">✕</button></span>`;
                  }).join('')}</div>
                </div>
                <div>
                  <strong style="font-size:0.84rem">✦ ${ar ? 'عادات مرتبطة (مفعّل مساهمتها في التقدّم؟)' : 'Linked Habits (count in progress?)'}</strong>
                  <div style="display:flex;gap:6px;margin:6px 0">
                    <select id="gr-lh-${esc(g.id)}" style="flex:1" aria-label="Pick habit to link">
                      <option value="">${ar ? 'اختر عادة موجودة...' : 'Pick existing habit...'}</option>
                      ${state.habits.filter((h) => !h.archived && !(g.linkedHabitIds || []).includes(h.id)).map((h) => `<option value="${esc(h.id)}">${esc(h.emoji || '⭐')} ${esc(h.name)}</option>`).join('')}
                    </select>
                    <button type="button" class="btn btn-soft btn-sm" data-gr-link-habit="${esc(g.id)}">+</button>
                  </div>
                  <div class="chip-grid">${(g.linkedHabitIds || []).map((hid) => {
                    const hb = state.habits.find((h) => h.id === hid);
                    if (!hb) return '';
                    const contributes = (g.habitProgressIds || []).includes(hid);
                    return `<span class="tag-emerald"><label style="cursor:pointer;display:inline-flex;gap:4px;align-items:center"><input type="checkbox" ${contributes ? 'checked' : ''} data-gr-hcontrib="${esc(g.id)}|${esc(hid)}" />${esc(hb.emoji || '⭐')} ${esc(hb.name)}</label> <button type="button" class="link-btn" data-gr-unlink-habit="${esc(g.id)}|${esc(hid)}" aria-label="Unlink">✕</button></span>`;
                  }).join('')}</div>
                </div>
              </div>
              ${g.successCriteria ? `<div style="margin-top:8px"><small class="subtitle"><strong>${ar ? 'معيار النجاح:' : 'Success criteria:'}</strong> ${esc(g.successCriteria)}</small></div>` : ''}
            </div>` : ''}
          </div>`;
        }).join('') || `<div class="empty-state">${ar ? 'لا توجد أهداف في هذا التصنيف بعد — ابدأ بهدف شخصي جديد.' : 'No goals here yet.'}</div>`}</div>`;
    } else if (growthTab === 'analytics') {
      const hs = gm.habitSummary;
      const ins = computeInsights(state, ar);
      body = `
        <div class="p610-mini-stats" style="margin-bottom:12px">
          <div><small>${ar ? 'التزام اليوم' : 'Today Habits'}</small><strong dir="ltr">${hs.todayDone}/${hs.activeCount}</strong></div>
          <div><small>${ar ? 'التزام أسبوعي' : 'Weekly %'}</small><strong dir="ltr" style="color:var(--primary)">${hs.avgWeekly}%</strong></div>
          <div><small>${ar ? 'التزام شهري' : 'Monthly %'}</small><strong dir="ltr">${hs.avgMonthly}%</strong></div>
          <div><small>${ar ? 'أطول سلسلة' : 'Best Streak'}</small><strong dir="ltr">🔥 ${hs.bestStreak}</strong></div>
          <div><small>${ar ? 'أهداف نشطة' : 'Active Goals'}</small><strong>${gm.activeGoals}</strong></div>
          <div><small>${ar ? 'متوسط التقدّم' : 'Avg Progress'}</small><strong dir="ltr" style="color:var(--emerald)">${gm.avgGoalProgress}%</strong></div>
          <div><small>${ar ? 'أهداف مكتملة' : 'Goals Done'}</small><strong>${gm.completedGoals}</strong></div>
          <div><small>${ar ? 'مراحل مكتملة' : 'Milestones'}</small><strong dir="ltr">${gm.completedMilestones}/${gm.totalMilestones}</strong></div>
        </div>
        <div class="grid-2">
          <div class="okr-card">
            <h4 style="margin-bottom:8px">🏆 ${ar ? 'أفضل العادات أداءً' : 'Best-Performing Habits'}</h4>
            <div class="list-stack">${hs.bestHabits.map((x) => `<div class="bill-row"><span>${esc(x.h.emoji || '⭐')} ${esc(x.h.name)}</span><strong dir="ltr">${x.s.weeklyPct}%</strong></div>`).join('') || `<small class="subtitle">—</small>`}</div>
            <h4 style="margin:12px 0 8px">⚠️ ${ar ? 'تحتاج اهتماماً' : 'Needs Attention'}</h4>
            <div class="list-stack">${hs.needAttention.map((x) => `<div class="bill-row"><span>${esc(x.h.emoji || '⭐')} ${esc(x.h.name)}</span><strong dir="ltr" style="color:var(--amber)">${x.s.weeklyPct}%</strong></div>`).join('') || `<small class="subtitle">${ar ? '🎉 ممتاز! الكل فوق 60%' : '🎉 All above 60%!'}</small>`}</div>
          </div>
          <div class="okr-card">
            <h4 style="margin-bottom:8px">📊 ${ar ? 'ملخصات مبنية على البيانات الفعلية' : 'Rule-Based Data Insights'}</h4>
            <div class="list-stack">${ins.map((line) => `<div class="bill-row" style="font-size:0.86rem"><span>${esc(line)}</span></div>`).join('')}</div>
          </div>
        </div>`;
    } else if (growthTab === 'weekly' || growthTab === 'monthly') {
      const isW = growthTab === 'weekly';
      const rv = computeReviewData(state, isW ? 7 : 30);
      body = `
        <div class="p610-mini-stats" style="margin-bottom:12px">
          <div><small>${ar ? 'مهام منجزة' : 'Tasks Done'}</small><strong>${rv.tasksDone}</strong></div>
          <div><small>${ar ? 'التزام العادات' : 'Habit Rate'}</small><strong dir="ltr" style="color:var(--primary)">${rv.habitRate}%</strong></div>
          <div><small>${ar ? 'الفترة السابقة' : 'Prev Period'}</small><strong dir="ltr">${rv.prevHabitRate}%</strong></div>
          <div><small>${ar ? 'أهداف مكتملة' : 'Goals Done'}</small><strong>${rv.goalsCompleted}</strong></div>
          <div><small>${ar ? 'مراحل مكتملة' : 'Milestones'}</small><strong>${rv.milestonesCompleted}</strong></div>
          <div><small>${ar ? 'أوسمة الفترة' : 'New Badges'}</small><strong>${rv.badgeInPeriod}</strong></div>
          <div><small>${ar ? 'مهام فائتة' : 'Missed'}</small><strong style="color:${rv.tasksMissed ? 'var(--rose)' : 'var(--emerald)'}">${rv.tasksMissed}</strong></div>
          <div><small>${ar ? 'متوسط الأهداف' : 'Avg Goal %'}</small><strong dir="ltr">${rv.avgGoalProg}%</strong></div>
        </div>
        <form id="gr-review-form" data-kind="${isW ? 'weekly' : 'monthly'}" class="expense-form">
          <small class="subtitle" dir="ltr">${rv.start} → ${rv.end}</small>
          <label class="field"><span>${isW ? (ar ? 'تأملاتك وأولويات الأسبوع القادم' : 'Weekly reflection & next week priorities') : (ar ? 'تأملاتك وأولويات الشهر القادم' : 'Monthly reflection & next month priorities')}</span>
          <textarea id="gr-review-text" rows="3" placeholder="${ar ? 'إيه اللي نجح؟ وإيه اللي هتغيّره؟' : 'What worked? What will you improve?'}" required></textarea></label>
          <button type="submit" class="btn btn-primary">💾 ${isW ? (ar ? 'حفظ المراجعة الأسبوعية' : 'Save Weekly Review') : (ar ? 'حفظ المراجعة الشهرية' : 'Save Monthly Review')}</button>
        </form>`;
    } else if (growthTab === 'reviews') {
      const revs = [...state.growthReviews].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
      body = `<div class="list-stack">${revs.map((rv) => `<div class="okr-card">
        <div class="cat-bar-head"><strong>${rv.kind === 'monthly' ? (ar ? '🗓️ مراجعة شهرية' : '🗓️ Monthly Review') : (ar ? '📅 مراجعة أسبوعية' : '📅 Weekly Review')}</strong><small class="subtitle" dir="ltr">${esc(rv.rangeLabel || rv.createdAt?.slice(0, 10))}</small></div>
        <p style="margin:6px 0;font-size:0.88rem">${esc(rv.reflection)}</p>
        <small class="subtitle" dir="ltr">Tasks: ${rv.snapshot?.tasksDone ?? 0} • Habits: ${rv.snapshot?.habitRate ?? 0}% • Milestones: ${rv.snapshot?.milestonesCompleted ?? 0}</small>
      </div>`).join('') || `<div class="empty-state">${ar ? 'لا توجد مراجعات محفوظة بعد.' : 'No saved reviews yet.'}</div>`}</div>`;
    }

    el.innerHTML = `<div class="card">
      <div class="card-header" style="flex-wrap:wrap;gap:8px">
        <h3>🌱 ${ar ? 'محرّك النمو الشخصي والأهداف والمراجعات' : 'Personal Growth, Goals & Reviews'}</h3>
      </div>
      <div class="filter-pills" style="margin-bottom:12px">
        <button type="button" class="pill ${growthTab === 'goals' ? 'active' : ''}" data-gr-gtab="goals">🎯 ${ar ? 'الأهداف والمراحل' : 'Goals & Milestones'}</button>
        <button type="button" class="pill ${growthTab === 'analytics' ? 'active' : ''}" data-gr-gtab="analytics">📊 ${ar ? 'التحليلات والرؤى' : 'Analytics & Insights'}</button>
        <button type="button" class="pill ${growthTab === 'weekly' ? 'active' : ''}" data-gr-gtab="weekly">📅 ${ar ? 'المراجعة الأسبوعية' : 'Weekly Review'}</button>
        <button type="button" class="pill ${growthTab === 'monthly' ? 'active' : ''}" data-gr-gtab="monthly">🗓️ ${ar ? 'المراجعة الشهرية' : 'Monthly Review'}</button>
        <button type="button" class="pill ${growthTab === 'reviews' ? 'active' : ''}" data-gr-gtab="reviews">🗂️ ${ar ? 'الأرشيف' : 'Archive'} (${state.growthReviews.length})</button>
      </div>
      ${body}
    </div>`;
  }

  // ---------- Overview Integration Widget (Compact, Navigates to Modules) ----------
  function renderOverviewWidget(ctx) {
    const el = document.getElementById('growth-ov-widget');
    if (!el) return;
    const { state, ar, achievements, metrics } = ctx;
    ensureState(state);
    const gm = getGrowthMetrics(state);
    const hs = gm.habitSummary;
    const topGoals = state.personalGoals.filter((g) => g.status === 'active').slice(0, 2);
    const upcomingMs = [];
    state.personalGoals.filter((g) => g.status === 'active').forEach((g) => {
      (g.milestones || []).filter((m) => !m.done).forEach((m) => upcomingMs.push({ gTitle: g.title, m }));
    });
    upcomingMs.sort((a, b) => String(a.m.dueDate || '9999').localeCompare(String(b.m.dueDate || '9999')));
    const unlockedIds = Object.keys(state.growthAwards || {}).sort((a, b) => String(state.growthAwards[b]).localeCompare(String(state.growthAwards[a])));
    const recentAch = unlockedIds.length && achievements ? achievements.find((a) => a.id === unlockedIds[0]) : null;
    if (!topGoals.length && !hs.activeCount && !recentAch) { el.innerHTML = ''; return; }

    el.innerHTML = `<div class="card">
      <div class="card-header" style="flex-wrap:wrap;gap:6px">
        <h3>🌱 ${ar ? 'ملخّص النمو الشخصي' : 'Personal Growth Snapshot'}</h3>
        <div style="display:flex;gap:10px">
          <button type="button" class="link-btn" data-goto="habits">${ar ? 'العادات ←' : 'Habits →'}</button>
          <button type="button" class="link-btn" data-goto="growth">${ar ? 'الأهداف ←' : 'Goals →'}</button>
        </div>
      </div>
      <div class="p610-mini-stats" style="margin-bottom:${topGoals.length || upcomingMs.length ? '10px' : '0'}">
        <div><small>${ar ? 'عادات اليوم' : 'Today Habits'}</small><strong dir="ltr">${hs.todayDone}/${hs.activeCount}</strong></div>
        <div><small>${ar ? 'أفضل سلسلة' : 'Top Streak'}</small><strong dir="ltr">🔥 ${gm.curBestStreak}</strong></div>
        <div><small>${ar ? 'نمو الأسبوع' : 'Weekly Rate'}</small><strong dir="ltr" style="color:var(--primary)">${hs.avgWeekly}%</strong></div>
        <div><small>${ar ? 'الأهداف النشطة' : 'Active Goals'}</small><strong>${gm.activeGoals}</strong></div>
      </div>
      ${topGoals.length ? `<div class="list-stack" style="margin-bottom:8px">${topGoals.map((g) => {
        const p = computeGoalProgress(state, g);
        return `<div class="cat-bar-row"><div class="cat-bar-head"><small>🎯 ${esc(g.title)}</small><small dir="ltr">${p.pct}%</small></div><div class="progress-bar"><div class="progress-fill fill-emerald" style="width:${p.pct}%"></div></div></div>`;
      }).join('')}</div>` : ''}
      ${upcomingMs.length ? `<small class="subtitle" style="display:block">🏁 ${ar ? 'المرحلة القادمة:' : 'Next milestone:'} <strong>${esc(upcomingMs[0].m.title)}</strong> (${esc(upcomingMs[0].gTitle)})</small>` : ''}
      ${recentAch ? `<small class="subtitle" style="display:block;margin-top:4px">${recentAch.icon} ${ar ? 'أحدث وسام:' : 'Recent badge:'} <strong>${esc(ar ? recentAch.ar : recentAch.en)}</strong></small>` : ''}
    </div>`;
  }

  // ---------- Modals ----------
  function openHabitModal(state, ar, habitId = null) {
    ensureState(state);
    let modal = document.getElementById('gr-habit-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'gr-habit-modal';
      modal.className = 'modal-backdrop hidden';
      modal.innerHTML = `<div class="modal" role="dialog" aria-modal="true">
        <div class="modal-header"><h3 id="gr-hm-head"></h3><button type="button" class="icon-btn" id="gr-hm-close" aria-label="Close">✕</button></div>
        <form id="gr-hm-form" class="modal-body expense-form">
          <input type="hidden" id="gr-hm-id" />
          <label class="field"><span>${ar ? 'اسم العادة' : 'Habit Name'}</span><input type="text" id="gr-hm-name" required /></label>
          <label class="field"><span>${ar ? 'الوصف' : 'Description'}</span><input type="text" id="gr-hm-desc" /></label>
          <div class="form-row-3">
            <label class="field"><span>${ar ? 'الأيقونة' : 'Icon'}</span><input type="text" id="gr-hm-emoji" value="⭐" maxlength="4" /></label>
            <label class="field"><span>${ar ? 'اللون' : 'Color'}</span><input type="color" id="gr-hm-color" value="#35C9A5" /></label>
            <label class="field"><span>${ar ? 'التصنيف' : 'Category'}</span><select id="gr-hm-cat">${GOAL_CATS.map((c) => `<option value="${c.id}">${c.icon} ${ar ? c.ar : c.en}</option>`).join('')}</select></label>
          </div>
          <div class="form-row-2">
            <label class="field"><span>${ar ? 'النوع' : 'Type'}</span><select id="gr-hm-type"><option value="completion">${ar ? 'إنجاز بسيط' : 'Completion'}</option><option value="numeric">${ar ? 'رقمية (هدف/وحدة)' : 'Numeric target'}</option><option value="negative">${ar ? 'تجنّب عادة سلبية' : 'Negative (avoid)'}</option></select></label>
            <label class="field"><span>${ar ? 'التكرار' : 'Frequency'}</span><select id="gr-hm-freq"><option value="daily">${ar ? 'يومية' : 'Daily'}</option><option value="weekly">${ar ? 'أسبوعية' : 'Weekly'}</option><option value="weekdays">${ar ? 'أيام محددة' : 'Specific weekdays'}</option></select></label>
          </div>
          <div class="form-row-2">
            <label class="field"><span>${ar ? 'الهدف الرقمي' : 'Target value'}</span><input type="number" id="gr-hm-target" min="1" value="1" /></label>
            <label class="field"><span>${ar ? 'الوحدة (دقيقة/صفحة...)' : 'Unit'}</span><input type="text" id="gr-hm-unit" placeholder="${ar ? 'دقيقة / صفحة' : 'min / pages'}" /></label>
          </div>
          <div class="form-row-3">
            <label class="field"><span>${ar ? 'تاريخ البداية' : 'Start Date'}</span><input type="date" id="gr-hm-start" /></label>
            <label class="field"><span>${ar ? 'تاريخ النهاية (اختياري)' : 'End Date'}</span><input type="date" id="gr-hm-end" /></label>
            <label class="field"><span>${ar ? 'تذكير' : 'Reminder'}</span><input type="time" id="gr-hm-rem" /></label>
          </div>
          <div id="gr-hm-days-wrap" class="hidden">
            <small class="subtitle">${ar ? 'اختر أيام الأسبوع:' : 'Pick weekdays:'}</small>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">${(ar ? WEEKDAY_LABELS_AR : WEEKDAY_LABELS_EN).map((lbl, i) => `<label class="pill" style="cursor:pointer"><input type="checkbox" class="gr-hm-dow" value="${i}" /> ${lbl}</label>`).join('')}</div>
          </div>
          <button type="submit" class="btn btn-primary">💾 ${ar ? 'حفظ العادة (السجل القديم محفوظ)' : 'Save Habit (history preserved)'}</button>
        </form>
      </div>`;
      document.body.appendChild(modal);
      modal.addEventListener('click', (e) => { if (e.target === modal || e.target.closest('#gr-hm-close')) modal.classList.add('hidden'); });
    }
    const ex = habitId ? state.habits.find((h) => h.id === habitId) : null;
    document.getElementById('gr-hm-head').textContent = ex ? (ar ? '✏️ تعديل العادة' : '✏️ Edit Habit') : (ar ? '+ عادة متقدمة جديدة' : '+ New Advanced Habit');
    document.getElementById('gr-hm-id').value = ex ? ex.id : '';
    document.getElementById('gr-hm-name').value = ex ? (ex.name || '') : '';
    document.getElementById('gr-hm-desc').value = ex ? (ex.description || '') : '';
    document.getElementById('gr-hm-emoji').value = ex ? (ex.emoji || '⭐') : '⭐';
    document.getElementById('gr-hm-color').value = ex ? (ex.color || '#35C9A5') : '#35C9A5';
    document.getElementById('gr-hm-cat').value = ex ? (ex.category || 'personal') : 'personal';
    document.getElementById('gr-hm-type').value = ex ? (ex.type || 'completion') : 'completion';
    document.getElementById('gr-hm-freq').value = ex ? (ex.frequency || 'daily') : 'daily';
    document.getElementById('gr-hm-target').value = ex ? (ex.target || 1) : 1;
    document.getElementById('gr-hm-unit').value = ex ? (ex.unit || '') : '';
    document.getElementById('gr-hm-start').value = ex ? (ex.startDate || '') : todayISO();
    document.getElementById('gr-hm-end').value = ex ? (ex.endDate || '') : '';
    document.getElementById('gr-hm-rem').value = ex ? (ex.reminder || '') : '';
    document.getElementById('gr-hm-days-wrap').classList.toggle('hidden', !(ex && ex.frequency === 'weekdays'));
    document.querySelectorAll('.gr-hm-dow').forEach((cb) => {
      cb.checked = Boolean(ex && Array.isArray(ex.weekdays) && ex.weekdays.includes(Number(cb.value)));
    });
    modal.classList.remove('hidden');
  }

  function openGoalModal(state, ar, goalId = null) {
    ensureState(state);
    let modal = document.getElementById('gr-goal-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'gr-goal-modal';
      modal.className = 'modal-backdrop hidden';
      modal.innerHTML = `<div class="modal" role="dialog" aria-modal="true">
        <div class="modal-header"><h3 id="gr-gm-head"></h3><button type="button" class="icon-btn" id="gr-gm-close" aria-label="Close">✕</button></div>
        <form id="gr-gm-form" class="modal-body expense-form">
          <input type="hidden" id="gr-gm-id" />
          <label class="field"><span>${ar ? 'عنوان الهدف الشخصي' : 'Goal Title'}</span><input type="text" id="gr-gm-title" required placeholder="${ar ? 'تحسين اللغة الإنجليزية / قراءة 12 كتاباً...' : 'Improve English / Read 12 books...'}" /></label>
          <label class="field"><span>${ar ? 'الوصف' : 'Description'}</span><textarea id="gr-gm-desc" rows="2"></textarea></label>
          <div class="form-row-2">
            <label class="field"><span>${ar ? 'التصنيف' : 'Category'}</span><select id="gr-gm-cat">${GOAL_CATS.map((c) => `<option value="${c.id}">${c.icon} ${ar ? c.ar : c.en}</option>`).join('')}</select></label>
            <label class="field"><span>${ar ? 'الأولوية' : 'Priority'}</span><select id="gr-gm-prio"><option value="critical">${ar ? '🔴 حرج' : 'Critical'}</option><option value="high">${ar ? '🟠 عالية' : 'High'}</option><option value="medium" selected>${ar ? '🟡 متوسطة' : 'Medium'}</option><option value="low">${ar ? '🟢 منخفضة' : 'Low'}</option></select></label>
          </div>
          <div class="form-row-3">
            <label class="field"><span>${ar ? 'الحالة' : 'Status'}</span><select id="gr-gm-status"><option value="active">${ar ? 'نشط' : 'Active'}</option><option value="upcoming">${ar ? 'قادم' : 'Upcoming'}</option><option value="completed">${ar ? 'مكتمل' : 'Completed'}</option><option value="archived">${ar ? 'مؤرشف' : 'Archived'}</option></select></label>
            <label class="field"><span>${ar ? 'تاريخ البداية' : 'Start Date'}</span><input type="date" id="gr-gm-start" /></label>
            <label class="field"><span>${ar ? 'تاريخ الهدف' : 'Target Date'}</span><input type="date" id="gr-gm-due" /></label>
          </div>
          <label class="field"><span>${ar ? 'معيار النجاح' : 'Success Criteria'}</span><input type="text" id="gr-gm-criteria" /></label>
          <label class="field"><span>${ar ? 'ملاحظات' : 'Notes'}</span><textarea id="gr-gm-notes" rows="2"></textarea></label>
          <button type="submit" class="btn btn-primary">💾 ${ar ? 'حفظ الهدف' : 'Save Goal'}</button>
        </form>
      </div>`;
      document.body.appendChild(modal);
      modal.addEventListener('click', (e) => { if (e.target === modal || e.target.closest('#gr-gm-close')) modal.classList.add('hidden'); });
    }
    const ex = goalId ? state.personalGoals.find((g) => g.id === goalId) : null;
    document.getElementById('gr-gm-head').textContent = ex ? (ar ? '✏️ تعديل الهدف' : '✏️ Edit Goal') : (ar ? '+ هدف شخصي جديد' : '+ New Personal Goal');
    document.getElementById('gr-gm-id').value = ex ? ex.id : '';
    document.getElementById('gr-gm-title').value = ex ? (ex.title || '') : '';
    document.getElementById('gr-gm-desc').value = ex ? (ex.description || '') : '';
    document.getElementById('gr-gm-cat').value = ex ? (ex.category || 'personal') : 'personal';
    document.getElementById('gr-gm-prio').value = ex ? (ex.priority || 'medium') : 'medium';
    document.getElementById('gr-gm-status').value = ex ? (ex.status || 'active') : 'active';
    document.getElementById('gr-gm-start').value = ex ? (ex.startDate || '') : todayISO();
    document.getElementById('gr-gm-due').value = ex ? (ex.targetDate || '') : addDaysISO(todayISO(), 60);
    document.getElementById('gr-gm-criteria').value = ex ? (ex.successCriteria || '') : '';
    document.getElementById('gr-gm-notes').value = ex ? (ex.notes || '') : '';
    modal.classList.remove('hidden');
  }

  // ---------- Event Binding ----------
  function bindEvents(ctx) {
    const { getState, save, renderAll, toast, ar, onAwardGold } = ctx;

    document.addEventListener('change', (e) => {
      const t = e.target;
      if (t.id === 'gr-hm-freq') {
        document.getElementById('gr-hm-days-wrap')?.classList.toggle('hidden', t.value !== 'weekdays');
      } else if (t.dataset.grHcontrib) {
        const [gid, hid] = t.dataset.grHcontrib.split('|');
        const st = getState(); ensureState(st);
        const g = st.personalGoals.find((x) => x.id === gid);
        if (g) {
          g.habitProgressIds = t.checked
            ? [...new Set([...(g.habitProgressIds || []), hid])]
            : (g.habitProgressIds || []).filter((x) => x !== hid);
          save(); renderAll();
        }
      } else if (t.dataset.grHval) {
        const st = getState(); ensureState(st);
        const h = st.habits.find((x) => x.id === t.dataset.grHval);
        if (h) {
          const td = todayISO();
          const val = Math.max(0, Number(t.value) || 0);
          h.values = h.values || {};
          h.values[td] = val;
          if (val >= (Number(h.target) || 1)) {
            if (!h.logs[td] && onAwardGold) onAwardGold(10);
            h.logs[td] = true;
          } else {
            delete h.logs[td];
          }
          save(); renderAll();
        }
      }
    });

    document.addEventListener('click', (e) => {
      const st = getState(); ensureState(st);

      const htab = e.target.closest('[data-gr-htab]');
      if (htab) { habitTab = htab.dataset.grHtab; renderHabitsPanel({ state: st, ar: ar() }); return; }
      const gtab = e.target.closest('[data-gr-gtab]');
      if (gtab) { growthTab = gtab.dataset.grGtab; renderGrowthHub({ state: st, ar: ar() }); return; }
      const gf = e.target.closest('[data-gr-gfilter]');
      if (gf) { goalFilter = gf.dataset.grGfilter; renderGrowthHub({ state: st, ar: ar() }); return; }

      if (e.target.closest('#gr-new-habit-btn')) { openHabitModal(st, ar()); return; }
      if (e.target.closest('#gr-new-goal-btn')) { openGoalModal(st, ar()); return; }

      const he = e.target.closest('[data-gr-hedit]');
      if (he) { openHabitModal(st, ar(), he.dataset.grHedit); return; }
      const ha = e.target.closest('[data-gr-harch]');
      if (ha) {
        const h = st.habits.find((x) => x.id === ha.dataset.grHarch);
        if (h) {
          h.archived = !h.archived;
          save(); renderAll();
          toast(h.archived ? (ar() ? '📦 تم أرشفة العادة مع حفظ سجلها بالكامل' : '📦 Habit archived (logs preserved)') : (ar() ? '♻️ تمت استعادة العادة' : '♻️ Habit restored'));
        }
        return;
      }
      const htog = e.target.closest('[data-gr-htog]');
      if (htog) {
        const h = st.habits.find((x) => x.id === htog.dataset.grHtog);
        if (h) {
          const td = todayISO();
          if (h.logs[td]) {
            delete h.logs[td];
          } else {
            h.logs[td] = true;
            if (h.type === 'numeric') {
              const cur = Number(h.values?.[td] || 0);
              h.values[td] = Math.max(cur, Number(h.target) || 1);
            }
            if (onAwardGold && !stateHasToggleAward(h, td)) onAwardGold(10);
          }
          save(); renderAll();
        }
        return;
      }

      const gexp = e.target.closest('[data-gr-gexp]');
      if (gexp) { expandedGoalId = expandedGoalId === gexp.dataset.grGexp ? null : gexp.dataset.grGexp; renderGrowthHub({ state: st, ar: ar() }); return; }
      const ged = e.target.closest('[data-gr-gedit]');
      if (ged) { openGoalModal(st, ar(), ged.dataset.grGedit); return; }
      const gdn = e.target.closest('[data-gr-gdone]');
      if (gdn) {
        const g = st.personalGoals.find((x) => x.id === gdn.dataset.grGdone);
        if (g) {
          g.status = 'completed';
          g.completedAt = todayISO();
          if (!st.growthAwards[`goal_${g.id}`] && onAwardGold) {
            st.growthAwards[`goal_${g.id}`] = new Date().toISOString();
            onAwardGold(40);
          }
          save(); renderAll();
          toast(ar() ? `🎉 مبروك إكمال الهدف: ${g.title}!` : `🎉 Goal completed: ${g.title}!`);
        }
        return;
      }

      const mt = e.target.closest('[data-gr-mtog]');
      if (mt) {
        const [gid, mid] = mt.dataset.grMtog.split('|');
        const g = st.personalGoals.find((x) => x.id === gid);
        const m = g && g.milestones.find((x) => x.id === mid);
        if (m) {
          m.done = !m.done;
          m.completedAt = m.done ? todayISO() : null;
          if (m.done && !st.growthAwards[`ms_${m.id}`] && onAwardGold) {
            st.growthAwards[`ms_${m.id}`] = new Date().toISOString();
            onAwardGold(15);
          }
          save(); renderAll();
        }
        return;
      }
      const mm = e.target.closest('[data-gr-mmove]');
      if (mm) {
        const [gid, mid, dirStr] = mm.dataset.grMmove.split('|');
        const g = st.personalGoals.find((x) => x.id === gid);
        if (g) {
          const i = g.milestones.findIndex((x) => x.id === mid);
          const j = i + Number(dirStr);
          if (i >= 0 && j >= 0 && j < g.milestones.length) {
            [g.milestones[i], g.milestones[j]] = [g.milestones[j], g.milestones[i]];
            save(); renderGrowthHub({ state: st, ar: ar() });
          }
        }
        return;
      }
      const md = e.target.closest('[data-gr-mdel]');
      if (md) {
        const [gid, mid] = md.dataset.grMdel.split('|');
        const g = st.personalGoals.find((x) => x.id === gid);
        if (g) { g.milestones = g.milestones.filter((x) => x.id !== mid); save(); renderAll(); }
        return;
      }
      const lt = e.target.closest('[data-gr-link-task]');
      if (lt) {
        const gid = lt.dataset.grLinkTask;
        const tid = document.getElementById(`gr-lt-${gid}`)?.value;
        const g = st.personalGoals.find((x) => x.id === gid);
        if (g && tid) {
          g.linkedTaskIds = [...new Set([...(g.linkedTaskIds || []), tid])];
          save(); renderAll();
        }
        return;
      }
      const ult = e.target.closest('[data-gr-unlink-task]');
      if (ult) {
        const [gid, tid] = ult.dataset.grUnlinkTask.split('|');
        const g = st.personalGoals.find((x) => x.id === gid);
        if (g) { g.linkedTaskIds = (g.linkedTaskIds || []).filter((x) => x !== tid); save(); renderAll(); }
        return;
      }
      const lh = e.target.closest('[data-gr-link-habit]');
      if (lh) {
        const gid = lh.dataset.grLinkHabit;
        const hid = document.getElementById(`gr-lh-${gid}`)?.value;
        const g = st.personalGoals.find((x) => x.id === gid);
        if (g && hid) {
          g.linkedHabitIds = [...new Set([...(g.linkedHabitIds || []), hid])];
          save(); renderAll();
        }
        return;
      }
      const ulh = e.target.closest('[data-gr-unlink-habit]');
      if (ulh) {
        const [gid, hid] = ulh.dataset.grUnlinkHabit.split('|');
        const g = st.personalGoals.find((x) => x.id === gid);
        if (g) {
          g.linkedHabitIds = (g.linkedHabitIds || []).filter((x) => x !== hid);
          g.habitProgressIds = (g.habitProgressIds || []).filter((x) => x !== hid);
          save(); renderAll();
        }
      }
    });

    document.addEventListener('submit', (e) => {
      const f = e.target;
      if (!f) return;
      const st = getState(); ensureState(st);

      if (f.id === 'gr-hm-form') {
        e.preventDefault();
        const id = document.getElementById('gr-hm-id').value;
        const freq = document.getElementById('gr-hm-freq').value;
        const weekdays = freq === 'weekdays' ? Array.from(document.querySelectorAll('.gr-hm-dow:checked')).map((c) => Number(c.value)) : [];
        const payload = {
          name: document.getElementById('gr-hm-name').value.trim(),
          description: document.getElementById('gr-hm-desc').value.trim(),
          emoji: document.getElementById('gr-hm-emoji').value.trim() || '⭐',
          color: document.getElementById('gr-hm-color').value || '#35C9A5',
          category: document.getElementById('gr-hm-cat').value,
          type: document.getElementById('gr-hm-type').value,
          frequency: freq,
          weekdays,
          target: Math.max(1, Number(document.getElementById('gr-hm-target').value) || 1),
          unit: document.getElementById('gr-hm-unit').value.trim(),
          startDate: document.getElementById('gr-hm-start').value,
          endDate: document.getElementById('gr-hm-end').value,
          reminder: document.getElementById('gr-hm-rem').value,
        };
        if (id) {
          const ex = st.habits.find((h) => h.id === id);
          if (ex) {
            // Strictly preserve ex.logs and ex.values!
            Object.assign(ex, payload);
          }
        } else {
          st.habits.push({ id: uid('hab'), ...payload, logs: {}, values: {}, archived: false });
        }
        document.getElementById('gr-habit-modal')?.classList.add('hidden');
        save(); renderAll();
        toast(ar() ? '💾 تم حفظ العادة مع الحفاظ على سجلها' : '💾 Habit saved (history preserved)');
      } else if (f.id === 'gr-gm-form') {
        e.preventDefault();
        const id = document.getElementById('gr-gm-id').value;
        const status = document.getElementById('gr-gm-status').value;
        const payload = {
          title: document.getElementById('gr-gm-title').value.trim(),
          description: document.getElementById('gr-gm-desc').value.trim(),
          category: document.getElementById('gr-gm-cat').value,
          priority: document.getElementById('gr-gm-prio').value,
          status,
          startDate: document.getElementById('gr-gm-start').value,
          targetDate: document.getElementById('gr-gm-due').value,
          successCriteria: document.getElementById('gr-gm-criteria').value.trim(),
          notes: document.getElementById('gr-gm-notes').value.trim(),
          completedAt: status === 'completed' ? todayISO() : null,
        };
        if (id) {
          const ex = st.personalGoals.find((g) => g.id === id);
          if (ex) Object.assign(ex, payload);
        } else {
          const g = { id: uid('goal'), ...payload, milestones: [], linkedTaskIds: [], linkedHabitIds: [], habitProgressIds: [] };
          st.personalGoals.unshift(g);
          expandedGoalId = g.id;
          goalFilter = status;
        }
        document.getElementById('gr-goal-modal')?.classList.add('hidden');
        save(); renderAll();
        toast(ar() ? '🎯 تم حفظ الهدف الشخصي' : '🎯 Personal goal saved');
      } else if (f.classList.contains('gr-ms-form')) {
        e.preventDefault();
        const gid = f.dataset.goalId;
        const g = st.personalGoals.find((x) => x.id === gid);
        if (!g) return;
        const title = f.elements.title.value.trim();
        const dueDate = f.elements.dueDate.value || '';
        const taskId = f.elements.taskId.value || '';
        if (!title) return;
        g.milestones.push({
          id: uid('ms'),
          title,
          dueDate,
          done: false,
          completedAt: null,
          taskIds: taskId ? [taskId] : [],
        });
        if (taskId && !g.linkedTaskIds.includes(taskId)) g.linkedTaskIds.push(taskId);
        save(); renderAll();
      } else if (f.id === 'gr-review-form') {
        e.preventDefault();
        const kind = f.dataset.kind || 'weekly';
        const reflection = document.getElementById('gr-review-text')?.value.trim();
        if (!reflection) return;
        const snap = computeReviewData(st, kind === 'monthly' ? 30 : 7);
        st.growthReviews.unshift({
          id: uid('rev'),
          kind,
          rangeLabel: `${snap.start} → ${snap.end}`,
          reflection,
          snapshot: snap,
          createdAt: new Date().toISOString(),
        });
        growthTab = 'reviews';
        save(); renderAll();
        toast(ar() ? '💾 تم حفظ المراجعة الشخصية في الأرشيف' : '💾 Review saved to archive');
      }
    });
  }

  function stateHasToggleAward(h, iso) {
    h._awardedDays = h._awardedDays || {};
    if (h._awardedDays[iso]) return true;
    h._awardedDays[iso] = true;
    return false;
  }

  return {
    GOAL_CATS,
    ensureState,
    isHabitScheduledOn,
    computeHabitStats,
    computeHabitSummary,
    computeGoalProgress,
    syncTaskToGoals,
    getGrowthMetrics,
    checkAndAwardNewBadges,
    computeInsights,
    computeReviewData,
    renderHabitsPanel,
    renderGrowthHub,
    renderOverviewWidget,
    openHabitModal,
    openGoalModal,
    bindEvents,
  };
})();
