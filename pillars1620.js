/* Pillars 16–20 Pro Pack for Step to Grow (Qadam / قَدَم)
 * - Pillar 16 (Languages, Travel & Experiences): Vocab Bank w/ Flashcard Flip, Bucket List, Travel Packing Checklist (in life tab)
 * - Pillar 17 (Social, Family & Challenges): Stay-in-Touch Relationships CRM, Gift Ideas Log, Shareable Group Challenge Text (in life tab)
 * - Pillar 18 (Gamification, RPG & Rewards): Daily Side Quest, Boss Fight Weekly HP Bar, Unlockable Titles, Skill Tree XP (in view-growth)
 * - Pillar 19 (Analytics, Reports & Dashboards): 90-Day Contribution Heatmap SVG, Best/Worst Weekday Chart, Printable Summary (in analytics tab)
 * - Pillar 20 (Smart Advisor, Security & Platform): Rule-Based Priority Advisor, Duplicate/Data Integrity Scanner, Storage Breakdown Chart (in analytics tab)
 */
window.STG_P1620 = (() => {
  'use strict';

  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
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
  const diffDays = (fromIso, toIso = todayISO()) => Math.round((new Date(toIso + 'T12:00:00') - new Date(fromIso + 'T12:00:00')) / 86400000);

  const SIDE_QUESTS = [
    { ar: 'اشرب 8 أكواب ماء كاملة اليوم', en: 'Drink 8 cups of water today' },
    { ar: 'أنجز جلسة تركيز 25 دقيقة بدون هاتف', en: 'Complete 25m phone-free focus' },
    { ar: 'اتصل أو اطمئن على شخص عزيز عليك', en: 'Check in with someone you love' },
    { ar: 'اقرأ 10 صفحات من أي كتاب مفيد', en: 'Read 10 pages of a good book' },
    { ar: 'رتّب مكتبك أو غرفتك لمدة 10 دقائق', en: 'Tidy your workspace for 10m' },
    { ar: 'اكتب 3 أشياء ممتن لها اليوم', en: 'Write 3 gratitude lines today' },
  ];

  const TITLES = [
    { id: 'starter', ar: '🌱 مبتدئ طموح', en: '🌱 Rising Starter', req: 0 },
    { id: 'consistent', ar: '🔥 صياد العادات', en: '🔥 Habit Hunter', req: 5 },
    { id: 'scholar', ar: '📚 باحث المعرفة', en: '📚 Knowledge Seeker', req: 10 },
    { id: 'guardian', ar: '🕌 محارب الفجر', en: '🕌 Dawn Guardian', req: 15 },
    { id: 'legend', ar: '👑 أسطورة الإنتاجية', en: '👑 Productivity Legend', req: 25 },
  ];

  let flippedWordId = null;

  function ensureState(state) {
    state.p1620 = state.p1620 || {};
    const p = state.p1620;
    // Pillar 16: Languages, Travel & Experiences
    if (!Array.isArray(p.vocab)) p.vocab = [];
    if (!Array.isArray(p.bucket)) p.bucket = [];
    if (!Array.isArray(p.packing)) {
      p.packing = [
        { id: 'pk_pass', text: 'بطاقة الهوية / جواز السفر', done: false },
        { id: 'pk_chg', text: 'شاحن الموبايل + باور بانك', done: false },
        { id: 'pk_med', text: 'أدوية / إسعافات أولية', done: false },
      ];
    }
    // Pillar 17: Social & Family
    if (!Array.isArray(p.contacts)) p.contacts = [];
    if (!Array.isArray(p.gifts)) p.gifts = [];
    // Pillar 18: Gamification & RPG
    if (!p.sideQuest || p.sideQuest.date !== todayISO()) {
      const idx = Math.floor(Math.random() * SIDE_QUESTS.length);
      p.sideQuest = { date: todayISO(), idx, claimed: false };
    }
    if (!p.equippedTitle) p.equippedTitle = 'starter';
    if (!p.boss || typeof p.boss !== 'object') {
      p.boss = { name: 'تنين التسويف', maxHp: 10, hp: 10, reward: 60 };
    }
    return p;
  }

  // ---------- PILLARS 16 & 17: Life Tab (in view-prohub) ----------
  function renderLifeTab(wrap, state, money, ar) {
    const p = ensureState(state);
    const td = todayISO();
    const dueContacts = p.contacts.filter((c) => !c.lastDate || diffDays(c.lastDate, td) >= (Number(c.freqDays) || 14));

    wrap.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <h3>🌍 ${ar ? 'بنك الكلمات واللغات (Flashcards)' : 'Language Vocab Bank'}</h3>
            <span class="tag-emerald">${p.vocab.filter((v) => v.mastered).length}/${p.vocab.length}</span>
          </div>
          <form id="p16-voc-form" class="form-row-3" style="margin-bottom:10px">
            <input type="text" id="p16-v-word" placeholder="${ar ? 'الكلمة الأجنبية' : 'Word'}" required />
            <input type="text" id="p16-v-mean" placeholder="${ar ? 'المعنى' : 'Meaning'}" required />
            <input type="text" id="p16-v-lang" placeholder="EN/DE/FR" value="EN" />
            <button type="submit" class="btn btn-primary btn-sm">+ ${ar ? 'إضافة' : 'Add'}</button>
          </form>
          <div class="list-stack">${p.vocab.map((v) => {
            const flipped = flippedWordId === v.id;
            return `<div class="bill-row ${v.mastered ? 'paid' : ''}">
              <button type="button" class="btn btn-ghost btn-sm" data-p16-v-flip="${esc(v.id)}" style="text-align:start;flex:1;justify-content:flex-start">
                <strong>${flipped ? `💡 ${esc(v.meaning)}` : `🔤 ${esc(v.word)}`}</strong>
                <small class="subtitle" style="margin-inline-start:6px">[${esc(v.lang || 'EN')}]</small>
              </button>
              <span style="display:flex;gap:4px">
                <button type="button" class="chip-btn ${v.mastered ? 'active' : ''}" data-p16-v-mas="${esc(v.id)}">✓</button>
                <button type="button" class="row-del" data-p16-v-del="${esc(v.id)}">🗑</button>
              </span>
            </div>`;
          }).join('') || `<div class="empty-state" style="padding:8px">${ar ? 'أضف كلمة واضغط عليها لقلب البطاقة!' : 'Add a word and click to flip!'}</div>`}</div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3>✈️ ${ar ? 'قائمة أمنيات الحياة + حقيبة السفر' : 'Bucket List & Packing'}</h3>
            <span class="tag-emerald">${p.bucket.filter((b) => b.done).length}/${p.bucket.length}</span>
          </div>
          <form id="p16-bk-form" class="form-row-2" style="margin-bottom:8px">
            <input type="text" id="p16-bk-txt" placeholder="${ar ? 'حلم أو تجربة تريد تحقيقها...' : 'Bucket list dream...'}" required />
            <button type="submit" class="btn btn-primary btn-sm">+ ${ar ? 'إضافة أمنية' : 'Add'}</button>
          </form>
          <div class="list-stack" style="margin-bottom:10px">${p.bucket.map((b) => `<div class="bill-row ${b.done ? 'paid' : ''}">
            <button type="button" class="task-check ${b.done ? 'checked' : ''}" data-p16-bk-tog="${esc(b.id)}">${b.done ? '✓' : ''}</button>
            <span style="flex:1;margin-inline-start:8px">${esc(b.text)}</span>
            <button type="button" class="row-del" data-p16-bk-del="${esc(b.id)}">🗑</button>
          </div>`).join('')}</div>
          <hr class="divider" />
          <h4 style="margin-bottom:6px">🧳 ${ar ? 'تجهيز حقيبة السفر' : 'Packing Checklist'}</h4>
          <form id="p16-pk-form" class="form-row-2" style="margin-bottom:8px">
            <input type="text" id="p16-pk-txt" placeholder="${ar ? 'عنصر جديد للحقيبة...' : 'Packing item...'}" required />
            <button type="submit" class="btn btn-soft btn-sm">+ ${ar ? 'إضافة' : 'Add'}</button>
          </form>
          <div class="chip-grid">${p.packing.map((pk) => `<button type="button" class="habit-chip ${pk.done ? 'done' : ''}" data-p16-pk-tog="${esc(pk.id)}">${pk.done ? '✓' : '🧳'} ${esc(pk.text)}</button>`).join('')}</div>
        </div>
      </div>

      <div class="grid-2" style="margin-top:14px">
        <div class="card">
          <div class="card-header">
            <h3>👥 ${ar ? 'صلة الرحم والأصدقاء (Stay-in-Touch)' : 'Relationships CRM'}</h3>
            <span class="${dueContacts.length ? 'priority-badge prio-high' : 'tag-emerald'}">${dueContacts.length} ${ar ? 'يستحق التواصل' : 'due'}</span>
          </div>
          <form id="p17-ct-form" class="form-row-3" style="margin-bottom:10px">
            <input type="text" id="p17-ct-name" placeholder="${ar ? 'الاسم (أمي، صديق...)' : 'Name'}" required />
            <select id="p17-ct-rel"><option value="family">${ar ? 'عائلة' : 'Family'}</option><option value="friend">${ar ? 'صديق' : 'Friend'}</option><option value="mentor">${ar ? 'مرشد / زميل' : 'Mentor'}</option></select>
            <input type="number" id="p17-ct-freq" value="7" min="1" placeholder="${ar ? 'كل كام يوم' : 'Days'}" />
            <button type="submit" class="btn btn-primary btn-sm">+ ${ar ? 'إضافة' : 'Add'}</button>
          </form>
          <div class="list-stack">${p.contacts.map((c) => {
            const ago = c.lastDate ? diffDays(c.lastDate, td) : null;
            const due = ago === null || ago >= (Number(c.freqDays) || 7);
            return `<div class="bill-row">
              <div><strong>${due ? '🔔' : '💚'} ${esc(c.name)}</strong><div class="subtitle" style="font-size:0.75rem">${esc(c.rel)} • ${ar ? `كل ${c.freqDays} يوم` : `every ${c.freqDays}d`}${ago !== null ? ` • ${ar ? `منذ ${ago} ي` : `${ago}d ago`}` : ''}</div></div>
              <span style="display:flex;gap:5px;align-items:center">
                <button type="button" class="btn btn-soft btn-sm" data-p17-ct-ping="${esc(c.id)}">✓ ${ar ? 'تواصلت الآن' : 'Reached Out'}</button>
                <button type="button" class="row-del" data-p17-ct-del="${esc(c.id)}">🗑</button>
              </span>
            </div>`;
          }).join('') || `<div class="empty-state" style="padding:8px">—</div>`}</div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3>🎁 ${ar ? 'أفكار الهدايا والمناسبات + تحدي الأصحاب' : 'Gift Ideas & Shareable Challenge'}</h3>
          </div>
          <form id="p17-gf-form" class="form-row-3" style="margin-bottom:10px">
            <input type="text" id="p17-gf-person" placeholder="${ar ? 'لمن؟' : 'For who?'}" required />
            <input type="text" id="p17-gf-idea" placeholder="${ar ? 'فكرة الهدية' : 'Gift idea'}" required />
            <input type="number" id="p17-gf-bud" placeholder="${ar ? 'الميزانية' : 'Budget'}" />
            <button type="submit" class="btn btn-primary btn-sm">+ ${ar ? 'حفظ' : 'Save'}</button>
          </form>
          <div class="list-stack" style="margin-bottom:10px">${p.gifts.map((g) => `<div class="bill-row">
            <span>🎁 <strong>${esc(g.person)}</strong>: ${esc(g.idea)} ${g.budget ? `<small class="tag-emerald">${money(g.budget)}</small>` : ''}</span>
            <button type="button" class="row-del" data-p17-gf-del="${esc(g.id)}">🗑</button>
          </div>`).join('')}</div>
          <button type="button" class="btn btn-primary btn-sm" id="p17-copy-share">📲 ${ar ? 'نسخ بطاقة التحدي لمشاركتها مع أصحابك (واتساب)' : 'Copy WhatsApp Challenge Card'}</button>
        </div>
      </div>`;
  }

  // ---------- PILLAR 18: Gamification & RPG Pro (inside view-growth) ----------
  function renderRPGPanel(ctx) {
    const el = document.getElementById('p1620-rpg-panel');
    if (!el) return;
    const { state, ar } = ctx;
    const p = ensureState(state);
    const q = SIDE_QUESTS[p.sideQuest.idx % SIDE_QUESTS.length];
    const doneTasks = (state.tasks || []).filter((t) => t.done).length;
    const totalPrayers = Object.values(state.prayerLogs || {}).reduce((s, d) => s + Object.values(d || {}).filter(Boolean).length, 0);
    const totalFocusMins = (state.studyLogs || []).reduce((s, l) => s + (Number(l.minutes) || 0), 0);
    const totalHabitsDone = (state.habits || []).reduce((s, h) => s + Object.values(h.logs || {}).filter(Boolean).length, 0);
    const totalSaved = (state.savingsGoals || []).reduce((s, g) => s + (Number(g.saved) || 0), 0);

    const bossPct = Math.max(0, Math.min(100, Math.round((p.boss.hp / Math.max(1, p.boss.maxHp)) * 100)));
    const curTitle = TITLES.find((t) => t.id === p.equippedTitle) || TITLES[0];
    const unlockedCount = doneTasks + Math.floor(totalPrayers / 5);

    const skills = [
      { label: ar ? '🕌 الإيمان' : 'Faith', val: totalPrayers, max: 100, col: 'fill-emerald' },
      { label: ar ? '⏱️ التركيز' : 'Focus', val: totalFocusMins, max: 600, col: 'fill-indigo' },
      { label: ar ? '✦ العادات' : 'Habits', val: totalHabitsDone, max: 60, col: 'fill-amber' },
      { label: ar ? '✓ الإنجاز' : 'Tasks', val: doneTasks, max: 50, col: 'fill-indigo' },
      { label: ar ? '💰 الادخار' : 'Wealth', val: Math.round(totalSaved / 100), max: 100, col: 'fill-emerald' },
    ];

    el.innerHTML = `<div class="grid-2" style="margin-top:14px">
      <div class="card">
        <div class="card-header">
          <h3>⚔️ ${ar ? 'مهمة اليوم المفاجئة + تحدي الزعيم (Boss Fight)' : 'Side Quest & Weekly Boss Fight'}</h3>
          <span class="tag-emerald">${esc(ar ? curTitle.ar : curTitle.en)}</span>
        </div>
        <div class="okr-card" style="margin-bottom:10px">
          <div class="cat-bar-head"><strong>🎲 ${ar ? 'مهمة جانبية:' : 'Side Quest:'} ${esc(ar ? q.ar : q.en)}</strong></div>
          <div style="display:flex;gap:6px;margin-top:8px">
            <button type="button" class="btn btn-primary btn-sm" id="p18-sq-claim" ${p.sideQuest.claimed ? 'disabled' : ''}>${p.sideQuest.claimed ? (ar ? '✅ تم الاستلام' : '✅ Claimed') : (ar ? '✓ أنجزتها (+30 🪙)' : 'Claim +30g')}</button>
            <button type="button" class="btn btn-ghost btn-sm" id="p18-sq-reroll">🔄 ${ar ? 'تبديل' : 'Reroll'}</button>
          </div>
        </div>
        <div class="okr-card">
          <div class="cat-bar-head"><strong>🐉 ${esc(p.boss.name)}</strong><strong style="color:var(--rose)">HP ${p.boss.hp} / ${p.boss.maxHp}</strong></div>
          <div class="progress-bar" style="margin:6px 0"><div class="progress-fill fill-rose" style="width:${bossPct}%"></div></div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="btn btn-soft btn-sm" id="p18-boss-hit">⚔️ ${ar ? 'اضرب الزعيم (-1 HP بعد كل إنجاز)' : 'Strike Boss (-1 HP)'}</button>
            <button type="button" class="btn btn-ghost btn-sm" id="p18-boss-reset">↺ ${ar ? 'تحدٍ جديد' : 'New Boss'}</button>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><h3>🌳 ${ar ? 'شجرة المهارات + ألقابك' : 'Skill Tree & Unlockable Titles'}</h3></div>
        <div class="cat-legend" style="margin-bottom:10px">${skills.map((s) => {
          const pct = Math.min(100, Math.round((s.val / s.max) * 100));
          return `<div class="cat-bar-row"><div class="cat-bar-head"><span>${s.label}</span><small>${pct}%</small></div><div class="progress-bar"><div class="progress-fill ${s.col}" style="width:${pct}%"></div></div></div>`;
        }).join('')}</div>
        <div class="filter-pills">${TITLES.map((t) => {
          const locked = unlockedCount < t.req;
          return `<button type="button" class="pill ${p.equippedTitle === t.id ? 'active' : ''}" data-p18-title="${t.id}" ${locked ? 'disabled style="opacity:0.45"' : ''}>${esc(ar ? t.ar : t.en)}</button>`;
        }).join('')}</div>
      </div>
    </div>`;
  }

  // ---------- PILLARS 19 & 20: Analytics Heatmap + Advisor + Integrity (inside analytics tab) ----------
  function renderAnalyticsAddons(wrap, state, scoreFn, ar) {
    if (!wrap) return;
    const td = todayISO();
    // 90-day contribution heatmap SVG
    const cells = [];
    const dowTotals = [0, 0, 0, 0, 0, 0, 0];
    const dowCounts = [0, 0, 0, 0, 0, 0, 0];
    for (let i = 89; i >= 0; i--) {
      const iso = addDaysISO(td, -i);
      const sc = scoreFn ? (Number(scoreFn(iso)?.total) || 0) : 0;
      const col = Math.floor((89 - i) / 7), row = (89 - i) % 7;
      const fill = sc >= 75 ? '#10b981' : sc >= 45 ? '#34d399' : sc >= 20 ? '#6ee7b7' : sc > 0 ? '#a7f3d0' : 'var(--border)';
      cells.push(`<rect x="${col * 17 + 4}" y="${row * 17 + 4}" width="13" height="13" rx="3" fill="${fill}"><title>${iso}: ${sc}/100</title></rect>`);
      const dObj = new Date(iso + 'T12:00:00');
      dowTotals[dObj.getDay()] += sc;
      dowCounts[dObj.getDay()] += 1;
    }
    const dayNames = ar ? ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dowAvg = dowTotals.map((t, i) => ({ name: dayNames[i], avg: Math.round(t / Math.max(1, dowCounts[i])) }));
    const bestDay = [...dowAvg].sort((a, b) => b.avg - a.avg)[0];

    // Pillar 20: Smart Rule-Based Advisor
    const advice = [];
    const overdue = (state.tasks || []).filter((t) => !t.done && t.due && t.due < td).length;
    if (overdue > 0) advice.push(ar ? `⚠️ عندك ${overdue} مهمة متأخرة — ابدأ بإنهاء أهم واحدة أو أجّلها لبكرة.` : `⚠️ ${overdue} overdue task(s) — tackle or reschedule them.`);
    const pDone = Object.values((state.prayerLogs || {})[td] || {}).filter(Boolean).length;
    if (pDone < 5) advice.push(ar ? `🕌 باقيلك ${5 - pDone} صلوات لتسجيل يوم صلاة كامل (5/5).` : `🕌 ${5 - pDone} prayer(s) left to log today.`);
    const water = (state.waterLogs || {})[td] || 0;
    if (water < 6) advice.push(ar ? `💧 شربت ${water} أكواب ماء اليوم — زوّد كوبين عشان تركيزك!` : `💧 Only ${water} cups of water today — hydrate!`);
    const dueSR = ((state.p610 && state.p610.srQueue) || []).filter((x) => x.stage < 5 && x.nextDue <= td).length;
    if (dueSR > 0) advice.push(ar ? `🧠 عندك ${dueSR} درس مستحق في المراجعة المتباعدة اليوم.` : `🧠 ${dueSR} spaced-repetition lesson(s) due today.`);
    if (!advice.length) advice.push(ar ? '🌟 يومك ممتاز ومرتب! استمر بنفس الوتيرة.' : '🌟 Awesome momentum today! Keep going.');

    // Pillar 20: Data Integrity & Duplicate Scanner
    const taskSeen = new Set(); let dupTasks = 0;
    (state.tasks || []).forEach((t) => { const k = (t.title || '').trim().toLowerCase(); if (k && taskSeen.has(k)) dupTasks++; else taskSeen.add(k); });
    const badExps = (state.expenses || []).filter((e) => !e.date || !/^\d{4}-\d{2}-\d{2}$/.test(e.date)).length;
    const modSizes = [
      { k: ar ? 'المهام' : 'Tasks', sz: JSON.stringify(state.tasks || []).length },
      { k: ar ? 'المصاريف' : 'Expenses', sz: JSON.stringify(state.expenses || []).length },
      { k: ar ? 'الملاحظات/السوبر هب' : 'ProHub', sz: JSON.stringify(state.sky || {}).length },
      { k: ar ? 'الأكاديمية' : 'Academy', sz: JSON.stringify(state.academy || {}).length },
      { k: ar ? 'الباقات المتقدمة' : 'Pro Packs', sz: JSON.stringify({ a: state.p610, b: state.p1115, c: state.p1620 }).length },
    ];
    const maxSz = Math.max(100, ...modSizes.map((m) => m.sz));

    const box = document.createElement('div');
    box.id = 'p1620-analytics-addons';
    box.style.marginTop = '14px';
    box.innerHTML = `
      <div class="card" style="margin-bottom:14px">
        <div class="card-header" style="flex-wrap:wrap;gap:8px">
          <h3>🟩 ${ar ? 'خريطة الالتزام (آخر 90 يوماً — GitHub Style)' : '90-Day Contribution Heatmap'}</h3>
          <div style="display:flex;gap:8px;align-items:center">
            <span class="tag-emerald">${ar ? 'أقوى يوم:' : 'Best day:'} ${bestDay.name} (${bestDay.avg})</span>
            <button type="button" class="btn btn-soft btn-sm" id="p19-print-btn">🖨️ ${ar ? 'طباعة تقرير' : 'Print Report'}</button>
          </div>
        </div>
        <div style="overflow-x:auto"><svg viewBox="0 0 230 128" style="width:100%;max-width:540px;height:auto;display:block">${cells.join('')}</svg></div>
        <div class="p610-mini-stats" style="margin-top:10px">${dowAvg.map((d) => `<div><small>${d.name}</small><strong>${d.avg}</strong></div>`).join('')}</div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-header"><h3>🤖 ${ar ? 'المستشار الذكي الفوري (Local Advisor)' : 'Smart Priority Advisor'}</h3></div>
          <div class="list-stack">${advice.map((a) => `<div class="bill-row"><span>${esc(a)}</span></div>`).join('')}</div>
        </div>

        <div class="card">
          <div class="card-header"><h3>🛡️ ${ar ? 'فاحص سلامة البيانات + استهلاك المساحة' : 'Data Integrity & Storage Breakdown'}</h3></div>
          <div class="p610-mini-stats" style="margin-bottom:10px">
            <div><small>${ar ? 'مهام مكررة' : 'Dup Tasks'}</small><strong style="color:${dupTasks ? 'var(--amber)' : 'var(--emerald)'}">${dupTasks}</strong></div>
            <div><small>${ar ? 'مصاريف بتاريخ غير صالح' : 'Invalid Dates'}</small><strong style="color:${badExps ? 'var(--rose)' : 'var(--emerald)'}">${badExps}</strong></div>
          </div>
          <div class="cat-legend">${modSizes.map((m) => `<div class="cat-bar-row"><div class="cat-bar-head"><span>${m.k}</span><small>${(m.sz / 1024).toFixed(1)} KB</small></div><div class="progress-bar"><div class="progress-fill fill-indigo" style="width:${Math.max(3, Math.round((m.sz / maxSz) * 100))}%"></div></div></div>`).join('')}</div>
        </div>
      </div>`;
    wrap.appendChild(box);
  }

  function bindEvents(ctx) {
    const { getState, save, toast, ar, onAwardGold, renderProHub } = ctx;

    document.addEventListener('click', (e) => {
      const st = getState(), p = ensureState(st), td = todayISO();

      // Pillar 16
      const vf = e.target.closest('[data-p16-v-flip]');
      if (vf) { flippedWordId = flippedWordId === vf.dataset.p16VFlip ? null : vf.dataset.p16VFlip; if (renderProHub) renderProHub(); return; }
      const vm = e.target.closest('[data-p16-v-mas]');
      if (vm) { const v = p.vocab.find((x) => x.id === vm.dataset.p16VMas); if (v) { v.mastered = !v.mastered; save(); if (renderProHub) renderProHub(); } return; }
      const vd = e.target.closest('[data-p16-v-del]');
      if (vd) { p.vocab = p.vocab.filter((x) => x.id !== vd.dataset.p16VDel); save(); if (renderProHub) renderProHub(); return; }
      const bkt = e.target.closest('[data-p16-bk-tog]');
      if (bkt) {
        const b = p.bucket.find((x) => x.id === bkt.dataset.p16BkTog);
        if (b) { b.done = !b.done; if (b.done && onAwardGold) { onAwardGold(25); toast(ar() ? '🎉 حلم تحقق! +25 🪙' : '🎉 Dream achieved! +25g'); } save(); if (renderProHub) renderProHub(); }
        return;
      }
      const bkd = e.target.closest('[data-p16-bk-del]');
      if (bkd) { p.bucket = p.bucket.filter((x) => x.id !== bkd.dataset.p16BkDel); save(); if (renderProHub) renderProHub(); return; }
      const pkt = e.target.closest('[data-p16-pk-tog]');
      if (pkt) { const pk = p.packing.find((x) => x.id === pkt.dataset.p16PkTog); if (pk) { pk.done = !pk.done; save(); if (renderProHub) renderProHub(); } return; }

      // Pillar 17
      const ctp = e.target.closest('[data-p17-ct-ping]');
      if (ctp) { const c = p.contacts.find((x) => x.id === ctp.dataset.p17CtPing); if (c) { c.lastDate = td; if (onAwardGold) onAwardGold(10); save(); if (renderProHub) renderProHub(); toast(ar() ? '💚 تم تسجيل التواصل! +10 🪙' : '💚 Logged! +10g'); } return; }
      const ctd = e.target.closest('[data-p17-ct-del]');
      if (ctd) { p.contacts = p.contacts.filter((x) => x.id !== ctd.dataset.p17CtDel); save(); if (renderProHub) renderProHub(); return; }
      const gfd = e.target.closest('[data-p17-gf-del]');
      if (gfd) { p.gifts = p.gifts.filter((x) => x.id !== gfd.dataset.p17GfDel); save(); if (renderProHub) renderProHub(); return; }
      if (e.target.closest('#p17-copy-share')) {
        const done = (st.tasks || []).filter((t) => t.done).length;
        const msg = ar() ? `🔥 تحدي Step to Grow الأسبوعي!\nأنجزت حتى الآن ${done} مهمة — هل تقدر تتفوّق؟\nhttps://ali1mohamed.github.io/Step-to-Grow/` : `🔥 Step to Grow Weekly Challenge!\nI completed ${done} tasks — can you beat me?\nhttps://ali1mohamed.github.io/Step-to-Grow/`;
        navigator.clipboard?.writeText(msg).catch(() => {});
        toast(ar() ? '📲 تم نسخ بطاقة التحدي للمشاركة!' : '📲 Challenge card copied!');
        return;
      }

      // Pillar 18
      if (e.target.closest('#p18-sq-claim') && !p.sideQuest.claimed) {
        p.sideQuest.claimed = true; if (onAwardGold) onAwardGold(30); save(); renderRPGPanel({ state: st, ar: ar() }); toast(ar() ? '🎉 +30 🪙 ذهب!' : '🎉 +30 Gold!'); return;
      }
      if (e.target.closest('#p18-sq-reroll')) {
        p.sideQuest.idx = (p.sideQuest.idx + 1) % SIDE_QUESTS.length; p.sideQuest.claimed = false; save(); renderRPGPanel({ state: st, ar: ar() }); return;
      }
      if (e.target.closest('#p18-boss-hit')) {
        if (p.boss.hp > 0) {
          p.boss.hp -= 1;
          if (p.boss.hp === 0) { if (onAwardGold) onAwardGold(p.boss.reward || 60); toast(ar() ? '🏆 هزمت الزعيم! +60 🪙 ذهب' : '🏆 Boss defeated! +60 Gold'); }
          save(); renderRPGPanel({ state: st, ar: ar() });
        }
        return;
      }
      if (e.target.closest('#p18-boss-reset')) {
        p.boss = { name: ar() ? 'تنين التسويف' : 'Procrastination Dragon', maxHp: 10, hp: 10, reward: 60 };
        save(); renderRPGPanel({ state: st, ar: ar() }); return;
      }
      const tit = e.target.closest('[data-p18-title]');
      if (tit && !tit.disabled) { p.equippedTitle = tit.dataset.p18Title; save(); renderRPGPanel({ state: st, ar: ar() }); return; }

      // Pillar 19 print
      if (e.target.closest('#p19-print-btn')) { try { window.print(); } catch {} return; }
    });

    document.addEventListener('submit', (e) => {
      const id = e.target && e.target.id;
      if (!id || !/^p1[6-7]-/.test(id)) return;
      e.preventDefault();
      const st = getState(), p = ensureState(st);

      if (id === 'p16-voc-form') {
        p.vocab.unshift({ id: uid(), word: document.getElementById('p16-v-word').value.trim(), meaning: document.getElementById('p16-v-mean').value.trim(), lang: document.getElementById('p16-v-lang').value.trim() || 'EN', mastered: false });
        save(); if (renderProHub) renderProHub(); toast('🔤 ✓');
      } else if (id === 'p16-bk-form') {
        p.bucket.unshift({ id: uid(), text: document.getElementById('p16-bk-txt').value.trim(), done: false });
        save(); if (renderProHub) renderProHub(); toast('✈️ ✓');
      } else if (id === 'p16-pk-form') {
        p.packing.push({ id: uid(), text: document.getElementById('p16-pk-txt').value.trim(), done: false });
        save(); if (renderProHub) renderProHub(); toast('🧳 ✓');
      } else if (id === 'p17-ct-form') {
        p.contacts.unshift({ id: uid(), name: document.getElementById('p17-ct-name').value.trim(), rel: document.getElementById('p17-ct-rel').value, freqDays: Number(document.getElementById('p17-ct-freq').value) || 7, lastDate: '' });
        save(); if (renderProHub) renderProHub(); toast('👥 ✓');
      } else if (id === 'p17-gf-form') {
        p.gifts.unshift({ id: uid(), person: document.getElementById('p17-gf-person').value.trim(), idea: document.getElementById('p17-gf-idea').value.trim(), budget: Number(document.getElementById('p17-gf-bud').value) || 0 });
        save(); if (renderProHub) renderProHub(); toast('🎁 ✓');
      }
    });
  }

  return {
    ensureState,
    renderLifeTab,
    renderRPGPanel,
    renderAnalyticsAddons,
    bindEvents,
  };
})();
