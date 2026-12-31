/* Phase 3 — Smart Productivity Engine for Step to Grow (Qadam / قَدَم)
 * - Task Management 2.0: Critical/High/Medium/Low, description, category, startDate, due, estMin, actualMin, notes
 * - Extra Task Views: Calendar View & Priority View (alongside existing List & Kanban)
 * - Intelligent Daily Planner: timeBlocks (start/end/taskId/done), Daily & Weekly view, Smart Scheduler with Approve/Reject
 * - Two-Way Task <-> Time Block Sync (NO duplicate tasks, NO circular updates!)
 * - Real-Data Productivity Analytics: Daily/Weekly completion %, Planned vs Actual time, Overdue, Category bars, 7d SVG trend
 */
window.STG_PROD = (() => {
  'use strict';

  const PRIO_RANK = { critical: 0, high: 1, medium: 2, low: 3 };
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const uid = () => 'blk_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const tuid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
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
  const toMins = (hhmm) => {
    const [h, m] = String(hhmm || '09:00').split(':').map(Number);
    return (Number.isFinite(h) ? h : 9) * 60 + (Number.isFinite(m) ? m : 0);
  };
  const fromMins = (total) => {
    const c = Math.max(0, Math.min(23 * 60 + 59, Math.round(total)));
    return `${String(Math.floor(c / 60)).padStart(2, '0')}:${String(c % 60).padStart(2, '0')}`;
  };

  let extraTaskView = 'calendar'; // default visible: 'calendar' | 'priority' | 'analytics' | 'none'
  let plannerView = 'daily'; // 'daily' | 'weekly'
  let pendingSuggestions = [];
  let syncGuard = false;
  let calOffset = 0;
  let editingBlockId = null;
  let activeTimerTaskId = null;
  let activeTimerStartTs = 0;

  function ensureState(state) {
    if (!Array.isArray(state.tasks)) state.tasks = [];
    if (!Array.isArray(state.timeBlocks)) state.timeBlocks = [];
    return state;
  }

  function prioLabel(p, ar) {
    const map = {
      critical: ar ? '🔴 حرج' : '🔴 Critical',
      high: ar ? '🟠 عالية' : '🟠 High',
      medium: ar ? '🟡 متوسطة' : '🟡 Medium',
      low: ar ? '🟢 منخفضة' : '🟢 Low',
    };
    return map[p] || map.medium;
  }

  // ---------- Two-Way Synchronization (Circular-Update Safe) ----------
  function syncFromTask(state, taskId) {
    if (syncGuard || !taskId) return;
    ensureState(state);
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;
    syncGuard = true;
    try {
      const isDone = Boolean(task.done);
      task.status = isDone ? 'done' : (task.status === 'doing' ? 'doing' : 'todo');
      task.completedAt = isDone ? (task.completedAt || new Date().toISOString()) : null;
      state.timeBlocks.forEach((b) => {
        if (b.taskId === taskId) {
          b.done = isDone;
          b.title = task.title;
        }
      });
    } finally {
      syncGuard = false;
    }
  }

  function syncFromBlock(state, blockId) {
    if (syncGuard || !blockId) return;
    ensureState(state);
    const blk = state.timeBlocks.find((b) => b.id === blockId);
    if (!blk || !blk.taskId) return;
    const task = state.tasks.find((t) => t.id === blk.taskId);
    if (!task) return;
    syncGuard = true;
    try {
      task.done = Boolean(blk.done);
      task.status = blk.done ? 'done' : 'todo';
      task.completedAt = blk.done ? (task.completedAt || new Date().toISOString()) : null;
      // Keep sibling blocks linked to same task consistent
      state.timeBlocks.forEach((other) => {
        if (other.id !== blk.id && other.taskId === task.id) other.done = Boolean(blk.done);
      });
      // Accumulate actual time if block completed and task has no recorded actualMin yet
      if (blk.done && !(Number(task.actualMin) > 0)) {
        const dur = Math.max(5, toMins(blk.end) - toMins(blk.start));
        task.actualMin = dur;
      }
    } finally {
      syncGuard = false;
    }
  }

  function linkTaskToBlock(state, taskId, dateIso, startHHMM, endHHMM) {
    ensureState(state);
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return { ok: false, error: 'task_not_found' };
    // Avoid creating duplicate block for exact same task+date+start
    const exists = state.timeBlocks.find((b) => b.taskId === taskId && b.date === dateIso && b.start === startHHMM);
    if (exists) return { ok: true, block: exists, duplicate: true };
    const dur = Math.max(15, Number(task.estMin) || 45);
    const start = startHHMM || '09:00';
    const end = endHHMM || fromMins(toMins(start) + dur);
    const blk = {
      id: uid(),
      date: dateIso || todayISO(),
      start,
      end,
      title: task.title,
      taskId: task.id,
      done: Boolean(task.done),
      category: task.category || task.tag || 'general',
      notes: task.description || '',
    };
    state.timeBlocks.push(blk);
    return { ok: true, block: blk };
  }

  // ---------- Smart Scheduling Assistant (Proposes — Never Auto-Mutates!) ----------
  function suggestDailyPlan(state, dateIso) {
    ensureState(state);
    const target = dateIso || todayISO();
    const existing = state.timeBlocks
      .filter((b) => b.date === target)
      .map((b) => ({ s: toMins(b.start), e: toMins(b.end), taskId: b.taskId }));
    // Also respect legacy hourly entries in state.schedule[target][hour] so we NEVER collide with them!
    const legacyDay = (state.schedule && state.schedule[target]) || {};
    for (let h = 6; h <= 23; h++) {
      if (String(legacyDay[h] || '').trim()) {
        existing.push({ s: h * 60, e: (h + 1) * 60, taskId: null });
      }
    }
    existing.sort((a, b) => a.s - b.s);
    const alreadyLinked = new Set(existing.map((x) => x.taskId).filter(Boolean));

    const candidates = state.tasks
      .filter((t) => !t.done && !alreadyLinked.has(t.id))
      .sort((a, b) => {
        const pa = PRIO_RANK[a.priority] ?? 2;
        const pb = PRIO_RANK[b.priority] ?? 2;
        if (pa !== pb) return pa - pb;
        return String(a.due || '9999').localeCompare(String(b.due || '9999'));
      })
      .slice(0, 6);

    const dayStart = 8 * 60;
    const dayEnd = 22 * 60;
    const freeSlots = [];
    let cursor = dayStart;
    existing.forEach((b) => {
      if (b.s > cursor) freeSlots.push({ s: cursor, e: Math.min(dayEnd, b.s) });
      cursor = Math.max(cursor, b.e + 10); // 10m buffer
    });
    if (cursor < dayEnd) freeSlots.push({ s: cursor, e: dayEnd });

    const out = [];
    candidates.forEach((task) => {
      const need = Math.max(15, Math.min(180, Number(task.estMin) || 45));
      for (const slot of freeSlots) {
        if (slot.e - slot.s >= need) {
          out.push({
            sugId: 'sug_' + tuid(),
            date: target,
            start: fromMins(slot.s),
            end: fromMins(slot.s + need),
            title: task.title,
            taskId: task.id,
            priority: task.priority || 'medium',
            category: task.category || task.tag || 'general',
            estMin: need,
          });
          slot.s += need + 10;
          break;
        }
      }
    });
    pendingSuggestions = out;
    return out;
  }

  // ---------- Real-Data Productivity Analytics ----------
  function computeAnalytics(state) {
    ensureState(state);
    const td = todayISO();
    const tasks = state.tasks;
    const total = tasks.length;
    const done = tasks.filter((t) => t.done).length;
    const overdue = tasks.filter((t) => !t.done && t.due && t.due < td).length;
    const todayTasks = tasks.filter((t) => t.due === td);
    const todayDone = todayTasks.filter((t) => t.done).length;
    const dailyRate = todayTasks.length ? Math.round((todayDone / todayTasks.length) * 100) : (done ? 100 : 0);

    const last7 = Array.from({ length: 7 }, (_, i) => addDaysISO(td, i - 6));
    const l7Set = new Set(last7);
    const weekTasks = tasks.filter((t) => (t.due && l7Set.has(t.due)) || (t.completedAt && l7Set.has(t.completedAt.slice(0, 10))));
    const weekDone = weekTasks.filter((t) => t.done).length;
    const weeklyRate = weekTasks.length ? Math.round((weekDone / weekTasks.length) * 100) : (total ? Math.round((done / total) * 100) : 0);

    const plannedMin = tasks.reduce((s, t) => s + (Number(t.estMin) || 0), 0);
    const actualMin = tasks.reduce((s, t) => s + (Number(t.actualMin) || 0), 0);

    // Category breakdown
    const catMap = {};
    tasks.forEach((t) => {
      const k = (t.category || t.tag || 'general').trim() || 'general';
      catMap[k] = catMap[k] || { total: 0, done: 0 };
      catMap[k].total++;
      if (t.done) catMap[k].done++;
    });
    const categories = Object.entries(catMap)
      .map(([name, v]) => ({ name, ...v, pct: Math.round((v.done / Math.max(1, v.total)) * 100) }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 6);

    // 7-day completion trend
    const trend = last7.map((iso) => {
      const count = tasks.filter((t) => t.done && (t.completedAt ? t.completedAt.slice(0, 10) === iso : t.due === iso)).length;
      return { iso, label: iso.slice(5), count };
    });

    return { total, done, overdue, dailyRate, weeklyRate, plannedMin, actualMin, categories, trend };
  }

  function renderAnalyticsHTML(state, ar) {
    const a = computeAnalytics(state);
    const maxC = Math.max(1, ...a.trend.map((x) => x.count));
    const W = 480, H = 120, bw = 42, gap = 22;
    const bars = a.trend.map((d, i) => {
      const h = Math.round((d.count / maxC) * 76);
      const x = 18 + i * (bw + gap);
      const y = 92 - h;
      return `<rect x="${x}" y="${y}" width="${bw}" height="${Math.max(3, h)}" rx="6" fill="var(--primary)" fill-opacity="${d.count ? 0.9 : 0.25}"/>
        <text x="${x + bw / 2}" y="${y - 5}" text-anchor="middle" fill="var(--text)" font-size="10.5" font-weight="700">${d.count}</text>
        <text x="${x + bw / 2}" y="110" text-anchor="middle" fill="var(--text-muted)" font-size="10">${d.label}</text>`;
    }).join('');
    const maxMin = Math.max(1, a.plannedMin, a.actualMin);
    const diffMin = a.actualMin - a.plannedMin;
    const accPct = a.plannedMin > 0 ? Math.round((a.actualMin / a.plannedMin) * 100) : 0;
    const accLabel = a.plannedMin === 0 ? '—' : (diffMin === 0 ? (ar ? '🎯 مطابق تماماً' : '🎯 Exact') : diffMin > 0 ? (ar ? `⚠️ أطول بـ ${diffMin} د` : `⚠️ +${diffMin}m over`) : (ar ? `✅ أسرع بـ ${Math.abs(diffMin)} د` : `✅ ${Math.abs(diffMin)}m saved`));
    const prioCounts = ['critical', 'high', 'medium', 'low'].map((p) => {
      const grp = state.tasks.filter((t) => (t.priority || 'medium') === p);
      return { p, total: grp.length, done: grp.filter((t) => t.done).length };
    });
    const focusToday = (state.pomoStats?.byDate?.[todayISO()]?.minutes) || 0;

    return `
      <div class="p610-mini-stats" style="margin-bottom:12px">
        <div><small>${ar ? 'إنجاز اليوم' : 'Daily Rate'}</small><strong style="color:var(--emerald)">${a.dailyRate}%</strong></div>
        <div><small>${ar ? 'إنجاز الأسبوع' : 'Weekly Rate'}</small><strong style="color:var(--primary)">${a.weeklyRate}%</strong></div>
        <div><small>${ar ? 'مهام مكتملة' : 'Completed'}</small><strong dir="ltr">${a.done} / ${a.total}</strong></div>
        <div><small>${ar ? 'مهام متأخرة' : 'Overdue'}</small><strong style="color:${a.overdue ? 'var(--rose)' : 'var(--emerald)'}">${a.overdue}</strong></div>
        <div><small>${ar ? 'دقة التخطيط' : 'Time Accuracy'}</small><strong dir="ltr">${a.plannedMin ? `${accPct}%` : '—'}</strong></div>
        <div><small>${ar ? 'تركيز اليوم' : 'Focus Today'}</small><strong dir="ltr">${(focusToday / 60).toFixed(1)} h</strong></div>
      </div>
      <div class="grid-2">
        <div>
          <h4 style="margin-bottom:6px">📈 ${ar ? 'اتجاه الإنجاز (آخر 7 أيام)' : '7-Day Completion Trend'}</h4>
          <svg class="bar-chart-svg" viewBox="0 0 ${W} ${H}">${bars}</svg>
          <h4 style="margin:10px 0 6px">🚦 ${ar ? 'توزيع المهام حسب الأولوية' : 'By Priority'}</h4>
          <div class="cat-legend">${prioCounts.map((pc) => {
            const pct = pc.total ? Math.round((pc.done / pc.total) * 100) : 0;
            return `<div class="cat-bar-row"><div class="cat-bar-head"><span>${prioLabel(pc.p, ar)}</span><small dir="ltr">${pc.done}/${pc.total} (${pct}%)</small></div><div class="progress-bar"><div class="progress-fill ${pc.p === 'critical' ? 'fill-rose' : pc.p === 'high' ? 'fill-amber' : 'fill-emerald'}" style="width:${pct}%"></div></div></div>`;
          }).join('')}</div>
        </div>
        <div>
          <div class="cat-bar-head" style="margin-bottom:6px"><h4>⏱️ ${ar ? 'الوقت المخطط مقابل الفعلي' : 'Planned vs Actual Time'}</h4><small class="tag-emerald">${accLabel}</small></div>
          <div class="cat-bar-row" style="margin-bottom:8px">
            <div class="cat-bar-head"><span>${ar ? 'مخطط (Estimated)' : 'Planned'}</span><strong dir="ltr">${(a.plannedMin / 60).toFixed(1)} h (${a.plannedMin}m)</strong></div>
            <div class="progress-bar"><div class="progress-fill fill-indigo" style="width:${Math.round((a.plannedMin / maxMin) * 100)}%"></div></div>
          </div>
          <div class="cat-bar-row" style="margin-bottom:10px">
            <div class="cat-bar-head"><span>${ar ? 'فعلي (Actual)' : 'Actual'}</span><strong dir="ltr">${(a.actualMin / 60).toFixed(1)} h (${a.actualMin}m)</strong></div>
            <div class="progress-bar"><div class="progress-fill fill-emerald" style="width:${Math.round((a.actualMin / maxMin) * 100)}%"></div></div>
          </div>
          <h4 style="margin-bottom:6px">🏷️ ${ar ? 'الإنتاجية حسب التصنيف' : 'By Category'}</h4>
          <div class="cat-legend">${a.categories.map((c) => `
            <div class="cat-bar-row"><div class="cat-bar-head"><span>${esc(c.name)}</span><small dir="ltr">${c.done}/${c.total} (${c.pct}%)</small></div>
            <div class="progress-bar"><div class="progress-fill fill-emerald" style="width:${c.pct}%"></div></div></div>`).join('') || `<small class="subtitle">—</small>`}</div>
        </div>
      </div>`;
  }

  // ---------- Tasks 2.0 Extra Views Panel (Calendar / Priority / Analytics) ----------
  function renderTasksExtrasPanel(ctx) {
    const el = document.getElementById('prod-tasks-panel');
    if (!el) return;
    const { state, ar } = ctx;
    ensureState(state);
    const td = todayISO();

    let body = '';
    if (extraTaskView === 'calendar') {
      const now = new Date();
      const base = new Date(now.getFullYear(), now.getMonth() + calOffset, 1);
      const yr = base.getFullYear(), mo = base.getMonth();
      const daysInMo = new Date(yr, mo + 1, 0).getDate();
      const firstDow = base.getDay();
      const mLabel = base.toLocaleDateString(ar ? 'ar-EG' : 'en-US', { month: 'long', year: 'numeric' });
      const wkNames = ar ? ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const wkHdr = wkNames.map((n) => `<div style="text-align:center;font-size:0.74rem;font-weight:700;color:var(--text-muted);padding:4px 0">${n}</div>`).join('');
      const cells = [];
      for (let i = 0; i < firstDow; i++) cells.push('<div class="prod-cal-cell empty"></div>');
      for (let d = 1; d <= daysInMo; d++) {
        const iso = `${yr}-${String(mo + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const items = state.tasks.filter((t) => t.due === iso);
        cells.push(`<div class="prod-cal-cell ${iso === td ? 'today' : ''}">
          <div class="prod-cal-num">${d}</div>
          ${items.slice(0, 2).map((t) => `<div class="prod-cal-pill ${t.done ? 'done' : t.priority || 'medium'}" title="${esc(t.title)}">${esc(t.title)}</div>`).join('')}
          ${items.length > 2 ? `<small class="subtitle">+${items.length - 2}</small>` : ''}
        </div>`);
      }
      body = `
        <div class="card-header" style="margin-bottom:8px">
          <strong>🗓️ ${esc(mLabel)}</strong>
          <div style="display:flex;gap:6px">
            <button type="button" class="icon-btn" id="prod-cal-prev" aria-label="Previous month">→</button>
            <button type="button" class="btn btn-soft btn-sm" id="prod-cal-today">${ar ? 'الشهر الحالي' : 'This month'}</button>
            <button type="button" class="icon-btn" id="prod-cal-next" aria-label="Next month">←</button>
          </div>
        </div>
        <div class="prod-cal-grid">${wkHdr}${cells.join('')}</div>`;
    } else if (extraTaskView === 'priority') {
      const groups = ['critical', 'high', 'medium', 'low'];
      body = `<div class="grid-2">${groups.map((g) => {
        const items = state.tasks.filter((t) => (t.priority || 'medium') === g && !t.done);
        return `<div class="okr-card">
          <div class="cat-bar-head" style="margin-bottom:6px"><strong>${prioLabel(g, ar)}</strong><span class="tag-emerald">${items.length}</span></div>
          <div class="list-stack">${items.map((t) => `<div class="bill-row">
            <span style="font-size:0.86rem">${esc(t.title)}${t.due ? ` <small class="subtitle">(${esc(t.due)})</small>` : ''}</span>
            <button type="button" class="btn btn-soft btn-sm" data-prod-schedule-task="${esc(t.id)}" title="${ar ? 'إسناد لجدول اليوم' : 'Schedule today'}">📅</button>
          </div>`).join('') || `<small class="subtitle">—</small>`}</div>
        </div>`;
      }).join('')}</div>`;
    } else if (extraTaskView === 'analytics') {
      body = renderAnalyticsHTML(state, ar);
    }

    el.innerHTML = `<div class="card" style="margin-top:14px">
      <div class="card-header" style="flex-wrap:wrap;gap:8px">
        <h3>⚡ ${ar ? 'محرّك المهام المتقدم والتحليلات' : 'Smart Tasks Views & Analytics'}</h3>
        <button type="button" class="btn btn-primary btn-sm" id="prod-open-task-modal">+ ${ar ? 'مهمة مفصّلة' : 'Detailed Task'}</button>
      </div>
      <div class="filter-pills" style="margin-bottom:${extraTaskView === 'none' ? '0' : '12px'}">
        <button type="button" class="pill ${extraTaskView === 'calendar' ? 'active' : ''}" data-prod-tview="calendar">🗓️ ${ar ? 'عرض التقويم' : 'Calendar View'}</button>
        <button type="button" class="pill ${extraTaskView === 'priority' ? 'active' : ''}" data-prod-tview="priority">🚦 ${ar ? 'عرض الأولوية' : 'Priority View'}</button>
        <button type="button" class="pill ${extraTaskView === 'analytics' ? 'active' : ''}" data-prod-tview="analytics">📊 ${ar ? 'تحليلات الإنتاجية' : 'Productivity Analytics'}</button>
        ${extraTaskView !== 'none' ? `<button type="button" class="pill" data-prod-tview="none">✕ ${ar ? 'طي' : 'Hide'}</button>` : ''}
      </div>
      ${body}
    </div>`;
  }

  // ---------- Intelligent Daily Planner Panel (inside view-schedule) ----------
  function renderPlannerPanel(ctx) {
    const el = document.getElementById('prod-planner-panel');
    if (!el) return;
    const { state, ar, dateIso } = ctx;
    ensureState(state);
    const dt = dateIso || document.getElementById('schedule-date')?.value || todayISO();
    const dayBlocks = state.timeBlocks.filter((b) => b.date === dt).sort((a, b) => a.start.localeCompare(b.start));
    const plannedMin = dayBlocks.reduce((s, b) => s + Math.max(0, toMins(b.end) - toMins(b.start)), 0);
    const doneMin = dayBlocks.filter((b) => b.done).reduce((s, b) => s + Math.max(0, toMins(b.end) - toMins(b.start)), 0);
    const availHrs = Math.max(0, 14 - plannedMin / 60).toFixed(1);
    const donePct = dayBlocks.length ? Math.round((dayBlocks.filter((b) => b.done).length / dayBlocks.length) * 100) : 0;
    const remainingTasks = state.tasks.filter((t) => !t.done && (!t.due || t.due <= dt)).length;
    const deadlines = state.tasks.filter((t) => !t.done && t.due && t.due >= dt && t.due <= addDaysISO(dt, 3)).length;
    const incompleteTasks = state.tasks.filter((t) => !t.done);

    let viewHTML = '';
    if (plannerView === 'daily') {
      viewHTML = `<div class="list-stack">${dayBlocks.map((b) => {
        const linkedTask = b.taskId ? state.tasks.find((t) => t.id === b.taskId) : null;
        return `<div class="bill-row prod-blk ${b.done ? 'paid' : ''}">
          <button type="button" class="task-check ${b.done ? 'checked' : ''}" data-prod-blk-tog="${esc(b.id)}" aria-label="Toggle complete">${b.done ? '✓' : ''}</button>
          <div style="flex:1;min-width:0;margin-inline-start:8px">
            <strong style="${b.done ? 'text-decoration:line-through;opacity:0.65' : ''}">${esc(b.title)}</strong>
            <div class="subtitle" style="font-size:0.76rem">
              <span dir="ltr">${esc(b.start)} – ${esc(b.end)}</span>
              ${linkedTask ? ` • <span class="tag-emerald">🔗 ${ar ? 'مرتبط بمهمة' : 'Linked'} (${prioLabel(linkedTask.priority || 'medium', ar)})</span>` : ''}
            </div>
          </div>
          <div style="display:flex;gap:5px;align-items:center">
            <input type="date" value="${esc(b.date)}" data-prod-blk-move="${esc(b.id)}" aria-label="Reschedule" style="width:auto;padding:4px 6px;font-size:0.75rem" />
            <button type="button" class="row-edit" data-prod-blk-edit="${esc(b.id)}" aria-label="Edit block" title="${ar ? 'تعديل' : 'Edit'}">✏️</button>
            <button type="button" class="row-del" data-prod-blk-del="${esc(b.id)}" aria-label="Delete block">🗑</button>
          </div>
        </div>`;
      }).join('') || `<div class="empty-state" style="padding:10px">${ar ? 'لا توجد كتل زمنية لهذا اليوم — أضف كتلة أو اضغط "اقترح خطة يومية ذكية".' : 'No time blocks yet — add one or run Smart Suggest.'}</div>`}</div>`;
    } else {
      const week = Array.from({ length: 7 }, (_, i) => addDaysISO(dt, i - 3));
      viewHTML = `<div class="prod-week-grid">${week.map((wIso) => {
        const wBlks = state.timeBlocks.filter((b) => b.date === wIso).sort((a, b) => a.start.localeCompare(b.start));
        return `<div class="okr-card ${wIso === todayISO() ? 'ov-sched-now' : ''}">
          <div class="cat-bar-head" style="margin-bottom:6px"><strong dir="ltr">${wIso.slice(5)}</strong><small>${wBlks.length}</small></div>
          <div class="list-stack">${wBlks.map((b) => `<div style="font-size:0.78rem;padding:4px 6px;border-radius:8px;background:var(--surface-2);${b.done ? 'opacity:0.55;text-decoration:line-through' : ''}">
            <small dir="ltr">${esc(b.start)}</small> ${esc(b.title)}
          </div>`).join('') || `<small class="subtitle">—</small>`}</div>
        </div>`;
      }).join('')}</div>`;
    }

    const sugHTML = pendingSuggestions.length ? `<div class="okr-card" style="margin-bottom:12px;border-color:var(--primary)">
      <div class="cat-bar-head" style="margin-bottom:8px;flex-wrap:wrap;gap:6px">
        <strong>✨ ${ar ? `اقتراحات الجدولة الذكية (${pendingSuggestions.length}) — راجع ووافق أو ارفض:` : `Smart Suggestions (${pendingSuggestions.length}) — review & approve:`}</strong>
        <div style="display:flex;gap:6px">
          <button type="button" class="btn btn-primary btn-sm" id="prod-sug-approve-all">✓ ${ar ? 'اعتماد الكل' : 'Approve All'}</button>
          <button type="button" class="btn btn-ghost btn-sm" id="prod-sug-clear">✕ ${ar ? 'إغلاق' : 'Dismiss'}</button>
        </div>
      </div>
      <div class="list-stack">${pendingSuggestions.map((sg) => `<div class="bill-row">
        <span><strong dir="ltr">${sg.start} – ${sg.end}</strong> • ${esc(sg.title)} <small class="subtitle">(${prioLabel(sg.priority, ar)} • ${sg.estMin}m • ${ar ? 'أول وقت فراغ' : 'first free slot'})</small></span>
        <span style="display:flex;gap:5px">
          <button type="button" class="btn btn-soft btn-sm" data-prod-sug-ok="${esc(sg.sugId)}">✓ ${ar ? 'اعتماد' : 'Approve'}</button>
          <button type="button" class="btn btn-ghost btn-sm" data-prod-sug-no="${esc(sg.sugId)}">✕ ${ar ? 'رفض' : 'Reject'}</button>
        </span>
      </div>`).join('')}</div>
    </div>` : '';

    el.innerHTML = `<div class="card" style="margin-top:14px">
      <div class="card-header" style="flex-wrap:wrap;gap:8px">
        <h3>🧠 ${ar ? 'المخطط اليومي الذكي (مرتبط بالمهام بدون تكرار)' : 'Intelligent Daily Planner (Task-Linked)'}</h3>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button type="button" class="pill ${plannerView === 'daily' ? 'active' : ''}" data-prod-pview="daily">${ar ? 'يومي' : 'Daily'}</button>
          <button type="button" class="pill ${plannerView === 'weekly' ? 'active' : ''}" data-prod-pview="weekly">${ar ? 'أسبوعي' : 'Weekly'}</button>
          <button type="button" class="btn btn-primary btn-sm" id="prod-smart-suggest">✨ ${ar ? 'اقترح خطة يومية ذكية' : 'Smart Suggest'}</button>
        </div>
      </div>

      <div class="p610-mini-stats" style="margin-bottom:10px">
        <div><small>${ar ? 'ساعات مخططة' : 'Planned'}</small><strong dir="ltr">${(plannedMin / 60).toFixed(1)} h</strong></div>
        <div><small>${ar ? 'ساعات منجزة' : 'Completed'}</small><strong dir="ltr" style="color:var(--emerald)">${(doneMin / 60).toFixed(1)} h</strong></div>
        <div><small>${ar ? 'مهام متبقية' : 'Remaining'}</small><strong>${remainingTasks}</strong></div>
        <div><small>${ar ? 'مواعيد قريبة (3 أيام)' : 'Deadlines'}</small><strong style="color:${deadlines ? 'var(--amber)' : 'var(--text)'}">${deadlines}</strong></div>
        <div><small>${ar ? 'الوقت المتاح' : 'Available'}</small><strong dir="ltr">${availHrs} h</strong></div>
        <div><small>${ar ? 'نسبة الإنجاز' : 'Completion'}</small><strong style="color:var(--primary)">${donePct}%</strong></div>
      </div>
      <div class="cat-bar-row" style="margin-bottom:12px">
        <div class="cat-bar-head"><small class="subtitle">${ar ? 'المخطط مقابل الفعلي اليوم' : 'Planned vs Actual today'}</small><small dir="ltr"><strong>${(doneMin / 60).toFixed(1)} h</strong> / ${(plannedMin / 60).toFixed(1)} h</small></div>
        <div class="progress-bar"><div class="progress-fill fill-emerald" style="width:${plannedMin > 0 ? Math.min(100, Math.round((doneMin / plannedMin) * 100)) : 0}%"></div></div>
      </div>

      ${sugHTML}

      <form id="prod-blk-form" class="form-row-3" style="margin-bottom:12px">
        <select id="prod-blk-task" aria-label="Link task">
          <option value="">${ar ? '— نشاط جديد أو اربط بمهمة —' : '— New activity or link task —'}</option>
          ${incompleteTasks.map((t) => `<option value="${esc(t.id)}">🔗 ${esc(t.title)} (${t.estMin || 30}m)</option>`).join('')}
        </select>
        <input type="text" id="prod-blk-title" placeholder="${ar ? 'عنوان النشاط (يُملأ تلقائياً عند الربط)...' : 'Activity title...'}" />
        <div style="display:flex;gap:6px">
          <input type="time" id="prod-blk-start" value="09:00" aria-label="Start time" style="flex:1" />
          <input type="time" id="prod-blk-end" value="10:00" aria-label="End time" style="flex:1" />
          <button type="submit" class="btn btn-primary btn-sm">+ ${ar ? 'إضافة' : 'Add'}</button>
        </div>
      </form>
      ${viewHTML}
    </div>`;
  }

  // ---------- Detailed Task Modal (Create / Edit with All Phase 3 Fields) ----------
  function openTaskModal(state, ar, taskId = null) {
    ensureState(state);
    let modal = document.getElementById('prod-task-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'prod-task-modal';
      modal.className = 'modal-backdrop';
      modal.innerHTML = `<div class="modal" role="dialog" aria-modal="true">
        <div class="modal-header"><h3 id="prod-tm-head"></h3><button type="button" class="icon-btn" id="prod-tm-close" aria-label="Close">✕</button></div>
        <form id="prod-tm-form" class="modal-body expense-form">
          <input type="hidden" id="prod-tm-id" />
          <label class="field"><span>${ar ? 'عنوان المهمة' : 'Title'}</span><input type="text" id="prod-tm-title" required /></label>
          <label class="field"><span>${ar ? 'الوصف' : 'Description'}</span><textarea id="prod-tm-desc" rows="2"></textarea></label>
          <div class="form-row-2">
            <label class="field"><span>${ar ? 'الأولوية' : 'Priority'}</span><select id="prod-tm-prio"><option value="critical">${prioLabel('critical', ar)}</option><option value="high">${prioLabel('high', ar)}</option><option value="medium" selected>${prioLabel('medium', ar)}</option><option value="low">${prioLabel('low', ar)}</option></select></label>
            <label class="field"><span>${ar ? 'التصنيف' : 'Category'}</span><input type="text" id="prod-tm-cat" placeholder="study / work / health..." /></label>
          </div>
          <div class="form-row-2">
            <label class="field"><span>${ar ? 'تاريخ البداية' : 'Start Date'}</span><input type="date" id="prod-tm-start" /></label>
            <label class="field"><span>${ar ? 'الموعد النهائي' : 'Due Date'}</span><input type="date" id="prod-tm-due" /></label>
          </div>
          <div class="form-row-2">
            <label class="field"><span>${ar ? 'المدة المقدرة (دقيقة)' : 'Estimated (min)'}</span><input type="number" id="prod-tm-est" min="5" max="960" value="30" /></label>
            <label class="field"><span>${ar ? 'الوقت الفعلي (دقيقة)' : 'Actual (min)'}</span><input type="number" id="prod-tm-act" min="0" max="960" value="0" /></label>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
            <button type="button" class="btn btn-soft btn-sm" id="prod-tm-add15">+15m ${ar ? 'وقت فعلي' : 'actual'}</button>
            <button type="button" class="btn btn-soft btn-sm" id="prod-tm-timer-btn">▶ ${ar ? 'بدء تتبع الوقت' : 'Start timer'}</button>
            <small class="subtitle" id="prod-tm-timer-lbl"></small>
          </div>
          <div class="form-row-2">
            <label class="field"><span>${ar ? 'الحالة' : 'Status'}</span><select id="prod-tm-status"><option value="todo">${ar ? 'للتنفيذ' : 'To Do'}</option><option value="doing">${ar ? 'قيد التنفيذ' : 'In Progress'}</option><option value="done">${ar ? 'مكتملة' : 'Completed'}</option></select></label>
            <label class="field"><span>${ar ? 'التكرار' : 'Repeat'}</span><select id="prod-tm-rep"><option value="none">${ar ? 'مرة واحدة' : 'Once'}</option><option value="daily">${ar ? 'يومياً' : 'Daily'}</option><option value="weekdays">${ar ? 'أيام العمل (أحد–خميس)' : 'Weekdays'}</option><option value="weekly">${ar ? 'أسبوعياً' : 'Weekly'}</option><option value="biweekly">${ar ? 'كل أسبوعين' : 'Biweekly'}</option><option value="monthly">${ar ? 'شهرياً' : 'Monthly'}</option><option value="custom">${ar ? 'مخصص (كل X أيام)' : 'Custom (every N days)'}</option></select></label>
          </div>
          <label class="field hidden" id="prod-tm-rep-every-wrap"><span>${ar ? 'كرّر كل كام يوم؟' : 'Repeat every N days:'}</span><input type="number" id="prod-tm-rep-every" min="2" max="365" value="3" /></label>
          <div style="border:1px solid var(--border);border-radius:10px;padding:10px;background:var(--surface-2)">
            <small class="subtitle" style="display:block;font-weight:700;margin-bottom:6px">🧩 ${ar ? 'المهام الفرعية (Subtasks — اكتب كل خطوة في سطر)' : 'Subtasks (one per line)'}</small>
            <textarea id="prod-tm-subtasks" rows="2" placeholder="${ar ? 'خطوة 1\nخطوة 2\nخطوة 3' : 'Step 1\nStep 2'}"></textarea>
          </div>
          <div style="border:1px solid var(--border);border-radius:10px;padding:10px;background:var(--surface-2)">
            <small class="subtitle" style="display:block;font-weight:700;margin-bottom:6px">🔗 ${ar ? 'ربط مباشر ببلوك في جدول اليوم (اختياري)' : 'Link to Time Block (optional)'}</small>
            <div class="form-row-2">
              <input type="time" id="prod-tm-blk-start" aria-label="Block start" value="" />
              <input type="time" id="prod-tm-blk-end" aria-label="Block end" value="" />
            </div>
          </div>
          <label class="field"><span>${ar ? 'ملاحظات إضافية' : 'Notes'}</span><textarea id="prod-tm-notes" rows="2"></textarea></label>
          <button type="submit" class="btn btn-primary">${ar ? '💾 حفظ المهمة' : '💾 Save Task'}</button>
        </form>
      </div>`;
      document.body.appendChild(modal);
      modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.closest('#prod-tm-close')) modal.classList.add('hidden');
      });
    }
    const existing = taskId ? state.tasks.find((t) => t.id === taskId) : null;
    document.getElementById('prod-tm-head').textContent = existing ? (ar ? '✏️ تعديل المهمة' : '✏️ Edit Task') : (ar ? '+ مهمة مفصّلة جديدة' : '+ New Detailed Task');
    document.getElementById('prod-tm-id').value = existing ? existing.id : '';
    document.getElementById('prod-tm-title').value = existing ? (existing.title || '') : '';
    document.getElementById('prod-tm-desc').value = existing ? (existing.description || '') : '';
    document.getElementById('prod-tm-prio').value = existing ? (existing.priority || 'medium') : 'medium';
    document.getElementById('prod-tm-cat').value = existing ? (existing.category || existing.tag || '') : '';
    document.getElementById('prod-tm-start').value = existing ? (existing.startDate || '') : todayISO();
    document.getElementById('prod-tm-due').value = existing ? (existing.due || todayISO()) : todayISO();
    document.getElementById('prod-tm-est').value = existing ? (existing.estMin || 30) : 30;
    document.getElementById('prod-tm-act').value = existing ? (existing.actualMin || 0) : 0;
    document.getElementById('prod-tm-status').value = existing ? (existing.done ? 'done' : (existing.status || 'todo')) : 'todo';
    document.getElementById('prod-tm-rep').value = existing ? (existing.repeat || 'none') : 'none';
    const repEveryWrap = document.getElementById('prod-tm-rep-every-wrap');
    const repEveryIn = document.getElementById('prod-tm-rep-every');
    if (repEveryIn) repEveryIn.value = existing && existing.repeatEveryDays ? existing.repeatEveryDays : 3;
    if (repEveryWrap) repEveryWrap.classList.toggle('hidden', !(existing && existing.repeat === 'custom'));
    const subsEl = document.getElementById('prod-tm-subtasks');
    if (subsEl) subsEl.value = existing && Array.isArray(existing.subtasks) ? existing.subtasks.map((s) => (s.done ? '[x] ' : '') + s.title).join('\n') : '';
    const linkedBlk = existing ? state.timeBlocks.find((b) => b.taskId === existing.id) : null;
    const bsEl = document.getElementById('prod-tm-blk-start'), beEl = document.getElementById('prod-tm-blk-end');
    if (bsEl) bsEl.value = linkedBlk ? linkedBlk.start : '';
    if (beEl) beEl.value = linkedBlk ? linkedBlk.end : '';
    document.getElementById('prod-tm-notes').value = existing ? (existing.notes || '') : '';
    modal.classList.remove('hidden');
  }

  function bindEvents(ctx) {
    const { getState, save, renderAll, toast, ar, onAwardGold } = ctx;

    document.addEventListener('click', (e) => {
      const st = getState();
      ensureState(st);
      const dt = document.getElementById('schedule-date')?.value || todayISO();

      const tv = e.target.closest('[data-prod-tview]');
      if (tv) { extraTaskView = tv.dataset.prodTview; renderTasksExtrasPanel({ state: st, ar: ar() }); return; }

      if (e.target.closest('#prod-cal-prev')) { calOffset -= 1; renderTasksExtrasPanel({ state: st, ar: ar() }); return; }
      if (e.target.closest('#prod-cal-next')) { calOffset += 1; renderTasksExtrasPanel({ state: st, ar: ar() }); return; }
      if (e.target.closest('#prod-cal-today')) { calOffset = 0; renderTasksExtrasPanel({ state: st, ar: ar() }); return; }
      if (e.target.closest('#prod-open-task-modal')) { openTaskModal(st, ar()); return; }

      const editTaskBtn = e.target.closest('[data-prod-edit-task]');
      if (editTaskBtn) { openTaskModal(st, ar(), editTaskBtn.dataset.prodEditTask); return; }

      if (e.target.closest('#prod-tm-add15')) {
        const aEl = document.getElementById('prod-tm-act');
        if (aEl) aEl.value = String((Number(aEl.value) || 0) + 15);
        return;
      }

      if (e.target.closest('#prod-tm-timer-btn')) {
        const tid = document.getElementById('prod-tm-id')?.value || '';
        const btn = document.getElementById('prod-tm-timer-btn');
        const lbl = document.getElementById('prod-tm-timer-lbl');
        if (activeTimerStartTs) {
          const elapsedMin = Math.max(1, Math.round((Date.now() - activeTimerStartTs) / 60000));
          const aEl = document.getElementById('prod-tm-act');
          if (aEl) aEl.value = String((Number(aEl.value) || 0) + elapsedMin);
          activeTimerStartTs = 0; activeTimerTaskId = null;
          if (btn) btn.textContent = ar() ? '▶ بدء تتبع الوقت' : '▶ Start timer';
          if (lbl) lbl.textContent = ar() ? `✓ تمت إضافة +${elapsedMin} دقيقة` : `✓ Added +${elapsedMin}m`;
        } else {
          activeTimerStartTs = Date.now(); activeTimerTaskId = tid || 'new';
          if (btn) btn.textContent = ar() ? '⏹ إيقاف وحفظ الوقت' : '⏹ Stop & Log';
          if (lbl) lbl.textContent = ar() ? '⏳ التتبع يعمل الآن...' : '⏳ Tracking time...';
        }
        return;
      }

      const bEdit = e.target.closest('[data-prod-blk-edit]');
      if (bEdit) {
        const blk = st.timeBlocks.find((b) => b.id === bEdit.dataset.prodBlkEdit);
        if (blk) {
          editingBlockId = blk.id;
          const tEl = document.getElementById('prod-blk-title');
          const sEl = document.getElementById('prod-blk-start');
          const eEl = document.getElementById('prod-blk-end');
          const kEl = document.getElementById('prod-blk-task');
          if (tEl) tEl.value = blk.title || '';
          if (sEl) sEl.value = blk.start || '09:00';
          if (eEl) eEl.value = blk.end || '10:00';
          if (kEl) kEl.value = blk.taskId || '';
          tEl?.focus();
          toast(ar() ? '✏️ عدّل البيانات واضغط إضافة لتحديث الكتلة' : '✏️ Edit fields & submit to update block');
        }
        return;
      }

      const schTask = e.target.closest('[data-prod-schedule-task]');
      if (schTask) {
        const res = linkTaskToBlock(st, schTask.dataset.prodScheduleTask, todayISO());
        if (res.ok) {
          save(); renderAll();
          toast(res.duplicate ? (ar() ? 'مرتبطة بالفعل بجدول اليوم' : 'Already scheduled today') : (ar() ? '📅 تم ربط المهمة بجدول اليوم!' : '📅 Linked to today schedule!'));
        }
        return;
      }

      const pv = e.target.closest('[data-prod-pview]');
      if (pv) { plannerView = pv.dataset.prodPview; renderPlannerPanel({ state: st, ar: ar(), dateIso: dt }); return; }

      if (e.target.closest('#prod-smart-suggest')) {
        const list = suggestDailyPlan(st, dt);
        renderPlannerPanel({ state: st, ar: ar(), dateIso: dt });
        toast(list.length ? (ar() ? `✨ تم اقتراح ${list.length} كتل زمنية — راجع ووافق` : `✨ ${list.length} smart blocks suggested`) : (ar() ? 'لا توجد مهام غير مجدولة أو أوقات متاحة' : 'No unscheduled tasks or free slots'));
        return;
      }

      if (e.target.closest('#prod-sug-clear')) { pendingSuggestions = []; renderPlannerPanel({ state: st, ar: ar(), dateIso: dt }); return; }

      if (e.target.closest('#prod-sug-approve-all')) {
        pendingSuggestions.forEach((sg) => linkTaskToBlock(st, sg.taskId, sg.date, sg.start, sg.end));
        pendingSuggestions = [];
        save(); renderAll();
        toast(ar() ? '✅ تم اعتماد الخطة المقترحة!' : '✅ Suggested plan approved!');
        return;
      }

      const sok = e.target.closest('[data-prod-sug-ok]');
      if (sok) {
        const sg = pendingSuggestions.find((x) => x.sugId === sok.dataset.prodSugOk);
        if (sg) {
          linkTaskToBlock(st, sg.taskId, sg.date, sg.start, sg.end);
          pendingSuggestions = pendingSuggestions.filter((x) => x.sugId !== sg.sugId);
          save(); renderAll();
          toast(ar() ? '✓ تمت إضافة الكتلة للجدول' : '✓ Block approved');
        }
        return;
      }
      const sno = e.target.closest('[data-prod-sug-no]');
      if (sno) { pendingSuggestions = pendingSuggestions.filter((x) => x.sugId !== sno.dataset.prodSugNo); renderPlannerPanel({ state: st, ar: ar(), dateIso: dt }); return; }

      const btog = e.target.closest('[data-prod-blk-tog]');
      if (btog) {
        const blk = st.timeBlocks.find((b) => b.id === btog.dataset.prodBlkTog);
        if (blk) {
          blk.done = !blk.done;
          if (blk.taskId) syncFromBlock(st, blk.id);
          if (blk.done && onAwardGold) onAwardGold(10);
          save(); renderAll();
        }
        return;
      }

      const bdel = e.target.closest('[data-prod-blk-del]');
      if (bdel) {
        st.timeBlocks = st.timeBlocks.filter((b) => b.id !== bdel.dataset.prodBlkDel);
        save(); renderAll();
        return;
      }
    });

    document.addEventListener('change', (e) => {
      const t = e.target, st = getState();
      ensureState(st);
      if (t.id === 'prod-tm-rep') {
        document.getElementById('prod-tm-rep-every-wrap')?.classList.toggle('hidden', t.value !== 'custom');
      } else if (t.id === 'prod-blk-task' && t.value) {
        const task = st.tasks.find((x) => x.id === t.value);
        const titleEl = document.getElementById('prod-blk-title');
        if (task && titleEl && !titleEl.value.trim()) titleEl.value = task.title;
        if (task) {
          const sEl = document.getElementById('prod-blk-start');
          const eEl = document.getElementById('prod-blk-end');
          if (sEl && eEl) eEl.value = fromMins(toMins(sEl.value) + Math.max(15, Number(task.estMin) || 45));
        }
      } else if (t.dataset.prodBlkMove) {
        const blk = st.timeBlocks.find((b) => b.id === t.dataset.prodBlkMove);
        if (blk && t.value) {
          blk.date = t.value;
          save(); renderAll();
          toast(ar() ? `📅 تم نقل النشاط إلى ${t.value}` : `📅 Rescheduled to ${t.value}`);
        }
      }
    });

    document.addEventListener('submit', (e) => {
      const id = e.target && e.target.id;
      if (id === 'prod-blk-form') {
        e.preventDefault();
        const st = getState();
        ensureState(st);
        const dt = document.getElementById('schedule-date')?.value || todayISO();
        const taskId = document.getElementById('prod-blk-task')?.value || '';
        const title = document.getElementById('prod-blk-title')?.value.trim() || '';
        const start = document.getElementById('prod-blk-start')?.value || '09:00';
        const end = document.getElementById('prod-blk-end')?.value || '10:00';
        if (editingBlockId) {
          const ex = st.timeBlocks.find((b) => b.id === editingBlockId);
          if (ex) {
            ex.title = title || ex.title;
            ex.start = start;
            ex.end = end;
            ex.taskId = taskId || ex.taskId || null;
            if (ex.taskId) {
              const linked = st.tasks.find((t) => t.id === ex.taskId);
              if (linked && !title) ex.title = linked.title;
            }
          }
          editingBlockId = null;
          toast(ar() ? '✓ تم تحديث الكتلة الزمنية' : '✓ Time block updated');
        } else if (taskId) {
          const res = linkTaskToBlock(st, taskId, dt, start, end);
          if (res.ok) toast(res.duplicate ? (ar() ? 'مرتبطة بالفعل في نفس التوقيت' : 'Already linked') : (ar() ? '🔗 تم ربط المهمة بالجدول' : '🔗 Task linked'));
        } else if (title) {
          st.timeBlocks.push({ id: uid(), date: dt, start, end, title, taskId: null, done: false, category: 'general', notes: '' });
          toast(ar() ? '✓ تمت إضافة الكتلة الزمنية' : '✓ Time block added');
        }
        save(); renderAll();
      } else if (id === 'prod-tm-form') {
        e.preventDefault();
        const st = getState();
        ensureState(st);
        const editId = document.getElementById('prod-tm-id').value;
        const status = document.getElementById('prod-tm-status').value;
        const repMode = document.getElementById('prod-tm-rep').value || 'none';
        const repEvery = repMode === 'custom' ? Math.max(2, Number(document.getElementById('prod-tm-rep-every')?.value) || 3) : null;
        const rawSubs = (document.getElementById('prod-tm-subtasks')?.value || '').split('\n').map((l) => l.trim()).filter(Boolean);
        const subtasks = rawSubs.map((line, i) => {
          const isDone = /^\[x\]\s*/i.test(line);
          return { id: 'sub_' + Date.now().toString(36) + '_' + i, title: line.replace(/^\[[ xX]\]\s*/, '').trim(), done: isDone };
        });
        const payload = {
          title: document.getElementById('prod-tm-title').value.trim(),
          description: document.getElementById('prod-tm-desc').value.trim(),
          priority: document.getElementById('prod-tm-prio').value,
          category: document.getElementById('prod-tm-cat').value.trim() || 'general',
          tag: document.getElementById('prod-tm-cat').value.trim() || '',
          startDate: document.getElementById('prod-tm-start').value,
          due: document.getElementById('prod-tm-due').value || '',
          estMin: Math.max(5, Number(document.getElementById('prod-tm-est').value) || 30),
          actualMin: Math.max(0, Number(document.getElementById('prod-tm-act').value) || 0),
          status,
          done: status === 'done',
          repeat: repMode,
          repeatEveryDays: repEvery,
          subtasks,
          notes: document.getElementById('prod-tm-notes').value.trim(),
        };
        let targetTaskId = editId;
        if (editId) {
          const ex = st.tasks.find((x) => x.id === editId);
          if (ex) { Object.assign(ex, payload); syncFromTask(st, ex.id); }
        } else {
          const created = { id: tuid(), ...payload, completedAt: payload.done ? new Date().toISOString() : null };
          st.tasks.unshift(created);
          targetTaskId = created.id;
        }
        // Optional direct time-block link from inside the task modal!
        const blkS = document.getElementById('prod-tm-blk-start')?.value || '';
        const blkE = document.getElementById('prod-tm-blk-end')?.value || '';
        if (blkS && targetTaskId) {
          linkTaskToBlock(st, targetTaskId, payload.due || todayISO(), blkS, blkE || fromMins(toMins(blkS) + payload.estMin));
        }
        document.getElementById('prod-task-modal')?.classList.add('hidden');
        save(); renderAll();
        toast(ar() ? '💾 تم حفظ المهمة' : '💾 Task saved');
      }
    });
  }

  return {
    PRIO_RANK,
    ensureState,
    prioLabel,
    syncFromTask,
    syncFromBlock,
    linkTaskToBlock,
    suggestDailyPlan,
    computeAnalytics,
    renderTasksExtrasPanel,
    renderPlannerPanel,
    openTaskModal,
    setTaskView: (v) => { extraTaskView = v; },
    bindEvents,
  };
})();
