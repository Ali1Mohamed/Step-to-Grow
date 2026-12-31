/* Skyrocket Module (v14) — 12 Competitor-Beating Flagship Features for Step to Grow (Qadam / قَدَم)
 * Beats Habitica, YNAB, Monarch, Routinery, Obsidian, Notion, TickTick, Day One & Muslim Pro:
 * 1. RPG Gold Economy, Discipline HP Bar & Custom Real-Life Rewards Shop (Habitica)
 * 2. Zero-Based Envelope Budgeting with Monthly Rollover (YNAB)
 * 3. Split Transactions Tool (YNAB / Monarch)
 * 4. Guided Step-by-Step Routine Player with Live Countdown & Chime (Routinery)
 * 5. Second Brain Notes Vault with [[wikilinks]], #tags & Backlinks (Obsidian)
 * 6. OKR Objectives & Key Results Tree with Auto-Rollup % (Notion / Linear)
 * 7. Net Worth Monthly Snapshots & 12-36 Month Wealth Forecast SVG (Monarch)
 * 8. Smart Exam / Deadline Auto-Study-Pace Calculator (TickTick)
 * 9. Flexible Habit Frequency (x/week) + Rest/Skip Day + 30-Day Matrix
 * 10. Islamic Growth Plus: Sunnah Prayers, 30-Day Khatmah Pace, Mon/Thu & White Days Fast
 * 11. Day One "On This Day" Time Capsule & Gratitude 3-Lines
 * 12. Morning Briefing Strip & App Health / Storage Diagnostics
 */
