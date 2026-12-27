/* Studio Module (v30 — Master Backlog Pack #2) for Step to Grow (Qadam / قَدَم):
 * 1. Freelance & Mini CRM (#501-508, #522, #533):
 *    Clients pipeline (Lead→Proposal→Active→Review→Paid), Proposals Win Rate %,
 *    Printable HTML/PDF Invoice Builder, Effective Hourly Rate & Fee calculator.
 * 2. Gym & Workout Logger (#703-707):
 *    Sets × Reps × Kg logger, Total Volume, Auto PR detection (+20 Gold!),
 *    1RM Epley calculator, Auto Rest Timer (60/90/120s) with chime.
 * 3. Nutrition, TDEE/Macros & Sleep Cycles (#651-653, #659, #661):
 *    BMR/TDEE/Macros calculator, Quick Meal logger, Caffeine log, 90-min Sleep Cycles.
 */
window.STG_STUDIO = (() => {
  'use strict';

  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

  const PIPELINE = ['lead', 'proposal', 'active', 'review', 'paid'];
  const PIPE_AR = { lead: 'عميل محتمل', proposal: 'عرض مرسل', active: 'جاري العمل', review: 'مراجعة', paid: 'مدفوع ✅' };
  const PIPE_EN = { lead: 'Lead', proposal: 'Proposal', active: 'Active', review: 'Review', paid: 'Paid ✅' };

  const restTimer = { sec: 0, id: null };

  function ensureStudioState(state) {
    state.studio = state.studio || {};
    const st = state.studio;
    if (!Array.isArray(st.clients)) st.clients = [];
    if (!Array.isArray(st.proposals)) st.proposals = [];
    if (!Array.isArray(st.workouts)) st.workouts = [];
    if (!st.prs) st.prs = {}; // { exerciseLower: maxWeight }
    if (!Array.isArray(st.meals)) st.meals = [];
    if (!st.caffeine) st.caffeine = {}; // { 'YYYY-MM-DD': count }
    if (!st.bio) st.bio = { weight: 75, height: 175, age: 24, sex: 'male', act: 1.55, goal: 'maintain' };
    return st;
  }

  function playBeep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = 780;
      g.gain.setValueAtTime(0.08, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
      o.connect(g); g.connect(ctx.destination);
      o.start(); o.stop(ctx.currentTime + 0.4);
    } catch {}
  }

  // ---------- 1. Freelance Mini CRM & Invoice Builder (Pro Hub tab: 'crm') ----------
  function renderCRMTab(wrap, state, money, ar) {
    const st = ensureStudioState(state);
    const totalPipeline = st.clients.reduce((s, c) => s + (Number(c.value) || 0), 0);
    const paidSum = st.clients.filter((c) => c.stage === 'paid').reduce((s, c) => s + (Number(c.value) || 0), 0);
    const wonProps = st.proposals.filter((p) => p.status === 'won').length;
    const winRate = st.proposals.length ? Math.round((wonProps / st.proposals.length) * 100) : 0;

    wrap.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <h3>💼 ${ar ? 'عملائي ومشاريعي (Mini CRM)' : 'Clients & Pipeline (Mini CRM)'}</h3>
            <span class="tag-emerald">${money(paidSum)} / ${money(totalPipeline)}</span>
          </div>
          <form id="st-client-form" class="expense-form" style="margin-bottom:10px">
            <div class="form-row-2"><input type="text" id="st-cl-name" placeholder="${ar ? 'اسم العميل' : 'Client name'}" required /><input type="text" id="st-cl-proj" placeholder="${ar ? 'المشروع / الخدمة' : 'Project'}" required /></div>
            <div class="form-row-3"><input type="number" id="st-cl-val" min="0" step="any" placeholder="${ar ? 'القيمة' : 'Value'}" required /><input type="text" id="st-cl-contact" placeholder="${ar ? 'إيميل / رقم' : 'Contact'}" /><button type="submit" class="btn btn-primary btn-sm">+ ${ar ? 'عميل' : 'Add'}</button></div>
          </form>
          <div class="list-stack">${st.clients.map((c) => `
            <div class="okr-card">
              <div class="cat-bar-head">
                <strong>${esc(c.name)} — ${esc(c.project)}</strong>
                <span style="display:flex;gap:5px;align-items:center">
                  <strong>${money(c.value)}</strong>
                  <button type="button" class="chip-btn" data-st-invoice="${esc(c.id)}" title="${ar ? 'إنشاء فاتورة PDF/HTML' : 'Invoice'}">🧾</button>
                  <button type="button" class="row-del" data-st-del-cl="${esc(c.id)}">🗑</button>
                </span>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;gap:6px;flex-wrap:wrap">
                <small class="subtitle">${esc(c.contact || '—')}</small>
                <select data-st-stage="${esc(c.id)}" style="width:auto;padding:3px 7px;font-size:0.78rem">
                  ${PIPELINE.map((p) => `<option value="${p}" ${c.stage === p ? 'selected' : ''}>${esc(ar ? PIPE_AR[p] : PIPE_EN[p])}</option>`).join('')}
                </select>
              </div>
            </div>`).join('') || `<div class="empty-state" style="padding:10px">—</div>`}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3>📨 ${ar ? 'عروض الشغل (Proposals)' : 'Proposals Tracker'}</h3>
            <span class="tag-emerald">Win Rate ${winRate}%</span>
          </div>
          <form id="st-prop-form" class="inline-form" style="grid-template-columns:1.4fr 100px auto;margin-bottom:10px">
            <input type="text" id="st-pr-title" placeholder="${ar ? 'عنوان العرض / Upwork...' : 'Proposal title'}" required />
            <input type="number" id="st-pr-amt" min="0" step="any" placeholder="${ar ? 'السعر' : 'Bid'}" />
            <button type="submit" class="btn btn-primary btn-sm">+</button>
          </form>
          <div class="list-stack">${st.proposals.map((p) => `
            <div class="bill-row">
              <span><strong>${esc(p.title)}</strong> (${money(p.amount)})</span>
              <span style="display:flex;gap:5px;align-items:center">
                <select data-st-pstat="${esc(p.id)}" style="width:auto;padding:3px 6px;font-size:0.78rem">
                  <option value="sent" ${p.status === 'sent' ? 'selected' : ''}>${ar ? 'مُرسل' : 'Sent'}</option>
                  <option value="won" ${p.status === 'won' ? 'selected' : ''}>${ar ? 'مقبول ✅' : 'Won ✅'}</option>
                  <option value="lost" ${p.status === 'lost' ? 'selected' : ''}>${ar ? 'مرفوض' : 'Lost'}</option>
                </select>
                <button type="button" class="row-del" data-st-del-pr="${esc(p.id)}">🗑</button>
              </span>
            </div>`).join('') || `<div class="empty-state" style="padding:8px">—</div>`}
          </div>
          <hr class="divider" />
          <h4>🧮 ${ar ? 'حاسبة صافي الربح بعد عمولات المنصة' : 'Net Payout Calculator'}</h4>
          <div class="form-row-3" style="margin-top:6px">
            <input type="number" id="st-fee-gross" min="0" step="any" placeholder="${ar ? 'المبلغ الإجمالي' : 'Gross'}" />
            <input type="number" id="st-fee-pct" min="0" max="50" value="10" placeholder="%" />
            <div class="mini-stat" style="padding:6px 8px"><strong id="st-fee-net">0</strong></div>
          </div>
        </div>
      </div>`;
  }

  function downloadInvoiceHTML(client, state, moneyFn, ar) {
    const seller = (state.settings && state.settings.userName) || 'Step to Grow Freelancer';
    const invNo = 'INV-' + Date.now().toString().slice(-6);
    const html = `<!DOCTYPE html><html lang="${ar ? 'ar' : 'en'}" dir="${ar ? 'rtl' : 'ltr'}"><head><meta charset="UTF-8"><title>${invNo}</title>
<style>body{font-family:system-ui,sans-serif;background:#f8fafc;padding:36px;color:#0f172a}.card{max-width:720px;margin:auto;background:#fff;padding:36px;border-radius:16px;box-shadow:0 10px 30px rgba(15,23,42,.08)}h1{color:#4f46e5;margin:0}table{width:100%;border-collapse:collapse;margin:24px 0}th,td{padding:12px;border-bottom:1px solid #e2e8f0;text-align:start}.tot{font-size:1.5rem;font-weight:800;text-align:end;color:#0f766e}@media print{body{background:#fff;padding:0}.card{box-shadow:none}}</style></head>
<body><div class="card"><h1>${ar ? 'فاتورة عمل' : 'INVOICE'} #${invNo}</h1><p>${todayISO()}</p>
<p><strong>${ar ? 'من:' : 'From:'}</strong> ${esc(seller)}<br><strong>${ar ? 'إلى:' : 'To:'}</strong> ${esc(client.name)} (${esc(client.contact || '')})</p>
<table><thead><tr><th>${ar ? 'الخدمة / المشروع' : 'Description'}</th><th>${ar ? 'الحالة' : 'Status'}</th><th>${ar ? 'المبلغ' : 'Amount'}</th></tr></thead>
<tbody><tr><td>${esc(client.project)}</td><td>${esc(client.stage)}</td><td>${esc(moneyFn(client.value))}</td></tr></tbody></table>
<div class="tot">${ar ? 'الإجمالي:' : 'Total:'} ${esc(moneyFn(client.value))}</div></div></body></html>`;
    const b = new Blob([html], { type: 'text/html;charset=utf-8' });
    const u = URL.createObjectURL(b), a = document.createElement('a');
    a.href = u; a.download = `${invNo}-${String(client.name).replace(/\s+/g, '_')}.html`; a.click(); URL.revokeObjectURL(u);
  }

  // ---------- 2. Gym Logger & 3. Nutrition / Sleep Cycles (inside view-wellness) ----------
  function renderWellnessStudio(ctx) {
    const el = document.getElementById('studio-wellness-panel');
    if (!el) return;
    const { state, ar } = ctx;
    const st = ensureStudioState(state);
    const td = todayISO();
    const todayMeals = st.meals.filter((m) => m.date === td);
    const kcalSum = todayMeals.reduce((s, m) => s + (Number(m.kcal) || 0), 0);
    const protSum = todayMeals.reduce((s, m) => s + (Number(m.protein) || 0), 0);
    const todayWorkouts = st.workouts.filter((w) => w.date === td);
    const totalVol = todayWorkouts.reduce((s, w) => s + w.sets * w.reps * w.kg, 0);
    const cafCount = st.caffeine[td] || 0;

    // BMR/TDEE (Mifflin-St Jeor)
    const b = st.bio;
    const bmr = 10 * b.weight + 6.25 * b.height - 5 * b.age + (b.sex === 'female' ? -161 : 5);
    const tdee = Math.round(bmr * (Number(b.act) || 1.55));
    const targetKcal = b.goal === 'cut' ? tdee - 400 : b.goal === 'bulk' ? tdee + 300 : tdee;
    const targetProt = Math.round(b.weight * 1.8);

    // 90-min sleep cycles from wake-up time
    const wake = (state.settings.sleepPlan && state.settings.sleepPlan.wakeup) || '07:00';
    const [wh, wm] = wake.split(':').map(Number);
    const wakeMins = (wh || 7) * 60 + (wm || 0);
    const bedSuggestions = [6, 5, 4].map((cycles) => {
      const m = ((wakeMins - cycles * 90 - 15) % 1440 + 1440) % 1440;
      const hh = Math.floor(m / 60), mm = m % 60;
      return `${cycles} ${ar ? 'دورات' : 'cycles'} (${(cycles * 1.5).toFixed(1)}h): <strong>${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}</strong>`;
    });

    el.innerHTML = `
      <div class="grid-2" style="margin-top:14px">
        <!-- #703-707 Gym & PR Logger -->
        <div class="card">
          <div class="card-header">
            <h3>🏋️ ${ar ? 'سجل الجيم والأوزان (Gym & PRs)' : 'Gym & PR Logger'}</h3>
            <span class="tag-emerald">${totalVol.toLocaleString('en-US')} kg</span>
          </div>
          <form id="st-workout-form" class="expense-form" style="margin-bottom:10px">
            <input type="text" id="st-wk-name" placeholder="${ar ? 'التمرين (مثلاً: Bench Press)' : 'Exercise name'}" required />
            <div class="form-row-3">
              <input type="number" id="st-wk-sets" min="1" value="3" placeholder="Sets" required />
              <input type="number" id="st-wk-reps" min="1" value="10" placeholder="Reps" required />
              <input type="number" id="st-wk-kg" min="0" step="0.5" value="20" placeholder="Kg" required />
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
              <button type="submit" class="btn btn-primary btn-sm">+ ${ar ? 'تسجيل' : 'Log Set'}</button>
              <button type="button" class="chip-btn" data-st-rest="60">⏱ 60s</button>
              <button type="button" class="chip-btn" data-st-rest="90">⏱ 90s</button>
              <button type="button" class="chip-btn" data-st-rest="120">⏱ 120s</button>
              <span class="tag-emerald" id="st-rest-disp">${restTimer.sec > 0 ? `${restTimer.sec}s` : '—'}</span>
            </div>
          </form>
          <div class="list-stack">${todayWorkouts.map((w) => {
            const orm = Math.round(w.kg * (1 + w.reps / 30));
            return `<div class="bill-row">
              <span><strong>${esc(w.name)}</strong> ${w.isPR ? '🏆 PR!' : ''}<div class="subtitle" style="font-size:0.74rem">${w.sets}×${w.reps} × ${w.kg}kg • 1RM ≈ ${orm}kg</div></span>
              <button type="button" class="row-del" data-st-del-wk="${esc(w.id)}">🗑</button>
            </div>`;
          }).join('') || `<div class="empty-state" style="padding:8px">—</div>`}</div>
        </div>

        <!-- #651-653 Nutrition, TDEE/Macros & Caffeine -->
        <div class="card">
          <div class="card-header">
            <h3>🥗 ${ar ? 'التغذية والسعرات والبروتين' : 'Nutrition, TDEE & Macros'}</h3>
            <span class="tag-emerald">${kcalSum}/${targetKcal} kcal</span>
          </div>
          <div class="form-row-3" style="margin-bottom:8px">
            <label class="field"><span>${ar ? 'الوزن kg' : 'Weight'}</span><input type="number" id="st-bio-w" value="${b.weight}" /></label>
            <label class="field"><span>${ar ? 'الطول cm' : 'Height'}</span><input type="number" id="st-bio-h" value="${b.height}" /></label>
            <label class="field"><span>${ar ? 'الهدف' : 'Goal'}</span><select id="st-bio-g"><option value="cut" ${b.goal === 'cut' ? 'selected' : ''}>${ar ? 'تنشيف' : 'Cut'}</option><option value="maintain" ${b.goal === 'maintain' ? 'selected' : ''}>${ar ? 'ثبات' : 'Maintain'}</option><option value="bulk" ${b.goal === 'bulk' ? 'selected' : ''}>${ar ? 'تضخيم' : 'Bulk'}</option></select></label>
          </div>
          <div class="leak-summary" style="margin-bottom:8px">
            <span>🔥 TDEE: <strong>${tdee}</strong></span>
            <span>🥩 ${ar ? 'بروتين:' : 'Protein:'} <strong>${protSum}/${targetProt}g</strong></span>
            <span>☕ <button type="button" class="chip-btn" id="st-caf-add">+1</button> <strong>${cafCount}</strong></span>
          </div>
          <form id="st-meal-form" class="inline-form" style="grid-template-columns:1.4fr 78px 72px auto;margin-bottom:8px">
            <input type="text" id="st-ml-name" placeholder="${ar ? 'وجبة (مثلاً: فطار بيض)' : 'Meal'}" required />
            <input type="number" id="st-ml-kcal" min="1" placeholder="kcal" required />
            <input type="number" id="st-ml-prot" min="0" placeholder="P(g)" />
            <button type="submit" class="btn btn-soft btn-sm">+</button>
          </form>
          <div class="list-stack">${todayMeals.map((m) => `<div class="bill-row"><span>${esc(m.name)} (${m.kcal} kcal • ${m.protein}g P)</span><button type="button" class="row-del" data-st-del-ml="${esc(m.id)}">🗑</button></div>`).join('')}</div>
          <div class="ax-graph-wrap" style="margin-top:10px;margin-bottom:0">
            <small class="subtitle" style="display:block;margin-bottom:4px">🌙 ${ar ? `أفضل أوقات النوم للاستيقاظ ${wake} (دورات 90 دقيقة):` : `Best bedtimes to wake at ${wake}:`}</small>
            <div style="font-size:0.82rem;display:flex;gap:10px;flex-wrap:wrap">${bedSuggestions.map((x) => `<span>${x}</span>`).join(' • ')}</div>
          </div>
        </div>
      </div>`;
  }

  function bindEvents(ctx) {
    const { getState, save, toast, ar, getMoney, onAwardGold, renderProHub, renderWellness } = ctx;

    document.addEventListener('submit', (e) => {
      const f = e.target; if (!f) return;
      const st = ensureStudioState(getState());
      if (f.id === 'st-client-form') {
        e.preventDefault();
        st.clients.unshift({ id: uid(), name: document.getElementById('st-cl-name').value.trim(), project: document.getElementById('st-cl-proj').value.trim(), value: Number(document.getElementById('st-cl-val').value) || 0, contact: document.getElementById('st-cl-contact').value.trim(), stage: 'lead' });
        save(); renderProHub(); toast(ar() ? '💼 تمت إضافة العميل' : 'Client added');
      } else if (f.id === 'st-prop-form') {
        e.preventDefault();
        st.proposals.unshift({ id: uid(), title: document.getElementById('st-pr-title').value.trim(), amount: Number(document.getElementById('st-pr-amt').value) || 0, status: 'sent' });
        save(); renderProHub();
      } else if (f.id === 'st-workout-form') {
        e.preventDefault();
        const name = document.getElementById('st-wk-name').value.trim();
        const sets = Math.max(1, Number(document.getElementById('st-wk-sets').value) || 3);
        const reps = Math.max(1, Number(document.getElementById('st-wk-reps').value) || 10);
        const kg = Math.max(0, Number(document.getElementById('st-wk-kg').value) || 0);
        const key = name.toLowerCase();
        const prevPR = Number(st.prs[key]) || 0;
        const isPR = kg > prevPR && kg > 0;
        if (isPR) {
          st.prs[key] = kg;
          if (onAwardGold) onAwardGold(20);
          toast(ar() ? `🏆 رقم قياسي جديد (PR) في ${name}: ${kg}kg! (+20 🪙)` : `🏆 New PR! ${name}: ${kg}kg (+20 🪙)`);
        }
        st.workouts.unshift({ id: uid(), name, sets, reps, kg, isPR, date: todayISO() });
        save(); renderWellness();
      } else if (f.id === 'st-meal-form') {
        e.preventDefault();
        st.meals.unshift({ id: uid(), name: document.getElementById('st-ml-name').value.trim(), kcal: Number(document.getElementById('st-ml-kcal').value) || 0, protein: Number(document.getElementById('st-ml-prot').value) || 0, date: todayISO() });
        save(); renderWellness();
      }
    });

    document.addEventListener('change', (e) => {
      const t = e.target; if (!t) return;
      const st = ensureStudioState(getState());
      if (t.dataset && t.dataset.stStage) {
        const c = st.clients.find((x) => x.id === t.dataset.stStage);
        if (c) { c.stage = t.value; if (t.value === 'paid' && onAwardGold) onAwardGold(30); save(); renderProHub(); }
      } else if (t.dataset && t.dataset.stPstat) {
        const p = st.proposals.find((x) => x.id === t.dataset.stPstat);
        if (p) { p.status = t.value; save(); renderProHub(); }
      } else if (t.id === 'st-bio-w') { st.bio.weight = Number(t.value) || 75; save(); renderWellness(); }
      else if (t.id === 'st-bio-h') { st.bio.height = Number(t.value) || 175; save(); renderWellness(); }
      else if (t.id === 'st-bio-g') { st.bio.goal = t.value; save(); renderWellness(); }
    });

    document.addEventListener('input', (e) => {
      if (e.target && (e.target.id === 'st-fee-gross' || e.target.id === 'st-fee-pct')) {
        const gr = Number(document.getElementById('st-fee-gross')?.value) || 0;
        const pct = Number(document.getElementById('st-fee-pct')?.value) || 0;
        const out = document.getElementById('st-fee-net');
        if (out) out.textContent = getMoney()(gr * (1 - pct / 100));
      }
    });

    document.addEventListener('click', (e) => {
      const st = ensureStudioState(getState());
      const inv = e.target.closest('[data-st-invoice]');
      if (inv) {
        const c = st.clients.find((x) => x.id === inv.dataset.stInvoice);
        if (c) { downloadInvoiceHTML(c, getState(), getMoney(), ar()); toast(ar() ? '🧾 تم تنزيل الفاتورة!' : '🧾 Invoice downloaded!'); }
        return;
      }
      const dcl = e.target.closest('[data-st-del-cl]');
      if (dcl) { st.clients = st.clients.filter((x) => x.id !== dcl.dataset.stDelCl); save(); renderProHub(); return; }
      const dpr = e.target.closest('[data-st-del-pr]');
      if (dpr) { st.proposals = st.proposals.filter((x) => x.id !== dpr.dataset.stDelPr); save(); renderProHub(); return; }
      const dwk = e.target.closest('[data-st-del-wk]');
      if (dwk) { st.workouts = st.workouts.filter((x) => x.id !== dwk.dataset.stDelWk); save(); renderWellness(); return; }
      const dml = e.target.closest('[data-st-del-ml]');
      if (dml) { st.meals = st.meals.filter((x) => x.id !== dml.dataset.stDelMl); save(); renderWellness(); return; }
      if (e.target.closest('#st-caf-add')) {
        const td = todayISO(); st.caffeine[td] = (st.caffeine[td] || 0) + 1; save(); renderWellness();
        if (st.caffeine[td] >= 4) toast(ar() ? '☕ تنبيه: شربت 4+ كافيين اليوم — قلّل عشان نومك!' : '☕ 4+ caffeine today — watch your sleep!');
        return;
      }
      const rest = e.target.closest('[data-st-rest]');
      if (rest) {
        clearInterval(restTimer.id);
        restTimer.sec = Number(rest.dataset.stRest) || 60;
        const d = document.getElementById('st-rest-disp');
        if (d) d.textContent = `${restTimer.sec}s`;
        restTimer.id = setInterval(() => {
          restTimer.sec--;
          const el = document.getElementById('st-rest-disp');
          if (restTimer.sec <= 0) {
            clearInterval(restTimer.id);
            if (el) el.textContent = '✓';
            playBeep(); toast(ar() ? '⏱️ انتهت الراحة — يلا المجموعة الجاية!' : '⏱️ Rest over — next set!');
          } else if (el) el.textContent = `${restTimer.sec}s`;
        }, 1000);
      }
    });
  }

  return { ensureStudioState, renderCRMTab, renderWellnessStudio, bindEvents };
})();
