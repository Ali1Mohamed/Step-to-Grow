/* Pillars 11–15 Pro Pack for Step to Grow (Qadam / قَدَم)
 * - Pillar 11 (Freelance & Career): Hourly Rate Calculator, Billable Timesheet, Portfolio Vault (in crm tab)
 * - Pillar 12 (Second Brain & Knowledge): Read-It-Later Bookmarks, Idea Box w/ Impact×Effort Score, Decision Journal (in brain tab)
 * - Pillar 13 (Reading, Books & Summaries): Personal Library + Yearly Goal + Quotes Vault (in view-journal)
 * - Pillar 14 (Health, Nutrition & Sleep): Medications Schedule, Energy/Symptoms Log, Intermittent Fasting Timer, Body Measurements SVG (in view-wellness)
 * - Pillar 15 (Sports, Gym & Fitness): Weekly Split Builder, Cardio Distance & Pace Logger, Mobility Checklist (in view-wellness)
 */
window.STG_P1115 = (() => {
  'use strict';

  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const todayISO = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  const safeUrl = (u) => {
    const s = String(u || '').trim();
    return /^https?:\/\//i.test(s) ? esc(s) : '#';
  };

  let healthTab = 'fasting'; // fasting | meds | body | split | cardio | mobility
  let bookTab = 'library'; // library | quotes

  function ensureState(state) {
    state.p1115 = state.p1115 || {};
    const p = state.p1115;
    // Pillar 11: Work & Freelance
    if (!p.rateCalc) p.rateCalc = { targetMonthly: 20000, billableHours: 100, overheadPct: 20 };
    if (!Array.isArray(p.timesheets)) p.timesheets = [];
    if (!Array.isArray(p.portfolio)) p.portfolio = [];
    // Pillar 12: Second Brain
    if (!Array.isArray(p.bookmarks)) p.bookmarks = [];
    if (!Array.isArray(p.ideas)) p.ideas = [];
    if (!Array.isArray(p.decisions)) p.decisions = [];
    // Pillar 13: Books
    if (!Array.isArray(p.books)) p.books = [];
    if (!Array.isArray(p.highlights)) p.highlights = [];
    if (typeof p.yearlyBookGoal !== 'number') p.yearlyBookGoal = 12;
    // Pillar 14: Health
    if (!Array.isArray(p.meds)) p.meds = [];
    if (!Array.isArray(p.symptoms)) p.symptoms = [];
    if (!p.fasting) p.fasting = { active: false, startTs: 0, targetHours: 16 };
    if (!Array.isArray(p.measurements)) p.measurements = [];
    // Pillar 15: Fitness
    if (!Array.isArray(p.split)) {
      p.split = [
        { day: 'السبت', focus: 'Push (صدر / كتف / تراي)', done: false },
        { day: 'الأحد', focus: 'Pull (ظهر / باي)', done: false },
        { day: 'الإثنين', focus: 'Legs (أرجل)', done: false },
        { day: 'الثلاثاء', focus: 'Cardio & Core', done: false },
        { day: 'الأربعاء', focus: 'Upper Body', done: false },
        { day: 'الخميس', focus: 'Active Recovery / مشي', done: false },
        { day: 'الجمعة', focus: 'Rest (راحة)', done: false },
      ];
    }
    if (!Array.isArray(p.cardioLogs)) p.cardioLogs = [];
    if (!p.mobilityDone || typeof p.mobilityDone !== 'object') p.mobilityDone = {};
    return p;
  }

  // ---------- PILLAR 11: Work & Freelance Add-ons (inside crm tab) ----------
  function renderWorkAddons(wrap, state, money, ar) {
    if (!wrap) return;
    const p = ensureState(state);
    const rc = p.rateCalc;
    const effectiveHrs = Math.max(1, Number(rc.billableHours) || 100);
    const hourlyRate = ((Number(rc.targetMonthly) || 0) * (1 + (Number(rc.overheadPct) || 0) / 100)) / effectiveHrs;
    const unbilled = p.timesheets.filter((t) => !t.billed).reduce((s, t) => s + t.hours * t.rate, 0);

    const box = document.createElement('div');
    box.id = 'p1115-work-addons';
    box.style.marginTop = '14px';
    box.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <h3>💵 ${ar ? 'حاسبة سعر الساعة (Hourly Rate)' : 'Hourly Rate Calculator'}</h3>
            <strong style="color:var(--emerald)">${money(Math.round(hourlyRate))}/${ar ? 'ساعة' : 'hr'}</strong>
          </div>
          <div class="form-row-3" style="margin-bottom:8px">
            <label class="field"><span>${ar ? 'الدخل الشهري المستهدف' : 'Target/mo'}</span><input type="number" id="p11-rc-target" value="${rc.targetMonthly}" /></label>
            <label class="field"><span>${ar ? 'ساعات قابلة للفوترة' : 'Billable hrs'}</span><input type="number" id="p11-rc-hrs" value="${rc.billableHours}" /></label>
            <label class="field"><span>${ar ? 'هامش ضرائب/مصاريف %' : 'Overhead %'}</span><input type="number" id="p11-rc-ov" value="${rc.overheadPct}" /></label>
          </div>
          <small class="subtitle">${ar ? `لـ 10 ساعات عمل، سعر المشروع المقترح: ${money(Math.round(hourlyRate * 10))} • ولـ 40 ساعة: ${money(Math.round(hourlyRate * 40))}` : `10h quote: ${money(Math.round(hourlyRate * 10))} • 40h: ${money(Math.round(hourlyRate * 40))}`}</small>
          <hr class="divider" />
          <div class="card-header" style="margin-bottom:6px">
            <h4>⏱️ ${ar ? 'سجل ساعات العمل والفوترة' : 'Billable Timesheet'}</h4>
            <span class="tag-emerald">${ar ? 'غير مفوتر:' : 'Unbilled:'} ${money(unbilled)}</span>
          </div>
          <form id="p11-ts-form" class="form-row-3" style="margin-bottom:8px">
            <input type="text" id="p11-ts-client" placeholder="${ar ? 'العميل' : 'Client'}" required />
            <input type="number" step="0.5" id="p11-ts-hrs" placeholder="${ar ? 'ساعات' : 'Hours'}" required />
            <input type="number" id="p11-ts-rate" value="${Math.round(hourlyRate)}" placeholder="${ar ? 'السعر/س' : 'Rate'}" required />
            <button type="submit" class="btn btn-primary btn-sm">+ ${ar ? 'تسجيل' : 'Log'}</button>
          </form>
          <div class="list-stack">${p.timesheets.map((t) => `<div class="bill-row ${t.billed ? 'paid' : ''}">
            <span><strong>${esc(t.client)}</strong> • ${t.hours}h × ${money(t.rate)} = <strong>${money(t.hours * t.rate)}</strong></span>
            <span style="display:flex;gap:6px;align-items:center">
              <button type="button" class="btn btn-soft btn-sm" data-p11-ts-tog="${esc(t.id)}">${t.billed ? (ar ? '✅ مفوتر' : '✅ Billed') : (ar ? '⏳ تعليم كمفوتر' : 'Mark billed')}</button>
              <button type="button" class="row-del" data-p11-ts-del="${esc(t.id)}">🗑</button>
            </span>
          </div>`).join('') || ''}</div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3>🖼️ ${ar ? 'معرض الأعمال (Portfolio Vault)' : 'Portfolio Vault'}</h3>
            <span class="tag-emerald">${p.portfolio.length}</span>
          </div>
          <form id="p11-pf-form" class="expense-form" style="margin-bottom:10px">
            <div class="form-row-2">
              <input type="text" id="p11-pf-title" placeholder="${ar ? 'اسم المشروع...' : 'Project title...'}" required />
              <input type="text" id="p11-pf-tech" placeholder="${ar ? 'التقنيات / المهارة' : 'Tech / Skill'}" />
            </div>
            <input type="url" id="p11-pf-url" placeholder="${ar ? 'رابط المشروع https://...' : 'Live URL https://...'}" />
            <button type="submit" class="btn btn-primary btn-sm">+ ${ar ? 'حفظ في المعرض' : 'Save Project'}</button>
          </form>
          <div class="list-stack">${p.portfolio.map((pf) => `<div class="bill-row">
            <div><strong>🚀 ${esc(pf.title)}</strong><div class="subtitle" style="font-size:0.75rem">${esc(pf.tech || '—')}</div></div>
            <span style="display:flex;gap:6px;align-items:center">
              ${pf.url ? `<a class="btn btn-soft btn-sm" href="${safeUrl(pf.url)}" target="_blank" rel="noopener">↗</a>` : ''}
              <button type="button" class="row-del" data-p11-pf-del="${esc(pf.id)}">🗑</button>
            </span>
          </div>`).join('') || `<div class="empty-state" style="padding:8px">—</div>`}</div>
        </div>
      </div>`;
    wrap.appendChild(box);
  }

  // ---------- PILLAR 12: Second Brain Add-ons (inside brain tab) ----------
  function renderBrainAddons(wrap, state, ar) {
    if (!wrap) return;
    const p = ensureState(state);
    const box = document.createElement('div');
    box.id = 'p1115-brain-addons';
    box.style.marginTop = '14px';
    const sortedIdeas = [...p.ideas].sort((a, b) => (b.impact - b.effort) - (a.impact - a.effort));

    box.innerHTML = `
      <div class="grid-3">
        <div class="card">
          <div class="card-header"><h3>🔖 ${ar ? 'اقرأ لاحقاً (Bookmarks)' : 'Read-It-Later'}</h3><span class="tag-emerald">${p.bookmarks.filter((b) => !b.read).length}</span></div>
          <form id="p12-bm-form" class="expense-form" style="margin-bottom:8px">
            <input type="text" id="p12-bm-title" placeholder="${ar ? 'عنوان المقال / الفيديو...' : 'Article title...'}" required />
            <input type="url" id="p12-bm-url" placeholder="https://..." required />
            <button type="submit" class="btn btn-primary btn-sm">+ ${ar ? 'حفظ الرابط' : 'Save'}</button>
          </form>
          <div class="list-stack">${p.bookmarks.map((b) => `<div class="bill-row ${b.read ? 'paid' : ''}">
            <a href="${safeUrl(b.url)}" target="_blank" rel="noopener" style="color:inherit;text-decoration:none;font-weight:700;font-size:0.84rem">${b.read ? '✅' : '🔗'} ${esc(b.title)}</a>
            <span style="display:flex;gap:4px">
              <button type="button" class="chip-btn" data-p12-bm-tog="${esc(b.id)}">✓</button>
              <button type="button" class="row-del" data-p12-bm-del="${esc(b.id)}">🗑</button>
            </span>
          </div>`).join('') || ''}</div>
        </div>

        <div class="card">
          <div class="card-header"><h3>💡 ${ar ? 'صندوق الأفكار (Impact×Effort)' : 'Idea Box'}</h3><span class="tag-emerald">${p.ideas.length}</span></div>
          <form id="p12-id-form" class="expense-form" style="margin-bottom:8px">
            <input type="text" id="p12-id-txt" placeholder="${ar ? 'اكتب الفكرة بسرعة...' : 'Capture an idea...'}" required />
            <div class="form-row-2">
              <label class="field"><span>${ar ? 'الأثر 1–5' : 'Impact'}</span><input type="number" id="p12-id-imp" min="1" max="5" value="4" /></label>
              <label class="field"><span>${ar ? 'الجهد 1–5' : 'Effort'}</span><input type="number" id="p12-id-eff" min="1" max="5" value="2" /></label>
            </div>
            <button type="submit" class="btn btn-primary btn-sm">+ ${ar ? 'التقاط الفكرة' : 'Add Idea'}</button>
          </form>
          <div class="list-stack">${sortedIdeas.map((id) => `<div class="bill-row">
            <div><strong>💡 ${esc(id.text)}</strong><div class="subtitle" style="font-size:0.74rem">${ar ? 'أثر' : 'Imp'} ${id.impact} • ${ar ? 'جهد' : 'Eff'} ${id.effort} • Score ${id.impact * 2 - id.effort}</div></div>
            <button type="button" class="row-del" data-p12-id-del="${esc(id.id)}">🗑</button>
          </div>`).join('') || ''}</div>
        </div>

        <div class="card">
          <div class="card-header"><h3>⚖️ ${ar ? 'مذكرات القرارات المهمة' : 'Decision Journal'}</h3><span class="tag-emerald">${p.decisions.length}</span></div>
          <form id="p12-dc-form" class="expense-form" style="margin-bottom:8px">
            <input type="text" id="p12-dc-title" placeholder="${ar ? 'القرار المتخذ...' : 'Decision made...'}" required />
            <input type="text" id="p12-dc-why" placeholder="${ar ? 'السبب والنتيجة المتوقعة...' : 'Reasoning & expected outcome...'}" />
            <input type="date" id="p12-dc-rev" />
            <button type="submit" class="btn btn-primary btn-sm">+ ${ar ? 'تسجيل القرار' : 'Log Decision'}</button>
          </form>
          <div class="list-stack">${p.decisions.map((d) => `<div class="okr-card">
            <div class="cat-bar-head"><strong>⚖️ ${esc(d.title)}</strong><button type="button" class="row-del" data-p12-dc-del="${esc(d.id)}">🗑</button></div>
            ${d.why ? `<small class="subtitle" style="display:block">${esc(d.why)}</small>` : ''}
            ${d.reviewDate ? `<small class="tag-emerald">${ar ? 'مراجعة:' : 'Review:'} ${esc(d.reviewDate)}</small>` : ''}
          </div>`).join('') || ''}</div>
        </div>
      </div>`;
    wrap.appendChild(box);
  }

  // ---------- PILLAR 13: Books & Reading (inside view-journal) ----------
  function renderBooksPanel(ctx) {
    const el = document.getElementById('p1115-books-panel');
    if (!el) return;
    const { state, ar } = ctx;
    const p = ensureState(state);
    const doneBooks = p.books.filter((b) => b.status === 'done').length;
    const goalPct = Math.min(100, Math.round((doneBooks / Math.max(1, p.yearlyBookGoal || 12)) * 100));

    let body = '';
    if (bookTab === 'library') {
      body = `
        <div class="cat-bar-row" style="margin-bottom:10px">
          <div class="cat-bar-head">
            <span>🎯 ${ar ? 'هدف القراءة السنوي' : 'Yearly Reading Goal'}: <strong>${doneBooks} / ${p.yearlyBookGoal} ${ar ? 'كتاب' : 'books'}</strong></span>
            <input type="number" id="p13-goal-in" min="1" max="200" value="${p.yearlyBookGoal}" style="width:66px;padding:3px 6px" />
          </div>
          <div class="progress-bar"><div class="progress-fill fill-emerald" style="width:${goalPct}%"></div></div>
        </div>
        <form id="p13-book-form" class="form-row-3" style="margin-bottom:10px">
          <input type="text" id="p13-bk-title" placeholder="${ar ? 'اسم الكتاب...' : 'Book title...'}" required />
          <input type="text" id="p13-bk-author" placeholder="${ar ? 'المؤلف' : 'Author'}" />
          <input type="number" id="p13-bk-pages" min="1" placeholder="${ar ? 'عدد الصفحات' : 'Total pages'}" value="200" required />
          <button type="submit" class="btn btn-primary btn-sm">+ ${ar ? 'إضافة للمكتبة' : 'Add Book'}</button>
        </form>
        <div class="list-stack">${p.books.map((b) => {
          const pct = Math.min(100, Math.round(((b.curPage || 0) / Math.max(1, b.totalPages || 1)) * 100));
          return `<div class="okr-card">
            <div class="cat-bar-head">
              <strong>${b.status === 'done' ? '🏆' : '📖'} ${esc(b.title)} ${b.author ? `<small class="subtitle">(${esc(b.author)})</small>` : ''}</strong>
              <span style="display:flex;gap:6px;align-items:center">
                <span class="tag-emerald">${pct}%</span>
                <button type="button" class="row-del" data-p13-bk-del="${esc(b.id)}">🗑</button>
              </span>
            </div>
            <div class="progress-bar" style="margin:6px 0"><div class="progress-fill ${b.status === 'done' ? 'fill-emerald' : 'fill-indigo'}" style="width:${pct}%"></div></div>
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
              <small class="subtitle">${ar ? 'الصفحة:' : 'Page:'}</small>
              <input type="number" min="0" max="${b.totalPages}" value="${b.curPage || 0}" data-p13-bk-cur="${esc(b.id)}" style="width:68px;padding:3px 6px" />
              <small class="subtitle">/ ${b.totalPages}</small>
              ${b.status !== 'done' ? `<button type="button" class="btn btn-soft btn-sm" style="margin-inline-start:auto" data-p13-bk-fin="${esc(b.id)}">✓ ${ar ? 'أنهيت الكتاب (+30 🪙)' : 'Finish (+30g)'}</button>` : `<span class="tag-emerald" style="margin-inline-start:auto">${ar ? 'مكتمل ✅' : 'Done ✅'}</span>`}
            </div>
          </div>`;
        }).join('') || `<div class="empty-state" style="padding:8px">${ar ? 'أضف أول كتاب في مكتبتك الشخصية 📚' : 'Add your first book to your library 📚'}</div>`}</div>`;
    } else {
      body = `
        <form id="p13-hl-form" class="expense-form" style="margin-bottom:10px">
          <textarea id="p13-hl-txt" rows="2" placeholder="${ar ? 'الاقتباس أو الفكرة الذهبية من الكتاب...' : 'Book highlight or golden quote...'}" required></textarea>
          <div class="form-row-2">
            <input type="text" id="p13-hl-book" placeholder="${ar ? 'اسم الكتاب' : 'Book name'}" required />
            <input type="number" id="p13-hl-page" placeholder="${ar ? 'رقم الصفحة (اختياري)' : 'Page #'}" />
          </div>
          <button type="submit" class="btn btn-primary btn-sm">+ ${ar ? 'حفظ الاقتباس' : 'Save Quote'}</button>
        </form>
        <div class="list-stack">${p.highlights.map((h) => `<div class="okr-card">
          <div class="cat-bar-head"><span style="font-style:italic;line-height:1.5">“${esc(h.text)}”</span><button type="button" class="row-del" data-p13-hl-del="${esc(h.id)}">🗑</button></div>
          <small class="subtitle">📘 ${esc(h.book)}${h.page ? ` • p.${h.page}` : ''}</small>
        </div>`).join('') || `<div class="empty-state" style="padding:8px">—</div>`}</div>`;
    }

    el.innerHTML = `<div class="card" style="margin-top:14px">
      <div class="card-header">
        <h3>📚 ${ar ? 'مكتبتي الشخصية والاقتباسات' : 'Reading Library & Highlights'}</h3>
        <span class="tag-emerald">${doneBooks} / ${p.yearlyBookGoal}</span>
      </div>
      <div class="filter-pills" style="margin-bottom:10px">
        <button type="button" class="pill ${bookTab === 'library' ? 'active' : ''}" data-p13-btab="library">📖 ${ar ? 'الكتب والصفحات' : 'Library'}</button>
        <button type="button" class="pill ${bookTab === 'quotes' ? 'active' : ''}" data-p13-btab="quotes">✨ ${ar ? 'الاقتباسات' : 'Highlights'} (${p.highlights.length})</button>
      </div>
      ${body}
    </div>`;
  }

  // ---------- PILLARS 14 & 15: Health & Fitness Pro (inside view-wellness) ----------
  function buildWeightSVG(list, ar) {
    if (!list || list.length < 2) return `<div class="empty-state" style="padding:8px">${ar ? 'سجّل قياسين على الأقل لرسم منحنى الوزن' : 'Log 2+ entries to draw weight curve'}</div>`;
    const sorted = [...list].sort((a, b) => a.date.localeCompare(b.date));
    const vals = sorted.map((x) => Number(x.weight) || 0);
    const minV = Math.min(...vals) - 1, maxV = Math.max(...vals) + 1, span = Math.max(1, maxV - minV);
    const W = 420, H = 120, pad = 24;
    const pts = sorted.map((x, i) => `${(pad + (i / (sorted.length - 1)) * (W - pad * 2)).toFixed(1)},${((H - 22) - ((vals[i] - minV) / span) * (H - 36)).toFixed(1)}`).join(' ');
    return `<svg class="bar-chart-svg" viewBox="0 0 ${W} ${H}">
      <polyline points="${pts}" fill="none" stroke="var(--emerald)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      ${sorted.map((x, i) => {
        const cx = pad + (i / (sorted.length - 1)) * (W - pad * 2);
        const cy = (H - 22) - ((vals[i] - minV) / span) * (H - 36);
        return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="4" fill="var(--primary)"/><text x="${cx.toFixed(1)}" y="${(cy - 8).toFixed(1)}" text-anchor="middle" fill="var(--text)" font-size="10">${vals[i]}</text>`;
      }).join('')}
    </svg>`;
  }

  function renderHealthAndFitnessPanel(ctx) {
    const el = document.getElementById('p1115-health-panel');
    if (!el) return;
    const { state, ar } = ctx;
    const p = ensureState(state);
    const td = todayISO();
    const mobItems = [
      { id: 'neck', ar: 'إطالة الرقبة', en: 'Neck Stretch' },
      { id: 'shoulders', ar: 'دوران وفتح الأكتاف', en: 'Shoulders' },
      { id: 'back', ar: 'إطالة أسفل الظهر', en: 'Lower Back' },
      { id: 'hips', ar: 'مرونة الحوض', en: 'Hip Flexors' },
      { id: 'hams', ar: 'العضلة الخلفية', en: 'Hamstrings' },
    ];
    const todayMob = p.mobilityDone[td] || {};

    let body = '';
    if (healthTab === 'fasting') {
      const f = p.fasting;
      const elapsedHrs = f.active && f.startTs ? Math.max(0, (Date.now() - f.startTs) / 3600000) : 0;
      const fPct = Math.min(100, Math.round((elapsedHrs / Math.max(1, f.targetHours || 16)) * 100));
      body = `
        <div class="p610-mini-stats" style="margin-bottom:10px">
          <div><small>${ar ? 'الحالة' : 'Status'}</small><strong style="color:${f.active ? 'var(--emerald)' : 'var(--text-muted)'}">${f.active ? (ar ? 'صائم الآن ⏳' : 'Fasting ⏳') : (ar ? 'فترة أكل' : 'Eating window')}</strong></div>
          <div><small>${ar ? 'المنقضي' : 'Elapsed'}</small><strong>${elapsedHrs.toFixed(1)}h / ${f.targetHours}h</strong></div>
          <div><small>${ar ? 'المتبقي' : 'Remaining'}</small><strong>${Math.max(0, (f.targetHours || 16) - elapsedHrs).toFixed(1)}h</strong></div>
        </div>
        <div class="progress-bar" style="margin-bottom:10px"><div class="progress-fill fill-emerald" style="width:${fPct}%"></div></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          ${[14, 16, 18, 20].map((h) => `<button type="button" class="pill ${f.targetHours === h ? 'active' : ''}" data-p14-fast-h="${h}">${h}:${24 - h}</button>`).join('')}
          <button type="button" class="btn ${f.active ? 'btn-soft' : 'btn-primary'} btn-sm" id="p14-fast-toggle">${f.active ? (ar ? '⏹ إنهاء الصيام' : '⏹ End Fast') : (ar ? '▶ بدء الصيام المتقطع' : '▶ Start Fast')}</button>
        </div>`;
    } else if (healthTab === 'meds') {
      body = `
        <form id="p14-med-form" class="form-row-3" style="margin-bottom:10px">
          <input type="text" id="p14-med-name" placeholder="${ar ? 'اسم الدواء / الفيتامين' : 'Medication name'}" required />
          <input type="text" id="p14-med-dose" placeholder="${ar ? 'الجرعة (500mg)' : 'Dose'}" />
          <input type="time" id="p14-med-time" value="09:00" />
          <button type="submit" class="btn btn-primary btn-sm">+ ${ar ? 'إضافة' : 'Add'}</button>
        </form>
        <div class="list-stack">${p.meds.map((m) => {
          const taken = Boolean(m.logs && m.logs[td]);
          return `<div class="bill-row ${taken ? 'paid' : ''}">
            <span><strong>💊 ${esc(m.name)}</strong> ${m.dose ? `(${esc(m.dose)})` : ''} • <small class="subtitle">${esc(m.time || '')}</small></span>
            <span style="display:flex;gap:6px;align-items:center">
              <button type="button" class="btn btn-soft btn-sm" data-p14-med-tog="${esc(m.id)}">${taken ? '✅' : (ar ? 'تم الأخذ' : 'Take')}</button>
              <button type="button" class="row-del" data-p14-med-del="${esc(m.id)}">🗑</button>
            </span>
          </div>`;
        }).join('') || `<div class="empty-state" style="padding:8px">—</div>`}</div>`;
    } else if (healthTab === 'body') {
      body = `
        <form id="p14-body-form" class="form-row-3" style="margin-bottom:10px">
          <input type="number" step="0.1" id="p14-bd-wt" placeholder="${ar ? 'الوزن (كجم)' : 'Weight (kg)'}" required />
          <input type="number" step="0.5" id="p14-bd-wst" placeholder="${ar ? 'الخصر (سم)' : 'Waist (cm)'}" />
          <button type="submit" class="btn btn-primary btn-sm">+ ${ar ? 'تسجيل القياس' : 'Log'}</button>
        </form>
        ${buildWeightSVG(p.measurements, ar)}
        <div class="list-stack" style="margin-top:8px">${[...p.measurements].reverse().slice(0, 5).map((m) => `<div class="bill-row">
          <span>📅 ${esc(m.date)} — <strong>${m.weight} kg</strong>${m.waist ? ` • ${m.waist} cm` : ''}</span>
          <button type="button" class="row-del" data-p14-bd-del="${esc(m.id)}">🗑</button>
        </div>`).join('')}</div>`;
    } else if (healthTab === 'split') {
      body = `<div class="list-stack">${p.split.map((s, i) => `<div class="bill-row ${s.done ? 'paid' : ''}">
        <button type="button" class="task-check ${s.done ? 'checked' : ''}" data-p15-split-tog="${i}">${s.done ? '✓' : ''}</button>
        <div style="flex:1;margin-inline-start:8px"><strong>${esc(s.day)}</strong><div class="subtitle" style="font-size:0.78rem">${esc(s.focus)}</div></div>
      </div>`).join('')}</div>
      <button type="button" class="btn btn-ghost btn-sm" id="p15-split-reset" style="margin-top:8px">↺ ${ar ? 'بدء أسبوع جديد' : 'Reset Week'}</button>`;
    } else if (healthTab === 'cardio') {
      body = `
        <form id="p15-car-form" class="form-row-3" style="margin-bottom:10px">
          <input type="number" step="0.1" id="p15-car-km" placeholder="${ar ? 'المسافة (كم)' : 'Distance (km)'}" required />
          <input type="number" id="p15-car-min" placeholder="${ar ? 'الدقائق' : 'Minutes'}" required />
          <button type="submit" class="btn btn-primary btn-sm">+ ${ar ? 'تسجيل الجري/المشي' : 'Log Cardio'}</button>
        </form>
        <div class="list-stack">${[...p.cardioLogs].reverse().slice(0, 6).map((c) => {
          const pace = c.km > 0 ? (c.min / c.km).toFixed(2) : '—';
          const kcal = Math.round(c.km * 62);
          return `<div class="bill-row">
            <span>🏃 <strong>${c.km} km</strong> • ${c.min}m • Pace: <strong>${pace} m/km</strong> • ~${kcal} kcal</span>
            <button type="button" class="row-del" data-p15-car-del="${esc(c.id)}">🗑</button>
          </div>`;
        }).join('') || `<div class="empty-state" style="padding:8px">—</div>`}</div>`;
    } else {
      body = `<div class="chip-grid">${mobItems.map((it) => `<button type="button" class="habit-chip ${todayMob[it.id] ? 'done' : ''}" data-p15-mob="${it.id}">${todayMob[it.id] ? '✓' : '🧘'} ${esc(ar ? it.ar : it.en)}</button>`).join('')}</div>
      <small class="subtitle" style="display:block;margin-top:8px">${ar ? 'أتمّ كل إطالات المرونة اليومية واربح +10 🪙 ذهب!' : 'Finish all daily stretches for +10 Gold!'}</small>`;
    }

    el.innerHTML = `<div class="card" style="margin-top:14px">
      <div class="card-header">
        <h3>🏃 ${ar ? 'الصحة المتقدمة واللياقة البدنية' : 'Health & Fitness Pro'}</h3>
      </div>
      <div class="filter-pills" style="margin-bottom:10px">
        <button type="button" class="pill ${healthTab === 'fasting' ? 'active' : ''}" data-p14-htab="fasting">⏳ ${ar ? 'الصيام المتقطع' : 'Fasting'}</button>
        <button type="button" class="pill ${healthTab === 'meds' ? 'active' : ''}" data-p14-htab="meds">💊 ${ar ? 'الأدوية' : 'Meds'}</button>
        <button type="button" class="pill ${healthTab === 'body' ? 'active' : ''}" data-p14-htab="body">⚖️ ${ar ? 'القياسات والوزن' : 'Body'}</button>
        <button type="button" class="pill ${healthTab === 'split' ? 'active' : ''}" data-p15-htab="split">🗓️ ${ar ? 'جدول التمرين' : 'Split'}</button>
        <button type="button" class="pill ${healthTab === 'cardio' ? 'active' : ''}" data-p15-htab="cardio">🏃 ${ar ? 'الكارديو والسرعة' : 'Cardio'}</button>
        <button type="button" class="pill ${healthTab === 'mobility' ? 'active' : ''}" data-p15-htab="mobility">🧘 ${ar ? 'الإطالات' : 'Mobility'}</button>
      </div>
      ${body}
    </div>`;
  }

  function bindEvents(ctx) {
    const { getState, save, toast, ar, onAwardGold, renderProHub } = ctx;

    document.addEventListener('click', (e) => {
      const st = getState(), p = ensureState(st), td = todayISO();

      // Pillar 11
      const tsTog = e.target.closest('[data-p11-ts-tog]');
      if (tsTog) { const t = p.timesheets.find((x) => x.id === tsTog.dataset.p11TsTog); if (t) { t.billed = !t.billed; save(); if (renderProHub) renderProHub(); } return; }
      const tsDel = e.target.closest('[data-p11-ts-del]');
      if (tsDel) { p.timesheets = p.timesheets.filter((x) => x.id !== tsDel.dataset.p11TsDel); save(); if (renderProHub) renderProHub(); return; }
      const pfDel = e.target.closest('[data-p11-pf-del]');
      if (pfDel) { p.portfolio = p.portfolio.filter((x) => x.id !== pfDel.dataset.p11PfDel); save(); if (renderProHub) renderProHub(); return; }

      // Pillar 12
      const bmTog = e.target.closest('[data-p12-bm-tog]');
      if (bmTog) { const b = p.bookmarks.find((x) => x.id === bmTog.dataset.p12BmTog); if (b) { b.read = !b.read; save(); if (renderProHub) renderProHub(); } return; }
      const bmDel = e.target.closest('[data-p12-bm-del]');
      if (bmDel) { p.bookmarks = p.bookmarks.filter((x) => x.id !== bmDel.dataset.p12BmDel); save(); if (renderProHub) renderProHub(); return; }
      const idDel = e.target.closest('[data-p12-id-del]');
      if (idDel) { p.ideas = p.ideas.filter((x) => x.id !== idDel.dataset.p12IdDel); save(); if (renderProHub) renderProHub(); return; }
      const dcDel = e.target.closest('[data-p12-dc-del]');
      if (dcDel) { p.decisions = p.decisions.filter((x) => x.id !== dcDel.dataset.p12DcDel); save(); if (renderProHub) renderProHub(); return; }

      // Pillar 13
      const btab = e.target.closest('[data-p13-btab]');
      if (btab) { bookTab = btab.dataset.p13Btab; renderBooksPanel({ state: st, ar: ar() }); return; }
      const bkDel = e.target.closest('[data-p13-bk-del]');
      if (bkDel) { p.books = p.books.filter((x) => x.id !== bkDel.dataset.p13BkDel); save(); renderBooksPanel({ state: st, ar: ar() }); return; }
      const bkFin = e.target.closest('[data-p13-bk-fin]');
      if (bkFin) {
        const b = p.books.find((x) => x.id === bkFin.dataset.p13BkFin);
        if (b && b.status !== 'done') { b.status = 'done'; b.curPage = b.totalPages; if (onAwardGold) onAwardGold(30); save(); renderBooksPanel({ state: st, ar: ar() }); toast(ar() ? '🏆 أنهيت الكتاب! +30 🪙' : '🏆 Book finished! +30 Gold'); }
        return;
      }
      const hlDel = e.target.closest('[data-p13-hl-del]');
      if (hlDel) { p.highlights = p.highlights.filter((x) => x.id !== hlDel.dataset.p13HlDel); save(); renderBooksPanel({ state: st, ar: ar() }); return; }

      // Pillars 14 & 15
      const htab = e.target.closest('[data-p14-htab]') || e.target.closest('[data-p15-htab]');
      if (htab) { healthTab = htab.dataset.p14Htab || htab.dataset.p15Htab; renderHealthAndFitnessPanel({ state: st, ar: ar() }); return; }
      const fh = e.target.closest('[data-p14-fast-h]');
      if (fh) { p.fasting.targetHours = Number(fh.dataset.p14FastH) || 16; save(); renderHealthAndFitnessPanel({ state: st, ar: ar() }); return; }
      if (e.target.closest('#p14-fast-toggle')) {
        if (p.fasting.active) { p.fasting.active = false; p.fasting.startTs = 0; toast(ar() ? '✓ تم إنهاء الصيام — بالهنا والشفا!' : '✓ Fast ended!'); }
        else { p.fasting.active = true; p.fasting.startTs = Date.now(); toast(ar() ? '⏳ بدأ عدّاد الصيام المتقطع!' : '⏳ Fasting started!'); }
        save(); renderHealthAndFitnessPanel({ state: st, ar: ar() }); return;
      }
      const medTog = e.target.closest('[data-p14-med-tog]');
      if (medTog) { const m = p.meds.find((x) => x.id === medTog.dataset.p14MedTog); if (m) { m.logs = m.logs || {}; m.logs[td] = !m.logs[td]; save(); renderHealthAndFitnessPanel({ state: st, ar: ar() }); } return; }
      const medDel = e.target.closest('[data-p14-med-del]');
      if (medDel) { p.meds = p.meds.filter((x) => x.id !== medDel.dataset.p14MedDel); save(); renderHealthAndFitnessPanel({ state: st, ar: ar() }); return; }
      const bdDel = e.target.closest('[data-p14-bd-del]');
      if (bdDel) { p.measurements = p.measurements.filter((x) => x.id !== bdDel.dataset.p14BdDel); save(); renderHealthAndFitnessPanel({ state: st, ar: ar() }); return; }
      const spTog = e.target.closest('[data-p15-split-tog]');
      if (spTog) { const i = Number(spTog.dataset.p15SplitTog); if (p.split[i]) { p.split[i].done = !p.split[i].done; save(); renderHealthAndFitnessPanel({ state: st, ar: ar() }); } return; }
      if (e.target.closest('#p15-split-reset')) { p.split.forEach((s) => { s.done = false; }); save(); renderHealthAndFitnessPanel({ state: st, ar: ar() }); return; }
      const carDel = e.target.closest('[data-p15-car-del]');
      if (carDel) { p.cardioLogs = p.cardioLogs.filter((x) => x.id !== carDel.dataset.p15CarDel); save(); renderHealthAndFitnessPanel({ state: st, ar: ar() }); return; }
      const mob = e.target.closest('[data-p15-mob]');
      if (mob) {
        p.mobilityDone[td] = p.mobilityDone[td] || {};
        p.mobilityDone[td][mob.dataset.p15Mob] = !p.mobilityDone[td][mob.dataset.p15Mob];
        const cnt = Object.values(p.mobilityDone[td]).filter(Boolean).length;
        if (cnt === 5 && onAwardGold) { onAwardGold(10); toast(ar() ? '🧘 إطالات كاملة! +10 🪙' : '🧘 Mobility complete! +10g'); }
        save(); renderHealthAndFitnessPanel({ state: st, ar: ar() }); return;
      }
    });

    document.addEventListener('submit', (e) => {
      const id = e.target && e.target.id;
      if (!id || !/^p1[1-5]-/.test(id)) return;
      e.preventDefault();
      const st = getState(), p = ensureState(st), td = todayISO();

      if (id === 'p11-ts-form') {
        p.timesheets.unshift({ id: uid(), client: document.getElementById('p11-ts-client').value.trim(), hours: Number(document.getElementById('p11-ts-hrs').value) || 1, rate: Number(document.getElementById('p11-ts-rate').value) || 0, billed: false, date: td });
        save(); if (renderProHub) renderProHub(); toast('⏱️ ✓');
      } else if (id === 'p11-pf-form') {
        p.portfolio.unshift({ id: uid(), title: document.getElementById('p11-pf-title').value.trim(), tech: document.getElementById('p11-pf-tech').value.trim(), url: document.getElementById('p11-pf-url').value.trim() });
        save(); if (renderProHub) renderProHub(); toast('🖼️ ✓');
      } else if (id === 'p12-bm-form') {
        p.bookmarks.unshift({ id: uid(), title: document.getElementById('p12-bm-title').value.trim(), url: document.getElementById('p12-bm-url').value.trim(), read: false });
        save(); if (renderProHub) renderProHub(); toast('🔖 ✓');
      } else if (id === 'p12-id-form') {
        p.ideas.unshift({ id: uid(), text: document.getElementById('p12-id-txt').value.trim(), impact: Number(document.getElementById('p12-id-imp').value) || 3, effort: Number(document.getElementById('p12-id-eff').value) || 3 });
        save(); if (renderProHub) renderProHub(); toast('💡 ✓');
      } else if (id === 'p12-dc-form') {
        p.decisions.unshift({ id: uid(), title: document.getElementById('p12-dc-title').value.trim(), why: document.getElementById('p12-dc-why').value.trim(), reviewDate: document.getElementById('p12-dc-rev').value });
        save(); if (renderProHub) renderProHub(); toast('⚖️ ✓');
      } else if (id === 'p13-book-form') {
        p.books.unshift({ id: uid(), title: document.getElementById('p13-bk-title').value.trim(), author: document.getElementById('p13-bk-author').value.trim(), totalPages: Math.max(1, Number(document.getElementById('p13-bk-pages').value) || 200), curPage: 0, status: 'reading' });
        save(); renderBooksPanel({ state: st, ar: ar() }); toast('📖 ✓');
      } else if (id === 'p13-hl-form') {
        p.highlights.unshift({ id: uid(), text: document.getElementById('p13-hl-txt').value.trim(), book: document.getElementById('p13-hl-book').value.trim(), page: document.getElementById('p13-hl-page').value });
        save(); renderBooksPanel({ state: st, ar: ar() }); toast('✨ ✓');
      } else if (id === 'p14-med-form') {
        p.meds.push({ id: uid(), name: document.getElementById('p14-med-name').value.trim(), dose: document.getElementById('p14-med-dose').value.trim(), time: document.getElementById('p14-med-time').value, logs: {} });
        save(); renderHealthAndFitnessPanel({ state: st, ar: ar() }); toast('💊 ✓');
      } else if (id === 'p14-body-form') {
        p.measurements.push({ id: uid(), date: td, weight: Number(document.getElementById('p14-bd-wt').value) || 0, waist: Number(document.getElementById('p14-bd-wst').value) || 0 });
        save(); renderHealthAndFitnessPanel({ state: st, ar: ar() }); toast('⚖️ ✓');
      } else if (id === 'p15-car-form') {
        p.cardioLogs.push({ id: uid(), date: td, km: Number(document.getElementById('p15-car-km').value) || 0, min: Number(document.getElementById('p15-car-min').value) || 1 });
        save(); renderHealthAndFitnessPanel({ state: st, ar: ar() }); toast('🏃 ✓');
      }
    });

    document.addEventListener('change', (e) => {
      const t = e.target, st = getState(), p = ensureState(st);
      if (['p11-rc-target', 'p11-rc-hrs', 'p11-rc-ov'].includes(t.id)) {
        p.rateCalc = {
          targetMonthly: Number(document.getElementById('p11-rc-target')?.value) || 0,
          billableHours: Math.max(1, Number(document.getElementById('p11-rc-hrs')?.value) || 100),
          overheadPct: Number(document.getElementById('p11-rc-ov')?.value) || 0,
        };
        save(); if (renderProHub) renderProHub();
      } else if (t.id === 'p13-goal-in') {
        p.yearlyBookGoal = Math.max(1, Number(t.value) || 12);
        save(); renderBooksPanel({ state: st, ar: ar() });
      } else if (t.dataset.p13BkCur) {
        const b = p.books.find((x) => x.id === t.dataset.p13BkCur);
        if (b) {
          b.curPage = Math.max(0, Math.min(b.totalPages, Number(t.value) || 0));
          if (b.curPage >= b.totalPages && b.status !== 'done') { b.status = 'done'; if (onAwardGold) onAwardGold(30); toast(ar() ? '🏆 أنهيت الكتاب! +30 🪙' : '🏆 Book finished!'); }
          save(); renderBooksPanel({ state: st, ar: ar() });
        }
      }
    });
  }

  return {
    ensureState,
    renderWorkAddons,
    renderBrainAddons,
    renderBooksPanel,
    renderHealthAndFitnessPanel,
    bindEvents,
  };
})();