window.STG_SKY = (() => {
  'use strict';

  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const monthKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  const addDays = (iso, n) => { const [y, m, d] = iso.split('-').map(Number); const dt = new Date(y, m - 1, d); dt.setDate(dt.getDate() + n); return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`; };
  const diffDays = (targetIso) => Math.round((new Date(targetIso + 'T12:00:00') - new Date(todayISO() + 'T12:00:00')) / 86400000);
  const shiftMonth = (mk, delta) => { const [y, m] = mk.split('-').map(Number); const d = new Date(y, m - 1 + delta, 1); return monthKey(d); };

  let activeTab = 'rpg';
  let noteSearch = '';
  let activeNoteId = null;

  // Live guided routine player state
  const rp = {
    activeRoutineId: null,
    stepIdx: 0,
    remainingSec: 0,
    running: false,
    timerId: null,
  };

  function ensureSkyState(state) {
    state.sky = state.sky || {};
    const sk = state.sky;
    if (typeof sk.gold !== 'number') sk.gold = 50; // Welcome starter coins
    if (typeof sk.goldEarnedTotal !== 'number') sk.goldEarnedTotal = 50;
    if (typeof sk.goldSpentTotal !== 'number') sk.goldSpentTotal = 0;
    if (!Array.isArray(sk.rewards)) {
      sk.rewards = [
        { id: 'rw_coffee', emoji: '☕', title: 'قهوة أو مشروب مفضل / Coffee Treat', cost: 60 },
        { id: 'rw_ep', emoji: '🎬', title: 'حلقة مسلسل بدون تأنيب / 1 Episode', cost: 50 },
        { id: 'rw_snack', emoji: '🍰', title: 'حاجة حلوة / Sweet Snack', cost: 40 },
        { id: 'rw_game', emoji: '🎮', title: 'ساعة لعب أو ترفيه / 1h Free Gaming', cost: 80 },
      ];
    }
    if (!Array.isArray(sk.rewardLog)) sk.rewardLog = [];
    if (!sk.envelopes) sk.envelopes = {}; // { catId: { limit: 0, rollover: true } }
    if (!sk.netWorthHistory) sk.netWorthHistory = {}; // { 'YYYY-MM': amount }
    if (!Array.isArray(sk.routines)) {
      sk.routines = [
        {
          id: 'rt_morning',
          name: 'روتين الصباح الذهبي / Morning Routine',
          steps: [
            { id: 'st1', title: 'شرب كوب ماء / Drink Water', mins: 1 },
            { id: 'st2', title: 'أذكار الصباح / Morning Adhkar', mins: 5 },
            { id: 'st3', title: 'تمدد وتنفس / Stretch & Breathe', mins: 3 },
            { id: 'st4', title: 'تحديد أهم 3 مهام / Pick Top 3 Tasks', mins: 3 },
          ],
        },
        {
          id: 'rt_night',
          name: 'روتين قبل النوم / Wind-Down',
          steps: [
            { id: 'sn1', title: 'ترتيب المكتب / Tidy Desk', mins: 3 },
            { id: 'sn2', title: 'قراءة 5 صفحات / Read 5 Pages', mins: 8 },
            { id: 'sn3', title: 'صلاة الوتر / Witr Prayer', mins: 5 },
          ],
        },
      ];
    }
    if (!Array.isArray(sk.notes)) sk.notes = [];
    if (!Array.isArray(sk.okrs)) sk.okrs = [];
    if (!Array.isArray(sk.exams)) sk.exams = [];
    if (!sk.habitRules) sk.habitRules = {}; // { habitId: { weeklyTarget: 7, skippedDates: [] } }
    if (!sk.sunnahLogs) sk.sunnahLogs = {}; // { 'YYYY-MM-DD': { duha, witr, rawatib, fast } }
    if (!sk.gratitude) sk.gratitude = {}; // { 'YYYY-MM-DD': ['', '', ''] }
    if (!sk.khatmahDays) sk.khatmahDays = 30;
    if (!sk.forecastReturnPct) sk.forecastReturnPct = 0;
    if (!sk.routineHistory) sk.routineHistory = [];
    return sk;
  }

  function setTab(tab) { activeTab = tab; }
  function getTab() { return activeTab; }

  // ---------- 1. Gold Economy & Discipline HP ----------
  function awardGold(state, amount, reason = '') {
    const sk = ensureSkyState(state);
    const amt = Math.round(Number(amount) || 0);
    if (amt === 0) return;
    sk.gold = Math.max(0, sk.gold + amt);
    if (amt > 0) sk.goldEarnedTotal += amt;
    else sk.goldSpentTotal += Math.abs(amt);
    updateTopbarGold(state);
    if (reason && typeof document !== 'undefined') {
      const badge = document.getElementById('topbar-gold-pill');
      if (badge) {
        badge.classList.remove('gold-pop');
        void badge.offsetWidth;
        badge.classList.add('gold-pop');
      }
    }
  }

  function calcDisciplineHP(state) {
    const td = todayISO();
    const pl = (state.prayerLogs && state.prayerLogs[td]) || {};
    const prayersDone = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].filter((k) => pl[k]).length;
    const overdue = (state.tasks || []).filter((t) => !t.done && t.due && t.due < td).length;
    const water = (state.waterLogs && state.waterLogs[td]) || 0;
    const waterTarget = Math.max(1, Number(state.settings && state.settings.waterTarget) || 8);
    const habitsDone = (state.habits || []).filter((h) => h.logs && h.logs[td]).length;
    let hp = 55 + prayersDone * 6 + Math.min(15, habitsDone * 5) + Math.round(Math.min(1, water / waterTarget) * 10) - overdue * 5;
    return Math.max(10, Math.min(100, hp));
  }

  function updateTopbarGold(state) {
    const sk = ensureSkyState(state);
    const el = document.getElementById('topbar-gold-val');
    if (el) el.textContent = String(sk.gold);
  }

  // ---------- 2. YNAB Envelopes & Rollover ----------
  function getEnvelopeStats(state, mk, allCats) {
    const sk = ensureSkyState(state);
    const prevMk = shiftMonth(mk, -1);
    const spentCur = {}, spentPrev = {};
    (state.expenses || []).forEach((e) => {
      const d = e.date || '';
      if (d.startsWith(mk)) spentCur[e.category] = (spentCur[e.category] || 0) + (Number(e.amount) || 0);
      else if (d.startsWith(prevMk)) spentPrev[e.category] = (spentPrev[e.category] || 0) + (Number(e.amount) || 0);
    });
    let totalAssigned = 0;
    const rows = allCats.map((c) => {
      const cfg = sk.envelopes[c.id] || { limit: 0, rollover: true };
      const limit = Number(cfg.limit) || 0;
      totalAssigned += limit;
      const carry = (cfg.rollover && limit > 0) ? Math.max(0, limit - (spentPrev[c.id] || 0)) : 0;
      const spent = spentCur[c.id] || 0;
      const available = limit + carry - spent;
      const pct = (limit + carry) > 0 ? Math.min(100, Math.round((spent / (limit + carry)) * 100)) : 0;
      return { cat: c, limit, rollover: cfg.rollover !== false, carry, spent, available, pct };
    });
    const income = Number(state.monthlyPlan && state.monthlyPlan.income) || 0;
    const unassigned = income > 0 ? income - totalAssigned : 0;
    return { rows, totalAssigned, income, unassigned };
  }

  // ---------- 7. Net Worth Snapshot & Forecast ----------
  function snapshotNetWorth(state) {
    const sk = ensureSkyState(state);
    const totalSaved = (state.savingsGoals || []).reduce((s, g) => s + (Number(g.saved) || 0), 0);
    const owedMe = (state.debts || []).filter((d) => !d.settled && d.type === 'owed_to_me').reduce((s, d) => s + Number(d.amount || 0), 0);
    const iOwe = (state.debts || []).filter((d) => !d.settled && d.type === 'i_owe').reduce((s, d) => s + Number(d.amount || 0), 0);
    const nw = Math.round(totalSaved + owedMe - iOwe);
    sk.netWorthHistory[monthKey()] = nw;
    return nw;
  }

  function renderForecastSVG(startNW, monthlySave, returnPct, moneyFn, ar) {
    const months = [0, 6, 12, 18, 24, 36];
    const r = (Number(returnPct) || 0) / 100 / 12;
    const pts = months.map((m) => {
      let val = startNW;
      for (let i = 0; i < m; i++) val = val * (1 + r) + monthlySave;
      return { m, val: Math.round(val) };
    });
    const maxV = Math.max(1000, ...pts.map((p) => p.val));
    const minV = Math.min(0, ...pts.map((p) => p.val));
    const span = Math.max(1, maxV - minV);
    const W = 620, H = 175, pad = 34;
    const coords = pts.map((p, i) => {
      const x = pad + (i / (pts.length - 1)) * (W - pad * 2);
      const y = (H - 34) - ((p.val - minV) / span) * (H - 60);
      return { ...p, x, y };
    });
    const poly = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
    const area = `${coords[0].x.toFixed(1)},${H - 34} ${poly} ${coords[coords.length - 1].x.toFixed(1)},${H - 34}`;
    return `<svg class="bar-chart-svg" viewBox="0 0 ${W} ${H}">
      <defs><linearGradient id="nwGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--emerald)" stop-opacity="0.38"/><stop offset="100%" stop-color="var(--emerald)" stop-opacity="0.02"/></linearGradient></defs>
      <polygon points="${area}" fill="url(#nwGrad)"/>
      <polyline points="${poly}" fill="none" stroke="var(--emerald)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      ${coords.map((c) => `<circle cx="${c.x}" cy="${c.y}" r="4.5" fill="var(--surface)" stroke="var(--emerald)" stroke-width="2.5"/>
        <text x="${c.x}" y="${c.y - 10}" text-anchor="middle" fill="var(--text)" font-size="10.5" font-weight="800">${moneyFn(c.val)}</text>
        <text x="${c.x}" y="${H - 12}" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">${c.m === 0 ? (ar ? 'الآن' : 'Now') : `${c.m}m`}</text>`).join('')}
    </svg>`;
  }

  // ---------- 10. Sunnah Fasting Detector (Mon/Thu + White Days 13/14/15 Hijri) ----------
  function getSunnahFastTip(ar) {
    const dow = new Date().getDay(); // 1=Mon, 4=Thu
    let hijriDay = 0;
    try {
      const fmt = new Intl.DateTimeFormat('en-u-ca-islamic', { day: 'numeric' });
      hijriDay = parseInt(fmt.format(new Date()), 10) || 0;
    } catch {}
    const tips = [];
    if (dow === 1) tips.push(ar ? '🌙 اليوم الإثنين (سنة صيام الإثنين والخميس)' : '🌙 Today is Monday (Sunnah fast day)');
    if (dow === 4) tips.push(ar ? '🌙 اليوم الخميس (سنة صيام الإثنين والخميس)' : '🌙 Today is Thursday (Sunnah fast day)');
    if ([13, 14, 15].includes(hijriDay)) tips.push(ar ? `🌕 اليوم ${hijriDay} هـ من الأيام البيض!` : `🌕 White Day (${hijriDay} Hijri)`);
    return tips.join(' • ');
  }

  // ---------- 12. Overview Morning Briefing Strip ----------
  function renderOverviewBriefing(ctx) {
    const el = document.getElementById('ov-sky-briefing');
    if (!el) return;
    const { state, money, allCats, ar } = ctx;
    const sk = ensureSkyState(state);
    updateTopbarGold(state);
    const hp = calcDisciplineHP(state);
    const env = getEnvelopeStats(state, monthKey(), allCats);
    const fastTip = getSunnahFastTip(ar);
    const nextExam = [...sk.exams].filter((x) => x.date && diffDays(x.date) >= 0).sort((a, b) => a.date.localeCompare(b.date))[0];
    const rt = sk.routines[0];
    el.innerHTML = `
      <div class="sky-brief-grid">
        <button type="button" class="sky-brief-pill" data-sky-jump="rpg">
          <span class="sky-bp-ico">🪙</span>
          <div><strong>${sk.gold} ${ar ? 'ذهب' : 'Gold'}</strong><small>HP ${hp}/100 • ${ar ? 'متجر المكافآت' : 'Rewards Shop'}</small></div>
        </button>
        <button type="button" class="sky-brief-pill" data-sky-jump="routine">
          <span class="sky-bp-ico">⏱️</span>
          <div><strong>${esc(rt ? rt.name.split('/')[ar ? 0 : 1] || rt.name : (ar ? 'ابدأ روتينك' : 'Start Routine'))}</strong><small>${rt ? `${rt.steps.length} ${ar ? 'خطوات' : 'steps'} • ${ar ? 'تشغيل موجّه' : 'Guided player'}` : '—'}</small></div>
        </button>
        <button type="button" class="sky-brief-pill" data-sky-jump="budget">
          <span class="sky-bp-ico">✉️</span>
          <div><strong>${env.income > 0 ? money(env.unassigned) : (ar ? 'أظرف الميزانية' : 'Envelopes')}</strong><small>${env.income > 0 ? (ar ? 'غير مخصّص (YNAB)' : 'To be assigned') : (ar ? 'حدّد الدخل الشهري' : 'Set monthly income')}</small></div>
        </button>
        <button type="button" class="sky-brief-pill" data-sky-jump="${nextExam ? 'okr' : 'islam'}">
          <span class="sky-bp-ico">${nextExam ? '📚' : '🌙'}</span>
          <div><strong>${nextExam ? `${esc(nextExam.title)} (${diffDays(nextExam.date)}d)` : (fastTip ? (ar ? 'يوم صيام سنة' : 'Sunnah Fast') : (ar ? 'إسلامي بلس' : 'Islamic Plus'))}</strong><small>${nextExam ? `${Math.max(1, Math.ceil(Math.max(0, nextExam.totalPages - nextExam.donePages) / Math.max(1, diffDays(nextExam.date))))} ${ar ? 'ص/يوم' : 'pg/day'}` : (fastTip || (ar ? 'سنن وختمة وتشخيص' : 'Sunnah & Khatmah'))}</small></div>
        </button>
      </div>`;
  }

  // ---------- Routine Player Helpers ----------
  function playRoutineChime(toneFn) {
    if (toneFn) toneFn();
    else {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = 660;
        g.gain.setValueAtTime(0.08, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
        o.connect(g); g.connect(ctx.destination);
        o.start(); o.stop(ctx.currentTime + 0.5);
      } catch {}
    }
  }
  function fmtSec(s) {
    const r = Math.max(0, Math.round(s));
    return `${String(Math.floor(r / 60)).padStart(2, '0')}:${String(r % 60).padStart(2, '0')}`;
  }
  function stopRoutinePlayer() {
    clearInterval(rp.timerId); rp.timerId = null; rp.running = false;
  }

  // ---------- Storage & Data Health Diagnostics ----------
  function calcHealthStats(state, ar) {
    let totalBytes = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        const v = localStorage.getItem(k) || '';
        totalBytes += (k.length + v.length) * 2;
      }
    } catch {}
    const kb = (totalBytes / 1024).toFixed(1);
    const pct = Math.min(100, Math.round((totalBytes / (5 * 1024 * 1024)) * 100));
    const lastBk = state.settings && state.settings.lastBackupAt;
    const daysSinceBk = lastBk ? Math.floor((Date.now() - lastBk) / 86400000) : null;
    const badExpenses = (state.expenses || []).filter((e) => !e.date || !/^\d{4}-\d{2}-\d{2}$/.test(e.date)).length;
    return {
      kb, pct,
      bkLabel: daysSinceBk === null ? (ar ? 'لم يتم عمل نسخة' : 'Never') : (daysSinceBk === 0 ? (ar ? 'اليوم ✅' : 'Today ✅') : (ar ? `منذ ${daysSinceBk} يوم` : `${daysSinceBk}d ago`)),
      badExpenses,
      totalItems: (state.tasks || []).length + (state.habits || []).length + (state.expenses || []).length + (state.sky.notes || []).length,
    };
  }

  // ---------- Main Hub Renderer ----------
  function renderHub(ctx) {
    const wrap = document.getElementById('prohub-content');
    if (!wrap) return;
    const { state, money, allCats, ar } = ctx;
    const sk = ensureSkyState(state);
    snapshotNetWorth(state);
    updateTopbarGold(state);
    document.querySelectorAll('#prohub-tabs [data-sky-tab]').forEach((b) => b.classList.toggle('active', b.dataset.skyTab === activeTab));

    if (activeTab === 'rpg') renderRPGTab(wrap, state, ar);
    else if (activeTab === 'routine') renderRoutineTab(wrap, state, ar);
    else if (activeTab === 'budget') renderBudgetTab(wrap, state, money, allCats, ar);
    else if (activeTab === 'okr') renderOKRTab(wrap, state, ar);
    else if (activeTab === 'brain') { renderBrainTab(wrap, state, ar); if (window.STG_P1115) window.STG_P1115.renderBrainAddons(wrap, state, ar); }
    else if (activeTab === 'islam') renderIslamAndHealthTab(wrap, state, ar);
    else if (activeTab === 'crm' && window.STG_STUDIO) { window.STG_STUDIO.renderCRMTab(wrap, state, money, ar); if (window.STG_P1115) window.STG_P1115.renderWorkAddons(wrap, state, money, ar); }
    else if (activeTab === 'wealth' && window.STG_P610) window.STG_P610.renderWealthTab(wrap, state, money, ar);
    else if (activeTab === 'life' && window.STG_P1620) window.STG_P1620.renderLifeTab(wrap, state, money, ar);
    else if (activeTab === 'analytics' && window.STG_SCHOLAR && ctx.scoreFn) { window.STG_SCHOLAR.renderAnalyticsTab(wrap, state, ctx.scoreFn, ar); if (window.STG_P1620) window.STG_P1620.renderAnalyticsAddons(wrap, state, ctx.scoreFn, ar); }
  }

  // Tab 1: RPG Gold Economy & Rewards Shop
  function renderRPGTab(wrap, state, ar) {
    const sk = ensureSkyState(state);
    const hp = calcDisciplineHP(state);
    const hpCls = hp >= 70 ? 'fill-emerald' : hp >= 40 ? 'fill-amber' : 'fill-rose';
    wrap.innerHTML = `
      <div class="grid-2">
        <div class="card rpg-hero-card">
          <div class="card-header">
            <h3>🪙 ${ar ? 'محفظة الذهب وطاقة الانضباط (RPG)' : 'Gold Wallet & Discipline HP'}</h3>
            <span class="gold-chip">🪙 ${sk.gold}</span>
          </div>
          <div class="mini-stats" style="margin-bottom:14px">
            <div class="mini-stat"><span class="mini-stat-label">${ar ? 'الرصيد الحالي' : 'Current Gold'}</span><strong style="color:var(--amber)">${sk.gold}</strong></div>
            <div class="mini-stat"><span class="mini-stat-label">${ar ? 'إجمالي المكتسب' : 'Total Earned'}</span><strong>${sk.goldEarnedTotal}</strong></div>
            <div class="mini-stat"><span class="mini-stat-label">${ar ? 'تم صرفه كمكافآت' : 'Spent'}</span><strong>${sk.goldSpentTotal}</strong></div>
          </div>
          <div style="margin-bottom:10px">
            <div class="cat-bar-head"><span>❤️ ${ar ? 'طاقة الانضباط اليومية (HP)' : 'Daily Discipline HP'}</span><strong dir="ltr">${hp} / 100</strong></div>
            <div class="progress-bar" style="height:12px"><div class="progress-fill ${hpCls}" style="width:${hp}%"></div></div>
          </div>
          <p class="subtitle">${ar ? 'تكسب ذهباً تلقائياً: صلاة (+15) • مهمة (+10) • عادة (+10) • جلسة تركيز (+20) • إنهاء روتين (+30). اصرفهم في مكافآت حقيقية بدون تأنيب ضمير!' : 'Earn Gold automatically: Prayer (+15), Task (+10), Habit (+10), Focus (+20), Routine (+30). Redeem guilt-free real-life rewards!'}</p>
        </div>

        <div class="card">
          <div class="card-header"><h3>🛍️ ${ar ? 'أضف مكافأة حقيقية لمتجرك' : 'Add Custom Real-Life Reward'}</h3></div>
          <form id="sky-reward-form" class="inline-form" style="grid-template-columns:64px 1fr 90px auto">
            <span class="emoji-field-wrap"><select id="sky-rw-emoji"><option>☕</option><option>🎬</option><option>🎮</option><option>🍰</option><option>📚</option><option>🛍️</option><option>🎧</option><option>🏖️</option></select><button type="button" class="emoji-trg-btn" data-emoji-for="sky-rw-emoji" title="Emoji">😀</button></span>
            <input type="text" id="sky-rw-title" placeholder="${ar ? 'اسم المكافأة...' : 'Reward title...'}" required />
            <input type="number" id="sky-rw-cost" min="5" value="60" placeholder="Gold" required />
            <button type="submit" class="btn btn-primary btn-sm">+</button>
          </form>
          <h4>📜 ${ar ? 'آخر المكافآت المشتراة' : 'Recent Redemptions'}</h4>
          <div class="list-stack">${sk.rewardLog.slice(0, 6).map((l) => `<div class="bill-row"><span>${esc(l.emoji)} ${esc(l.title)}</span><small class="subtitle">-${l.cost} 🪙 • ${esc(l.date)}</small></div>`).join('') || `<div class="empty-state" style="padding:8px">—</div>`}</div>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><h3>🎁 ${ar ? 'متجر مكافآتك الخاصة (Rewards Shop)' : 'Your Rewards Shop'}</h3></div>
        <div class="sky-shop-grid">${sk.rewards.map((r) => {
          const canBuy = sk.gold >= r.cost;
          return `<div class="sky-reward-card ${canBuy ? '' : 'locked'}">
            <div class="sky-rw-top"><span class="sky-rw-ico">${esc(r.emoji)}</span><button type="button" class="row-del" data-sky-del-rw="${esc(r.id)}">🗑</button></div>
            <strong>${esc(r.title)}</strong>
            <div class="sky-rw-foot">
              <span class="gold-chip sm">🪙 ${r.cost}</span>
              <button type="button" class="btn ${canBuy ? 'btn-primary' : 'btn-ghost'} btn-sm" data-sky-buy-rw="${esc(r.id)}" ${canBuy ? '' : 'disabled'}>${canBuy ? (ar ? 'شراء ✓' : 'Redeem') : (ar ? 'ناقص ذهب' : 'Need Gold')}</button>
            </div>
          </div>`;
        }).join('')}</div>
      </div>`;
  }

  // Tab 2: Routinery-Style Guided Routine Player
  function renderRoutineTab(wrap, state, ar) {
    const sk = ensureSkyState(state);
    const activeRt = sk.routines.find((r) => r.id === rp.activeRoutineId);
    let playerHTML = '';
    if (activeRt && activeRt.steps.length) {
      const step = activeRt.steps[rp.stepIdx] || activeRt.steps[0];
      const totalSec = Math.max(1, (Number(step.mins) || 1) * 60);
      const pct = Math.min(100, Math.round(((totalSec - rp.remainingSec) / totalSec) * 100));
      playerHTML = `<div class="card routine-player-card">
        <div class="card-header">
          <div><span class="pill-soft">${ar ? `خطوة ${rp.stepIdx + 1} من ${activeRt.steps.length}` : `Step ${rp.stepIdx + 1} of ${activeRt.steps.length}`}</span><h3 style="margin-top:6px">${esc(activeRt.name)}</h3></div>
          <button type="button" class="btn btn-ghost btn-sm" id="sky-rp-close">✕</button>
        </div>
        <div class="rp-center">
          <div class="rp-step-title">${esc(step.title)}</div>
          <div class="countdown-clock lg" id="sky-rp-clock">${fmtSec(rp.remainingSec)}</div>
          <div class="progress-bar" style="max-width:400px;margin:12px auto;height:10px"><div class="progress-fill fill-teal" id="sky-rp-bar" style="width:${pct}%"></div></div>
          <div class="pomo-controls">
            <button type="button" class="btn btn-primary" id="sky-rp-toggle">${rp.running ? (ar ? 'إيقاف مؤقت' : 'Pause') : (ar ? 'تشغيل' : 'Start')}</button>
            <button type="button" class="btn btn-soft" id="sky-rp-done">${ar ? 'تمت الخطوة ✓' : 'Done ✓'}</button>
            <button type="button" class="btn btn-ghost" id="sky-rp-skip">${ar ? 'تخطي' : 'Skip'}</button>
          </div>
        </div>
      </div>`;
    }
    wrap.innerHTML = `${playerHTML}
      <div class="card">
        <div class="card-header"><h3>➕ ${ar ? 'إنشاء روتين جديد (Morning / Night / Study)' : 'Create New Routine'}</h3></div>
        <form id="sky-rt-form" class="inline-form" style="grid-template-columns:1fr auto">
          <input type="text" id="sky-rt-name" placeholder="${ar ? 'مثلاً: روتين قبل المذاكرة' : 'e.g. Pre-Study Ritual'}" required />
          <button type="submit" class="btn btn-primary btn-sm">+ ${ar ? 'إضافة روتين' : 'Add Routine'}</button>
        </form>
      </div>
      <div class="grid-2">${sk.routines.map((rt) => {
        const totMin = rt.steps.reduce((s, x) => s + (Number(x.mins) || 1), 0);
        return `<div class="card">
          <div class="card-header">
            <div><h3>${esc(rt.name)}</h3><small class="subtitle">${rt.steps.length} ${ar ? 'خطوات' : 'steps'} • ${totMin} ${ar ? 'دقيقة' : 'min'}</small></div>
            <div style="display:flex;gap:6px">
              <button type="button" class="btn btn-primary btn-sm" data-sky-start-rt="${esc(rt.id)}">▶ ${ar ? 'ابدأ' : 'Run'}</button>
              <button type="button" class="row-del" data-sky-del-rt="${esc(rt.id)}">🗑</button>
            </div>
          </div>
          <div class="list-stack" style="margin-bottom:10px">${rt.steps.map((st, idx) => `<div class="bill-row"><span>${idx + 1}. ${esc(st.title)}</span><span><small class="subtitle">${st.mins}m</small> <button type="button" class="row-del" data-sky-del-rstep="${esc(rt.id)}|${esc(st.id)}">✕</button></span></div>`).join('')}</div>
          <form class="inline-form sky-rstep-form" data-rt-id="${esc(rt.id)}" style="grid-template-columns:1fr 72px auto;margin-bottom:0">
            <input type="text" placeholder="${ar ? 'أضف خطوة...' : 'Add step...'}" required />
            <input type="number" min="1" max="120" value="5" />
            <button type="submit" class="btn btn-soft btn-sm">+</button>
          </form>
        </div>`;
      }).join('')}</div>`;
  }

  // Tab 3: YNAB Envelopes, Split Transaction & Net Worth Forecast
  function renderBudgetTab(wrap, state, money, allCats, ar) {
    const sk = ensureSkyState(state);
    const mk = monthKey();
    const env = getEnvelopeStats(state, mk, allCats);
    const curNW = snapshotNetWorth(state);
    const curExp = (state.expenses || []).filter((e) => (e.date || '').startsWith(mk)).reduce((s, e) => s + Number(e.amount || 0), 0);
    const estMonthlySave = env.income > 0 ? Math.max(0, env.income - curExp) : 0;
    const catOpts = allCats.map((c) => `<option value="${esc(c.id)}">${esc(c.emoji)} ${esc(c.label)}</option>`).join('');

    wrap.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div><h3>✉️ ${ar ? 'أظرف الميزانية الصفرية (YNAB Envelopes + Rollover)' : 'Zero-Based Envelopes (Rollover)'}</h3><small class="subtitle">${ar ? 'وزّع كل جنيه من دخلك على الفئات، والمتبقي يترحّل للشهر الجاي تلقائياً!' : 'Give every unit a job. Unspent amounts roll over automatically!'}</small></div>
          <span class="tag-emerald" style="${env.unassigned < 0 ? 'background:var(--rose-soft);color:var(--rose)' : ''}">${ar ? 'غير مخصّص:' : 'Unassigned:'} ${money(env.unassigned)}</span>
        </div>
        <div class="env-grid">${env.rows.map((r) => `
          <div class="env-card">
            <div class="cat-bar-head"><span>${esc(r.cat.emoji)} <strong>${esc(r.cat.label)}</strong></span><span class="${r.available < 0 ? 'txt-rose' : 'txt-emerald'}"><strong>${money(r.available)}</strong></span></div>
            <div class="progress-bar" style="margin:6px 0"><div class="progress-fill ${r.available < 0 ? 'fill-rose' : r.pct > 80 ? 'fill-amber' : 'fill-emerald'}" style="width:${r.pct}%"></div></div>
            <div class="env-controls">
              <input type="number" min="0" step="any" value="${r.limit || ''}" placeholder="${ar ? 'ميزانية' : 'Limit'}" data-sky-env-limit="${esc(r.cat.id)}" />
              <label class="env-roll-lbl"><input type="checkbox" ${r.rollover ? 'checked' : ''} data-sky-env-roll="${esc(r.cat.id)}" /> ${ar ? 'ترحيل' : 'Rollover'}</label>
            </div>
            <small class="subtitle">${ar ? 'المصروف:' : 'Spent:'} ${money(r.spent)}${r.carry > 0 ? ` • +${money(r.carry)} ${ar ? 'مرحّل' : 'carried'}` : ''}</small>
          </div>`).join('')}
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <h3>🧾 ${ar ? 'تقسيم فاتورة واحدة (Split Transaction)' : 'Split Transaction'}</h3>
          <p class="subtitle" style="margin-bottom:10px">${ar ? 'فاتورة سوبرماركت فيها أكل + أدوات بيت؟ قسّمها على فئتين أو 3 بضغطة واحدة.' : 'Split a single receipt across multiple categories in one click.'}</p>
          <form id="sky-split-form" class="expense-form">
            <input type="text" id="sky-sp-note" placeholder="${ar ? 'اسم الفاتورة (مثلاً: كارفور)' : 'Merchant (e.g. Supermarket)'}" required />
            <div class="form-row-2"><select id="sky-sp-c1">${catOpts}</select><input type="number" id="sky-sp-a1" min="0" step="any" placeholder="${ar ? 'المبلغ 1' : 'Amount 1'}" required /></div>
            <div class="form-row-2"><select id="sky-sp-c2">${catOpts}</select><input type="number" id="sky-sp-a2" min="0" step="any" placeholder="${ar ? 'المبلغ 2' : 'Amount 2'}" required /></div>
            <div class="form-row-2"><select id="sky-sp-c3">${catOpts}</select><input type="number" id="sky-sp-a3" min="0" step="any" placeholder="${ar ? 'المبلغ 3 (اختياري)' : 'Amount 3 (opt)'}" /></div>
            <button type="submit" class="btn btn-primary btn-sm">+ ${ar ? 'تسجيل الفاتورة المقسّمة' : 'Log Split Receipt'}</button>
          </form>
        </div>

        <div class="card">
          <div class="card-header">
            <h3>📈 ${ar ? 'توقّع نمو ثروتك (12 - 36 شهر)' : 'Net Worth Wealth Forecast'}</h3>
            <span class="tag-emerald">${money(curNW)}</span>
          </div>
          ${renderForecastSVG(curNW, estMonthlySave, sk.forecastReturnPct || 0, money, ar)}
          <div class="form-row-2" style="margin-top:8px">
            <label class="field"><span>${ar ? 'العائد السنوي المتوقع (%)' : 'Expected Annual Return %'}</span><input type="number" id="sky-fc-rate" min="0" max="60" value="${sk.forecastReturnPct || 0}" /></label>
            <div class="field"><span>${ar ? 'تقدير التوفير الشهري' : 'Est. Monthly Save'}</span><strong>${money(estMonthlySave)}</strong></div>
          </div>
        </div>
      </div>`;
  }

  // Tab 4: OKR Goals Tree, Exam Auto-Pace Calculator & 30-Day Habit Matrix
  function renderOKRTab(wrap, state, ar) {
    const sk = ensureSkyState(state);
    const td = todayISO();
    const l30 = Array.from({ length: 30 }, (_, i) => addDays(td, i - 29));
    wrap.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <h3>🎯 ${ar ? 'أهداف OKR (هدف رئيسي ← نتائج قابلة للقياس)' : 'OKR Goals Tree'}</h3>
          <form id="sky-okr-form" class="inline-form" style="grid-template-columns:1fr auto">
            <input type="text" id="sky-okr-title" placeholder="${ar ? 'هدف الربع/السنة (مثلاً: إتقان الإنجليزي)' : 'Quarterly Objective...'}" required />
            <button type="submit" class="btn btn-primary btn-sm">+</button>
          </form>
          <div class="list-stack">${sk.okrs.map((o) => {
            const krs = o.krs || [];
            const pct = krs.length ? Math.round(krs.reduce((s, k) => s + Math.min(100, (k.cur / Math.max(1, k.target)) * 100), 0) / krs.length) : 0;
            return `<div class="okr-card">
              <div class="cat-bar-head"><strong>🎯 ${esc(o.title)}</strong><span><span class="tag-emerald">${pct}%</span> <button type="button" class="row-del" data-sky-del-okr="${esc(o.id)}">🗑</button></span></div>
              <div class="progress-bar" style="margin:6px 0"><div class="progress-fill ${pct >= 70 ? 'fill-emerald' : pct >= 40 ? 'fill-amber' : 'fill-indigo'}" style="width:${pct}%"></div></div>
              ${krs.map((k) => `<div class="bill-row" style="padding:5px 8px">
                <span>• ${esc(k.title)}</span>
                <span style="display:flex;gap:5px;align-items:center">
                  <button type="button" class="chip-btn" data-sky-kr-adj="${esc(o.id)}|${esc(k.id)}|-1">−</button>
                  <strong>${k.cur}/${k.target}</strong>
                  <button type="button" class="chip-btn" data-sky-kr-adj="${esc(o.id)}|${esc(k.id)}|1">+</button>
                  <button type="button" class="row-del" data-sky-del-kr="${esc(o.id)}|${esc(k.id)}">✕</button>
                </span>
              </div>`).join('')}
              <form class="inline-form sky-kr-form" data-okr-id="${esc(o.id)}" style="grid-template-columns:1fr 78px auto;margin-top:6px;margin-bottom:0">
                <input type="text" placeholder="${ar ? 'نتيجة مقاسة (KR)...' : 'Key Result...'}" required />
                <input type="number" min="1" value="10" required />
                <button type="submit" class="btn btn-soft btn-sm">+</button>
              </form>
            </div>`;
          }).join('') || `<div class="empty-state" style="padding:10px">—</div>`}</div>
        </div>

        <div class="card">
          <h3>📚 ${ar ? 'حاسبة خطة الامتحانات والمذاكرة اليومية' : 'Smart Exam Study-Pace Planner'}</h3>
          <form id="sky-exam-form" class="expense-form" style="margin-bottom:10px">
            <div class="form-row-2"><input type="text" id="sky-ex-title" placeholder="${ar ? 'المادة / الامتحان' : 'Exam / Course'}" required /><input type="date" id="sky-ex-date" required /></div>
            <div class="form-row-3"><input type="number" id="sky-ex-total" min="1" value="200" placeholder="${ar ? 'إجمالي ص' : 'Total pg'}" required /><input type="number" id="sky-ex-done" min="0" value="0" placeholder="${ar ? 'المذاكَر' : 'Done'}" /><button type="submit" class="btn btn-primary btn-sm">+ ${ar ? 'أضف' : 'Add'}</button></div>
          </form>
          <div class="list-stack">${sk.exams.map((ex) => {
            const leftDays = Math.max(1, diffDays(ex.date));
            const remPages = Math.max(0, ex.totalPages - ex.donePages);
            const perDay = Math.ceil(remPages / leftDays);
            const pct = Math.min(100, Math.round((ex.donePages / Math.max(1, ex.totalPages)) * 100));
            return `<div class="okr-card">
              <div class="cat-bar-head"><strong>📘 ${esc(ex.title)}</strong><span><span class="tag-emerald">${diffDays(ex.date) >= 0 ? `${diffDays(ex.date)}d` : (ar ? 'انتهى' : 'Past')}</span> <button type="button" class="row-del" data-sky-del-ex="${esc(ex.id)}">🗑</button></span></div>
              <div class="progress-bar" style="margin:6px 0"><div class="progress-fill fill-indigo" style="width:${pct}%"></div></div>
              <div class="cat-bar-head"><small>${ex.donePages}/${ex.totalPages} ${ar ? 'صفحة' : 'pg'} • ${ar ? 'مطلوب:' : 'Need:'} <strong>${perDay} ${ar ? 'ص/يوم' : 'pg/day'}</strong> (~${perDay * 4}m)</small>
                <span style="display:flex;gap:4px">
                  <button type="button" class="chip-btn" data-sky-ex-adj="${esc(ex.id)}|5">+5</button>
                  <button type="button" class="chip-btn" data-sky-ex-adj="${esc(ex.id)}|20">+20</button>
                </span>
              </div>
            </div>`;
          }).join('') || `<div class="empty-state" style="padding:10px">—</div>`}</div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3>🗓️ ${ar ? 'مصفوفة العادات (30 يوم) + أيام الراحة المسموحة' : '30-Day Habit Matrix & Rest-Day Skip'}</h3>
          <small class="subtitle">${ar ? 'اضغط 😴 لمنح نفسك يوم راحة اليوم بدون ما تنكسر السلسلة!' : 'Tap 😴 to skip today as a rest day without losing your streak!'}</small>
        </div>
        <div class="list-stack">${(state.habits || []).map((h) => {
          const rule = sk.habitRules[h.id] || { weeklyTarget: 7, skippedDates: [] };
          const skippedToday = (rule.skippedDates || []).includes(td);
          return `<div class="hm30-row">
            <div class="hm30-head">
              <strong>${esc(h.emoji || '⭐')} ${esc(h.name)}</strong>
              <span style="display:flex;gap:6px;align-items:center">
                <select class="hm30-freq" data-sky-hfreq="${esc(h.id)}" title="Weekly target">
                  ${[7, 6, 5, 4, 3, 2, 1].map((n) => `<option value="${n}" ${rule.weeklyTarget === n ? 'selected' : ''}>${n}x/${ar ? 'أسبوع' : 'wk'}</option>`).join('')}
                </select>
                <button type="button" class="chip-btn ${skippedToday ? 'active' : ''}" data-sky-hskip="${esc(h.id)}" title="Rest day today">😴</button>
              </span>
            </div>
            <div class="hm30-dots">${l30.map((dt) => {
              const ok = h.logs && h.logs[dt];
              const skp = (rule.skippedDates || []).includes(dt);
              return `<span class="hm30-d ${ok ? 'ok' : skp ? 'skip' : ''}" title="${dt}"></span>`;
            }).join('')}</div>
          </div>`;
        }).join('') || `<div class="empty-state" style="padding:10px">${ar ? 'أضف عادات من صفحة العادات أولاً' : 'Add habits first.'}</div>`}</div>
      </div>`;
  }

  // Tab 5: Obsidian-Style Second Brain + Day One "On This Day" & Gratitude
  function renderBrainTab(wrap, state, ar) {
    const sk = ensureSkyState(state);
    const td = todayISO();
    const grat = sk.gratitude[td] || ['', '', ''];
    const notes = sk.notes.filter((n) => !noteSearch || (n.title + ' ' + n.body + ' ' + (n.tags || '')).toLowerCase().includes(noteSearch.toLowerCase()));
    const selNote = sk.notes.find((n) => n.id === activeNoteId) || notes[0] || null;
    if (selNote) activeNoteId = selNote.id;

    // Backlinks calculation for Obsidian-style [[Title]]
    const backlinks = selNote ? sk.notes.filter((n) => n.id !== selNote.id && (n.body || '').includes(`[[${selNote.title}]]`)) : [];
    // On This Day memories from journal
    const jEntries = Object.entries(state.journal || {}).filter(([dt, j]) => dt !== td && (j.win || j.tomorrow));
    const flashbacks = [7, 30, 365].map((days) => ({ days, dt: addDays(td, -days), en: (state.journal || {})[addDays(td, -days)] })).filter((x) => x.en);
    const fallbackMem = !flashbacks.length && jEntries.length ? [{ days: null, dt: jEntries[jEntries.length - 1][0], en: jEntries[jEntries.length - 1][1] }] : [];
    const mems = flashbacks.length ? flashbacks : fallbackMem;

    wrap.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <h3>🙏 ${ar ? '3 سطور امتنان يومياً (Gratitude)' : 'Daily 3-Line Gratitude'}</h3>
            <span class="tag-emerald">${td}</span>
          </div>
          <form id="sky-grat-form" class="expense-form">
            <input type="text" id="sky-g1" value="${esc(grat[0] || '')}" placeholder="1. ${ar ? 'نعمة أو حاجة فرحتك اليوم...' : 'Something you are grateful for...'}" />
            <input type="text" id="sky-g2" value="${esc(grat[1] || '')}" placeholder="2. ${ar ? 'شخص أو لحظة حلوة...' : 'A person or good moment...'}" />
            <input type="text" id="sky-g3" value="${esc(grat[2] || '')}" placeholder="3. ${ar ? 'درس أو خطوة اتعلمتها...' : 'Something you learned...'}" />
            <button type="submit" class="btn btn-soft btn-sm">${ar ? 'حفظ الامتنان' : 'Save Gratitude'}</button>
          </form>
        </div>

        <div class="card">
          <h3>🕰️ ${ar ? 'في مثل هذا اليوم (On This Day)' : 'On This Day Flashback'}</h3>
          <div class="list-stack">${mems.map((m) => `<div class="journal-entry-card">
            <div class="journal-entry-head"><span>📅 ${esc(m.dt)} ${m.days ? `(${ar ? `منذ ${m.days} يوم` : `${m.days}d ago`})` : ''}</span><span>${esc(m.en.mood || '🙂')}</span></div>
            ${m.en.win ? `<p>${esc(m.en.win)}</p>` : ''}${m.en.tomorrow ? `<p>→ ${esc(m.en.tomorrow)}</p>` : ''}
          </div>`).join('') || `<div class="empty-state" style="padding:12px">${ar ? 'اكتب في المفكرة اليومية وستظهر ذكرياتك هنا تلقائياً!' : 'Write daily journal entries to see flashbacks here!'}</div>`}</div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3>🧠 ${ar ? 'العقل الثاني والملاحظات المترابطة ([[wikilinks]])' : 'Second Brain Vault ([[wikilinks]])'}</h3>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <input type="search" id="sky-note-search" value="${esc(noteSearch)}" placeholder="${ar ? 'بحث أو #tag...' : 'Search or #tag...'}" style="width:160px;padding:6px 10px" />
            <button type="button" class="btn btn-primary btn-sm" id="sky-new-note">+ ${ar ? 'ملاحظة' : 'Note'}</button>
          </div>
        </div>
        ${(window.STG_APEX && notes.length) ? window.STG_APEX.renderGraphSVG(notes, selNote ? selNote.id : null, ar) : ''}
        <div class="brain-layout">
          <div class="brain-list">${notes.map((n) => `<button type="button" class="brain-item ${selNote && selNote.id === n.id ? 'active' : ''}" data-sky-pick-note="${esc(n.id)}">
            <strong>${esc(n.title || 'Untitled')}</strong>
            <small>${esc(n.tags || '')} • ${esc(n.updated || '')}</small>
          </button>`).join('') || `<div class="empty-state" style="padding:10px">—</div>`}</div>
          <div class="brain-editor">${selNote ? `
            <input type="text" id="sky-note-title" value="${esc(selNote.title)}" placeholder="${ar ? 'عنوان الملاحظة' : 'Note title'}" style="font-weight:800;font-size:1.05rem;margin-bottom:8px" />
            <input type="text" id="sky-note-tags" value="${esc(selNote.tags || '')}" placeholder="#study #ideas #goals" style="margin-bottom:8px" />
            <textarea id="sky-note-body" rows="8" placeholder="${ar ? 'اكتب أفكارك هنا... اربط ملاحظة أخرى بـ [[اسم الملاحظة]]' : 'Write here... link other notes with [[Note Title]]'}">${esc(selNote.body || '')}</textarea>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;flex-wrap:wrap;gap:8px">
              <small class="subtitle">${(selNote.body || '').trim() ? (selNote.body.trim().split(/\s+/).length) : 0} ${ar ? 'كلمة' : 'words'}</small>
              <div style="display:flex;gap:6px">
                <button type="button" class="btn btn-primary btn-sm" id="sky-save-note">${ar ? 'حفظ' : 'Save'}</button>
                <button type="button" class="btn btn-danger-outline btn-sm" data-sky-del-note="${esc(selNote.id)}">🗑</button>
              </div>
            </div>
            ${backlinks.length ? `<div class="backlinks-box"><strong>🔗 ${ar ? 'روابط خلفية (Backlinks):' : 'Backlinks:'}</strong> ${backlinks.map((b) => `<button type="button" class="chip-btn" data-sky-pick-note="${esc(b.id)}">[[${esc(b.title)}]]</button>`).join(' ')}</div>` : ''}
          ` : `<div class="empty-state">${ar ? 'اضغط "+ ملاحظة" لبدء بناء عقلك الثاني' : 'Click "+ Note" to start your Second Brain'}</div>`}</div>
        </div>
      </div>`;
  }

  // Tab 6: Islamic Growth Plus & App Health Diagnostics
  function renderIslamAndHealthTab(wrap, state, ar) {
    const sk = ensureSkyState(state);
    const td = todayISO();
    const sun = sk.sunnahLogs[td] || {};
    const fastTip = getSunnahFastTip(ar);
    const kd = Math.max(1, Number(sk.khatmahDays) || 30);
    const pgPerDay = Math.ceil(604 / kd);
    const pgPerPrayer = (pgPerDay / 5).toFixed(1);
    const hs = calcHealthStats(state, ar);

    const sunItems = [
      { k: 'duha', ico: '☀️', label: ar ? 'صلاة الضحى' : 'Duha Prayer' },
      { k: 'rawatib', ico: '🕌', label: ar ? 'السنن الرواتب (12 ركعة)' : 'Rawatib Sunnah (12)' },
      { k: 'witr', ico: '🌙', label: ar ? 'صلاة الوتر / قيام الليل' : 'Witr / Night Prayer' },
      { k: 'fast', ico: '🥤', label: ar ? 'صيام سنة اليوم' : 'Sunnah Fasting Today' },
    ];

    wrap.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <div class="card-header"><h3>🌙 ${ar ? 'السنن اليومية وصيام التطوع' : 'Sunnah Prayers & Fasting'}</h3></div>
          ${fastTip ? `<div class="alert-banner alert-prayer" style="margin-bottom:10px">${fastTip}</div>` : ''}
          <div class="list-stack">${sunItems.map((it) => `
            <label class="mod-toggle" style="padding:10px 12px;border:1px solid var(--border);border-radius:10px;background:var(--surface-2)">
              <input type="checkbox" data-sky-sunnah="${it.k}" ${sun[it.k] ? 'checked' : ''} />
              <span>${it.ico} ${it.label}</span>
            </label>`).join('')}</div>
        </div>

        <div class="card">
          <div class="card-header"><h3>📖 ${ar ? 'مولّد خطة ختم القرآن (Khatmah Planner)' : 'Quran Khatmah Pace Calculator'}</h3></div>
          <label class="field"><span>${ar ? 'عايز تختم القرآن في كام يوم؟' : 'Finish Khatmah in how many days?'}</span>
            <input type="number" id="sky-kh-days" min="3" max="365" value="${kd}" />
          </label>
          <div class="mini-stats" style="margin-top:12px">
            <div class="mini-stat"><span class="mini-stat-label">${ar ? 'صفحات / يوم' : 'Pages / Day'}</span><strong>${pgPerDay}</strong></div>
            <div class="mini-stat"><span class="mini-stat-label">${ar ? 'صفحات بعد كل صلاة' : 'Per Prayer'}</span><strong>${pgPerPrayer}</strong></div>
            <div class="mini-stat"><span class="mini-stat-label">${ar ? 'دقائق يومياً' : 'Est. Min/Day'}</span><strong>~${pgPerDay * 2}m</strong></div>
          </div>
          <div class="quick-amounts" style="margin-top:10px">
            <button type="button" class="chip-btn" data-sky-kh-set="10">10 ${ar ? 'أيام' : 'd'}</button>
            <button type="button" class="chip-btn" data-sky-kh-set="15">15 ${ar ? 'يوم' : 'd'}</button>
            <button type="button" class="chip-btn" data-sky-kh-set="30">30 ${ar ? 'يوم' : 'd'}</button>
            <button type="button" class="chip-btn" data-sky-kh-set="60">60 ${ar ? 'يوم' : 'd'}</button>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><h3>🩺 ${ar ? 'صحة التطبيق والتخزين (App Diagnostics)' : 'App Health & Storage Diagnostics'}</h3></div>
        <div class="extras-grid">
          <div class="mini-stat"><span class="mini-stat-label">${ar ? 'حجم التخزين المحلي' : 'Local Storage'}</span><strong>${hs.kb} KB (${hs.pct}%)</strong></div>
          <div class="mini-stat"><span class="mini-stat-label">${ar ? 'إجمالي السجلات' : 'Total Records'}</span><strong>${hs.totalItems}</strong></div>
          <div class="mini-stat"><span class="mini-stat-label">${ar ? 'آخر نسخة احتياطية' : 'Last Backup'}</span><strong>${hs.bkLabel}</strong></div>
          <div class="mini-stat"><span class="mini-stat-label">${ar ? 'فحص التواريخ' : 'Data Integrity'}</span><strong>${hs.badExpenses === 0 ? '100% ✅' : `⚠️ ${hs.badExpenses}`}</strong></div>
        </div>
        <div class="progress-bar" style="margin-top:12px"><div class="progress-fill ${hs.pct > 75 ? 'fill-rose' : 'fill-emerald'}" style="width:${Math.max(2, hs.pct)}%"></div></div>
      </div>`;
  }

  // ---------- Unified Event Binder ----------
  function bindEvents(ctx) {
    const { getState, save, renderAll, toast, ar, getMoney, getAllCats, onJumpView, scoreFn } = ctx;

    document.addEventListener('click', (e) => {
      const jump = e.target.closest('[data-sky-jump]');
      if (jump) {
        activeTab = jump.dataset.skyJump;
        onJumpView('prohub');
        return;
      }
      const tab = e.target.closest('[data-sky-tab]');
      if (tab) { activeTab = tab.dataset.skyTab; renderHub({ state: getState(), money: getMoney(), allCats: getAllCats(), ar: ar(), scoreFn }); return; }

      const st = getState(), sk = ensureSkyState(st);

      // RPG Buy / Delete reward
      const buyRw = e.target.closest('[data-sky-buy-rw]');
      if (buyRw) {
        const rw = sk.rewards.find((x) => x.id === buyRw.dataset.skyBuyRw);
        if (rw && sk.gold >= rw.cost) {
          awardGold(st, -rw.cost, 'buy');
          sk.rewardLog.unshift({ emoji: rw.emoji, title: rw.title, cost: rw.cost, date: todayISO() });
          save(); renderHub({ state: st, money: getMoney(), allCats: getAllCats(), ar: ar() });
          toast(ar() ? `🎉 بالعافية عليك: ${rw.title}` : `🎉 Redeemed: ${rw.title}`);
        }
        return;
      }
      const delRw = e.target.closest('[data-sky-del-rw]');
      if (delRw) { sk.rewards = sk.rewards.filter((x) => x.id !== delRw.dataset.skyDelRw); save(); renderHub({ state: st, money: getMoney(), allCats: getAllCats(), ar: ar() }); return; }

      // Routine Player controls
      const startRt = e.target.closest('[data-sky-start-rt]');
      if (startRt) {
        const rt = sk.routines.find((x) => x.id === startRt.dataset.skyStartRt);
        if (rt && rt.steps.length) {
          stopRoutinePlayer();
          rp.activeRoutineId = rt.id; rp.stepIdx = 0; rp.remainingSec = (Number(rt.steps[0].mins) || 1) * 60;
          renderHub({ state: st, money: getMoney(), allCats: getAllCats(), ar: ar() });
        }
        return;
      }
      const delRt = e.target.closest('[data-sky-del-rt]');
      if (delRt) { sk.routines = sk.routines.filter((x) => x.id !== delRt.dataset.skyDelRt); if (rp.activeRoutineId === delRt.dataset.skyDelRt) { stopRoutinePlayer(); rp.activeRoutineId = null; } save(); renderHub({ state: st, money: getMoney(), allCats: getAllCats(), ar: ar() }); return; }
      const delRs = e.target.closest('[data-sky-del-rstep]');
      if (delRs) {
        const [rid, sid] = delRs.dataset.skyDelRstep.split('|');
        const rt = sk.routines.find((x) => x.id === rid);
        if (rt) { rt.steps = rt.steps.filter((x) => x.id !== sid); save(); renderHub({ state: st, money: getMoney(), allCats: getAllCats(), ar: ar() }); }
        return;
      }
      if (e.target.closest('#sky-rp-close')) { stopRoutinePlayer(); rp.activeRoutineId = null; renderHub({ state: st, money: getMoney(), allCats: getAllCats(), ar: ar() }); return; }
      if (e.target.closest('#sky-rp-toggle')) {
        if (rp.running) stopRoutinePlayer();
        else {
          rp.running = true;
          rp.timerId = setInterval(() => {
            rp.remainingSec -= 1;
            const c = document.getElementById('sky-rp-clock');
            if (c) c.textContent = fmtSec(rp.remainingSec);
            const curRt = sk.routines.find((x) => x.id === rp.activeRoutineId);
            const curSt = curRt && curRt.steps[rp.stepIdx];
            const bar = document.getElementById('sky-rp-bar');
            if (bar && curSt) {
              const tot = Math.max(1, (Number(curSt.mins) || 1) * 60);
              bar.style.width = `${Math.min(100, Math.round(((tot - rp.remainingSec) / tot) * 100))}%`;
            }
            if (rp.remainingSec <= 0) {
              playRoutineChime();
              advanceRoutineStep(st, save, toast, ar, getMoney, getAllCats);
            }
          }, 1000);
        }
        renderHub({ state: st, money: getMoney(), allCats: getAllCats(), ar: ar() });
        return;
      }
      if (e.target.closest('#sky-rp-done') || e.target.closest('#sky-rp-skip')) {
        advanceRoutineStep(st, save, toast, ar, getMoney, getAllCats);
        return;
      }

      // OKRs & Exams
      const delOkr = e.target.closest('[data-sky-del-okr]');
      if (delOkr) { sk.okrs = sk.okrs.filter((x) => x.id !== delOkr.dataset.skyDelOkr); save(); renderHub({ state: st, money: getMoney(), allCats: getAllCats(), ar: ar() }); return; }
      const krAdj = e.target.closest('[data-sky-kr-adj]');
      if (krAdj) {
        const [oid, kid, d] = krAdj.dataset.skyKrAdj.split('|');
        const o = sk.okrs.find((x) => x.id === oid);
        const k = o && (o.krs || []).find((x) => x.id === kid);
        if (k) { k.cur = Math.max(0, k.cur + Number(d)); save(); renderHub({ state: st, money: getMoney(), allCats: getAllCats(), ar: ar() }); }
        return;
      }
      const delKr = e.target.closest('[data-sky-del-kr]');
      if (delKr) {
        const [oid, kid] = delKr.dataset.skyDelKr.split('|');
        const o = sk.okrs.find((x) => x.id === oid);
        if (o) { o.krs = (o.krs || []).filter((x) => x.id !== kid); save(); renderHub({ state: st, money: getMoney(), allCats: getAllCats(), ar: ar() }); }
        return;
      }
      const delEx = e.target.closest('[data-sky-del-ex]');
      if (delEx) { sk.exams = sk.exams.filter((x) => x.id !== delEx.dataset.skyDelEx); save(); renderHub({ state: st, money: getMoney(), allCats: getAllCats(), ar: ar() }); return; }
      const exAdj = e.target.closest('[data-sky-ex-adj]');
      if (exAdj) {
        const [eid, add] = exAdj.dataset.skyExAdj.split('|');
        const ex = sk.exams.find((x) => x.id === eid);
        if (ex) { ex.donePages = Math.min(ex.totalPages, (ex.donePages || 0) + Number(add)); awardGold(st, 5); save(); renderHub({ state: st, money: getMoney(), allCats: getAllCats(), ar: ar() }); toast(`+${add} ${ar() ? 'صفحة' : 'pg'} • +5 🪙`); }
        return;
      }
      const hSkip = e.target.closest('[data-sky-hskip]');
      if (hSkip) {
        const hid = hSkip.dataset.skyHskip, td = todayISO();
        sk.habitRules[hid] = sk.habitRules[hid] || { weeklyTarget: 7, skippedDates: [] };
        const arr = sk.habitRules[hid].skippedDates;
        sk.habitRules[hid].skippedDates = arr.includes(td) ? arr.filter((x) => x !== td) : [...arr, td];
        save(); renderHub({ state: st, money: getMoney(), allCats: getAllCats(), ar: ar() });
        return;
      }

      // Second Brain Notes
      if (e.target.closest('#sky-new-note')) {
        const n = { id: uid(), title: ar() ? `ملاحظة ${sk.notes.length + 1}` : `Note ${sk.notes.length + 1}`, tags: '', body: '', updated: todayISO() };
        sk.notes.unshift(n); activeNoteId = n.id; save(); renderHub({ state: st, money: getMoney(), allCats: getAllCats(), ar: ar() });
        return;
      }
      const pNote = e.target.closest('[data-sky-pick-note]');
      if (pNote) { activeNoteId = pNote.dataset.skyPickNote; renderHub({ state: st, money: getMoney(), allCats: getAllCats(), ar: ar() }); return; }
      if (e.target.closest('#sky-save-note')) {
        const n = sk.notes.find((x) => x.id === activeNoteId);
        if (n) {
          n.title = document.getElementById('sky-note-title')?.value.trim() || 'Untitled';
          n.tags = document.getElementById('sky-note-tags')?.value.trim() || '';
          n.body = document.getElementById('sky-note-body')?.value || '';
          n.updated = todayISO();
          save(); renderHub({ state: st, money: getMoney(), allCats: getAllCats(), ar: ar() });
          toast(ar() ? '🧠 تم حفظ الملاحظة' : '🧠 Note saved');
        }
        return;
      }
      const delNote = e.target.closest('[data-sky-del-note]');
      if (delNote) { sk.notes = sk.notes.filter((x) => x.id !== delNote.dataset.skyDelNote); activeNoteId = null; save(); renderHub({ state: st, money: getMoney(), allCats: getAllCats(), ar: ar() }); return; }

      // Khatmah quick buttons
      const khBtn = e.target.closest('[data-sky-kh-set]');
      if (khBtn) { sk.khatmahDays = Number(khBtn.dataset.skyKhSet); save(); renderHub({ state: st, money: getMoney(), allCats: getAllCats(), ar: ar() }); return; }
    });

    document.addEventListener('submit', (e) => {
      const f = e.target; if (!f) return;
      const st = getState(), sk = ensureSkyState(st);

      if (f.id === 'sky-reward-form') {
        e.preventDefault();
        sk.rewards.push({ id: uid(), emoji: document.getElementById('sky-rw-emoji').value, title: document.getElementById('sky-rw-title').value.trim(), cost: Math.max(5, Number(document.getElementById('sky-rw-cost').value) || 50) });
        save(); renderHub({ state: st, money: getMoney(), allCats: getAllCats(), ar: ar() });
      } else if (f.id === 'sky-rt-form') {
        e.preventDefault();
        sk.routines.push({ id: uid(), name: document.getElementById('sky-rt-name').value.trim(), steps: [{ id: uid(), title: ar() ? 'خطوة 1' : 'Step 1', mins: 5 }] });
        save(); renderHub({ state: st, money: getMoney(), allCats: getAllCats(), ar: ar() });
      } else if (f.classList && f.classList.contains('sky-rstep-form')) {
        e.preventDefault();
        const rt = sk.routines.find((x) => x.id === f.dataset.rtId);
        const inp = f.querySelector('input[type="text"]'), num = f.querySelector('input[type="number"]');
        if (rt && inp && inp.value.trim()) {
          rt.steps.push({ id: uid(), title: inp.value.trim(), mins: Math.max(1, Number(num.value) || 5) });
          save(); renderHub({ state: st, money: getMoney(), allCats: getAllCats(), ar: ar() });
        }
      } else if (f.id === 'sky-split-form') {
        e.preventDefault();
        const note = document.getElementById('sky-sp-note').value.trim();
        const pairs = [
          [document.getElementById('sky-sp-c1').value, Number(document.getElementById('sky-sp-a1').value)],
          [document.getElementById('sky-sp-c2').value, Number(document.getElementById('sky-sp-a2').value)],
          [document.getElementById('sky-sp-c3').value, Number(document.getElementById('sky-sp-a3').value)],
        ].filter(([, a]) => a > 0);
        pairs.forEach(([cat, amt]) => st.expenses.push({ id: uid(), amount: amt, category: cat, note: `${note} (split)`, date: todayISO() }));
        save(); renderAll(); toast(ar() ? `🧾 تم تسجيل ${pairs.length} أجزاء بنجاح` : `🧾 Logged ${pairs.length} split items`);
      } else if (f.id === 'sky-okr-form') {
        e.preventDefault();
        sk.okrs.unshift({ id: uid(), title: document.getElementById('sky-okr-title').value.trim(), krs: [] });
        save(); renderHub({ state: st, money: getMoney(), allCats: getAllCats(), ar: ar() });
      } else if (f.classList && f.classList.contains('sky-kr-form')) {
        e.preventDefault();
        const o = sk.okrs.find((x) => x.id === f.dataset.okrId);
        const inp = f.querySelector('input[type="text"]'), num = f.querySelector('input[type="number"]');
        if (o && inp && inp.value.trim()) {
          o.krs = o.krs || [];
          o.krs.push({ id: uid(), title: inp.value.trim(), cur: 0, target: Math.max(1, Number(num.value) || 10) });
          save(); renderHub({ state: st, money: getMoney(), allCats: getAllCats(), ar: ar() });
        }
      } else if (f.id === 'sky-exam-form') {
        e.preventDefault();
        sk.exams.push({ id: uid(), title: document.getElementById('sky-ex-title').value.trim(), date: document.getElementById('sky-ex-date').value, totalPages: Math.max(1, Number(document.getElementById('sky-ex-total').value) || 100), donePages: Math.max(0, Number(document.getElementById('sky-ex-done').value) || 0) });
        save(); renderHub({ state: st, money: getMoney(), allCats: getAllCats(), ar: ar() });
      } else if (f.id === 'sky-grat-form') {
        e.preventDefault();
        sk.gratitude[todayISO()] = [document.getElementById('sky-g1').value.trim(), document.getElementById('sky-g2').value.trim(), document.getElementById('sky-g3').value.trim()];
        awardGold(st, 10); save(); toast(ar() ? '🙏 تم حفظ الامتنان (+10 🪙)' : '🙏 Saved (+10 🪙)');
      }
    });

    document.addEventListener('change', (e) => {
      const t = e.target; if (!t) return;
      const st = getState(), sk = ensureSkyState(st);
      if (t.dataset && t.dataset.skyEnvLimit) {
        const cid = t.dataset.skyEnvLimit;
        sk.envelopes[cid] = { ...(sk.envelopes[cid] || { rollover: true }), limit: Math.max(0, Number(t.value) || 0) };
        save(); renderHub({ state: st, money: getMoney(), allCats: getAllCats(), ar: ar() });
      } else if (t.dataset && t.dataset.skyEnvRoll) {
        const cid = t.dataset.skyEnvRoll;
        sk.envelopes[cid] = { ...(sk.envelopes[cid] || { limit: 0 }), rollover: t.checked };
        save(); renderHub({ state: st, money: getMoney(), allCats: getAllCats(), ar: ar() });
      } else if (t.id === 'sky-fc-rate') {
        sk.forecastReturnPct = Math.max(0, Math.min(60, Number(t.value) || 0));
        save(); renderHub({ state: st, money: getMoney(), allCats: getAllCats(), ar: ar() });
      } else if (t.dataset && t.dataset.skyHfreq) {
        const hid = t.dataset.skyHfreq;
        sk.habitRules[hid] = { ...(sk.habitRules[hid] || { skippedDates: [] }), weeklyTarget: Number(t.value) || 7 };
        save();
      } else if (t.dataset && t.dataset.skySunnah) {
        const td = todayISO();
        sk.sunnahLogs[td] = sk.sunnahLogs[td] || {};
        const was = Boolean(sk.sunnahLogs[td][t.dataset.skySunnah]);
        sk.sunnahLogs[td][t.dataset.skySunnah] = t.checked;
        if (!was && t.checked) awardGold(st, 10);
        save(); toast(t.checked ? (ar() ? '🌙 تقبّل الله (+10 🪙)' : '🌙 +10 🪙') : '✓');
      } else if (t.id === 'sky-kh-days') {
        sk.khatmahDays = Math.max(3, Math.min(365, Number(t.value) || 30));
        save(); renderHub({ state: st, money: getMoney(), allCats: getAllCats(), ar: ar() });
      }
    });

    document.addEventListener('input', (e) => {
      if (e.target && e.target.id === 'sky-note-search') {
        noteSearch = e.target.value;
        renderHub({ state: getState(), money: getMoney(), allCats: getAllCats(), ar: ar() });
      }
    });
  }

  function advanceRoutineStep(state, save, toast, ar, getMoney, getAllCats) {
    stopRoutinePlayer();
    const sk = ensureSkyState(state);
    const rt = sk.routines.find((x) => x.id === rp.activeRoutineId);
    if (!rt) return;
    if (rp.stepIdx + 1 < rt.steps.length) {
      rp.stepIdx++;
      rp.remainingSec = (Number(rt.steps[rp.stepIdx].mins) || 1) * 60;
      renderHub({ state, money: getMoney(), allCats: getAllCats(), ar: ar() });
    } else {
      rp.activeRoutineId = null; rp.stepIdx = 0; rp.remainingSec = 0;
      sk.routineHistory.unshift({ id: uid(), name: rt.name, date: todayISO() });
      awardGold(state, 30, 'routine');
      save(); renderHub({ state, money: getMoney(), allCats: getAllCats(), ar: ar() });
      toast(ar() ? '🎉 بطل! أنهيت الروتين بالكامل (+30 🪙)' : '🎉 Routine complete! (+30 🪙)');
    }
  }

  return {
    ensureSkyState, setTab, getTab, awardGold, updateTopbarGold,
    renderOverviewBriefing, renderHub, bindEvents, snapshotNetWorth,
  };
})();
