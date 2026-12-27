/* Scholar, Health Plus & Analytics Studio Module (internal release tracked in chat only)
 * #3 Study & Exam Tools (Quick Quiz from Flashcards, Final Grade Needed, Absence Counter, Book ETA)
 * #4 Health Plus (BMI & Daily Water Need, Medical Labs & Blood Pressure, Power Nap Timer, 4-7-8 / Sigh Breathing)
 * #5 Analytics Studio & Local Automation (Correlation Finder, Life Balance Index, Year Progress, Workflows, Auto-Snapshots)
 */
window.STG_SCHOLAR = (() => {
  'use strict';

  const SNAP_KEY = 'stg_auto_snapshots_v1';
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const addDays = (iso, n) => { const [y, m, d] = iso.split('-').map(Number); const dt = new Date(y, m - 1, d); dt.setDate(dt.getDate() + n); return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`; };

  const quiz = { idx: 0, score: 0, showAns: false, active: false };
  const nap = { sec: 0, id: null };

  function ensureScholarState(state) {
    state.scholar = state.scholar || {};
    const sc = state.scholar;
    if (!Array.isArray(sc.absences)) sc.absences = []; // [{ id, subject, missed, total }]
    if (!Array.isArray(sc.labs)) sc.labs = []; // [{ id, name, value, date }]
    if (!Array.isArray(sc.bpLogs)) sc.bpLogs = []; // [{ id, sys, dia, pulse, date }]
    if (!sc.workflows) sc.workflows = { all5Prayers: true, waterGoal: true, score80: true };
    if (!sc.wfPaid) sc.wfPaid = {}; // { 'YYYY-MM-DD': { all5Prayers, waterGoal, score80 } }
    return sc;
  }

  // ---------- #5 Auto-Snapshots (Last 5 Local Recovery Copies) ----------
  function saveSnapshot(state) {
    try {
      const arr = JSON.parse(localStorage.getItem(SNAP_KEY) || '[]');
      const list = Array.isArray(arr) ? arr : [];
      list.unshift({ id: uid(), ts: new Date().toISOString(), data: JSON.stringify(state) });
      localStorage.setItem(SNAP_KEY, JSON.stringify(list.slice(0, 5)));
    } catch {}
  }
  function loadSnapshots() {
    try {
      const arr = JSON.parse(localStorage.getItem(SNAP_KEY) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch { return []; }
  }

  // ---------- #5 Local Automation Rules (Workflows) ----------
  function checkWorkflows(state, scoreObj, awardGoldFn, toastFn, ar) {
    const sc = ensureScholarState(state);
    const td = todayISO();
    sc.wfPaid[td] = sc.wfPaid[td] || {};
    const paid = sc.wfPaid[td];
    if (sc.workflows.all5Prayers && scoreObj.prayersDone === 5 && !paid.all5Prayers) {
      paid.all5Prayers = true;
      if (awardGoldFn) awardGoldFn(20);
      if (toastFn) toastFn(ar ? '⚡ أتمتة: الـ 5 صلوات مكتملة (+20 🪙 بونص!)' : '⚡ Workflow: All 5 prayers (+20 🪙)');
    }
    if (sc.workflows.waterGoal && scoreObj.waterDone >= scoreObj.waterTarget && !paid.waterGoal) {
      paid.waterGoal = true;
      if (awardGoldFn) awardGoldFn(10);
      if (toastFn) toastFn(ar ? '⚡ أتمتة: وصلت لهدف المياه (+10 🪙 بونص!)' : '⚡ Workflow: Water goal hit (+10 🪙)');
    }
    if (sc.workflows.score80 && scoreObj.total >= 80 && !paid.score80) {
      paid.score80 = true;
      if (awardGoldFn) awardGoldFn(25);
      if (toastFn) toastFn(ar ? '⚡ أتمتة: يوم أسطوري (80+/100)! (+25 🪙)' : '⚡ Workflow: Score 80+ (+25 🪙)');
    }
  }

  // ---------- #3 Study & Exam Tools (inside view-pomodoro) ----------
  function renderStudyPanel(ctx) {
    const el = document.getElementById('scholar-study-panel');
    if (!el) return;
    const { state, ar } = ctx;
    const sc = ensureScholarState(state);
    const cards = (state.toolkit && Array.isArray(state.toolkit.flashcards)) ? state.toolkit.flashcards : [];
    let quizHtml = '';
    if (cards.length) {
      const cur = cards[quiz.idx % cards.length];
      quizHtml = `<div class="flashcard-box" style="padding:14px">
        <div class="cat-bar-head" style="width:100%"><small class="subtitle">${ar ? 'سؤال' : 'Q'} ${(quiz.idx % cards.length) + 1}/${cards.length}</small><span class="tag-emerald">${ar ? 'النتيجة:' : 'Score:'} ${quiz.score}</span></div>
        <div class="fc-front">${esc(cur.front || cur.q || '—')}</div>
        ${quiz.showAns ? `<div class="fc-back">${esc(cur.back || cur.a || '—')}</div>
          <div style="display:flex;gap:8px;justify-content:center">
            <button type="button" class="btn btn-primary btn-sm" id="sch-q-right">✅ ${ar ? 'عرفتها' : 'Got it'}</button>
            <button type="button" class="btn btn-ghost btn-sm" id="sch-q-wrong">❌ ${ar ? 'راجعها' : 'Missed'}</button>
          </div>`
          : `<button type="button" class="btn btn-soft btn-sm" id="sch-q-reveal">${ar ? 'إظهار الإجابة' : 'Reveal Answer'}</button>`}
      </div>`;
    } else {
      quizHtml = `<div class="empty-state" style="padding:10px">${ar ? 'أضف بطاقات Flashcards من صفحة الأدوات المتقدمة عشان يبدأ الاختبار السريع!' : 'Add Flashcards in Pro Toolkit to start a Quick Quiz!'}</div>`;
    }

    el.innerHTML = `
      <div class="grid-2" style="margin-top:14px">
        <div class="card">
          <div class="card-header"><h3>🧪 ${ar ? 'اختبار سريع (Active Recall Quiz)' : 'Quick Recall Quiz'}</h3></div>
          ${quizHtml}
          <hr class="divider" />
          <h4>🎯 ${ar ? 'أحتاج أجيب كام في الفاينال؟' : 'Final Grade Needed Calculator'}</h4>
          <div class="form-row-3" style="margin-top:6px">
            <input type="number" id="sch-gr-cur" min="0" max="100" value="40" placeholder="${ar ? 'أعمال السنة' : 'Earned'}" />
            <input type="number" id="sch-gr-w" min="1" max="99" value="50" placeholder="${ar ? 'الوزن %' : 'Weight%'}" />
            <input type="number" id="sch-gr-tg" min="1" max="100" value="85" placeholder="${ar ? 'الهدف %' : 'Target%'}" />
          </div>
          <div class="leak-summary" id="sch-gr-out" style="margin-top:8px">—</div>
        </div>

        <div class="card">
          <div class="card-header"><h3>🎓 ${ar ? 'عدّاد الغياب للمواد (تنبيه قبل 20%)' : 'Absence Counter (20% alert)'}</h3></div>
          <form id="sch-abs-form" class="inline-form" style="grid-template-columns:1.3fr 72px 72px auto;margin-bottom:10px">
            <input type="text" id="sch-ab-sub" placeholder="${ar ? 'المادة' : 'Subject'}" required />
            <input type="number" id="sch-ab-miss" min="0" value="1" title="Missed" />
            <input type="number" id="sch-ab-tot" min="1" value="14" title="Total lectures" />
            <button type="submit" class="btn btn-primary btn-sm">+</button>
          </form>
          <div class="list-stack">${sc.absences.map((a) => {
            const pct = Math.round((a.missed / Math.max(1, a.total)) * 100);
            const warn = pct >= 15;
            return `<div class="bill-row">
              <span><strong>${esc(a.subject)}</strong> • ${a.missed}/${a.total} (${pct}%) ${warn ? '⚠️' : ''}</span>
              <span style="display:flex;gap:5px;align-items:center">
                <button type="button" class="chip-btn" data-sch-ab-inc="${esc(a.id)}">+1</button>
                <button type="button" class="row-del" data-sch-ab-del="${esc(a.id)}">🗑</button>
              </span>
            </div>`;
          }).join('') || `<div class="empty-state" style="padding:8px">—</div>`}</div>
        </div>
      </div>`;
    updateFinalGradeCalc(ar);
  }

  function updateFinalGradeCalc(ar) {
    const out = document.getElementById('sch-gr-out');
    if (!out) return;
    const earned = Number(document.getElementById('sch-gr-cur')?.value) || 0;
    const weight = Math.max(1, Math.min(99, Number(document.getElementById('sch-gr-w')?.value) || 50));
    const target = Number(document.getElementById('sch-gr-tg')?.value) || 85;
    const remW = 100 - weight;
    const needed = Math.round(((target - earned) / remW) * 100);
    out.innerHTML = needed <= 0
      ? (ar ? '✅ ضمنت الدرجة المستهدفة بالفعل!' : '✅ Target already achieved!')
      : needed > 100
        ? (ar ? `⚠️ صعب رياضياً (${needed}% في الفاينال)` : `⚠️ Needs ${needed}% on final`)
        : (ar ? `تحتاج تجيب <strong>${needed}%</strong> في الفاينال للوصول إلى ${target}%` : `You need <strong>${needed}%</strong> on the final`);
  }

  // ---------- #4 Health Plus (inside view-wellness) ----------
  function renderHealthPlusPanel(ctx) {
    const el = document.getElementById('scholar-health-panel');
    if (!el) return;
    const { state, ar } = ctx;
    const sc = ensureScholarState(state);
    const bio = (state.studio && state.studio.bio) || { weight: 75, height: 175 };
    const w = Number(bio.weight) || 75, hM = (Number(bio.height) || 175) / 100;
    const bmi = (w / Math.max(0.5, hM * hM)).toFixed(1);
    const waterL = (w * 0.035).toFixed(1);
    const bmiCat = bmi < 18.5 ? (ar ? 'نحافة' : 'Underweight') : bmi < 25 ? (ar ? 'طبيعي ✅' : 'Normal ✅') : bmi < 30 ? (ar ? 'وزن زائد' : 'Overweight') : (ar ? 'سمنة' : 'Obese');

    el.innerHTML = `
      <div class="grid-2" style="margin-top:14px">
        <div class="card">
          <div class="card-header"><h3>🧮 ${ar ? 'مؤشر الكتلة والماء والقيلولة' : 'BMI, Hydration & Power Nap'}</h3><span class="tag-emerald">BMI ${bmi}</span></div>
          <div class="leak-summary" style="margin-bottom:10px">
            <span>${ar ? 'التصنيف:' : 'Status:'} <strong>${bmiCat}</strong></span>
            <span>💧 ${ar ? 'الاحتياج اليومي:' : 'Daily Water:'} <strong>${waterL} L</strong></span>
          </div>
          <h4>😴 ${ar ? 'مؤقت قيلولة ذكية (Power Nap)' : 'Power Nap Timer'}</h4>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:6px">
            <button type="button" class="chip-btn" data-sch-nap="600">10m</button>
            <button type="button" class="chip-btn" data-sch-nap="1200">20m</button>
            <button type="button" class="chip-btn" data-sch-nap="5400">90m</button>
            <button type="button" class="btn btn-ghost btn-sm" id="sch-nap-stop">✕</button>
            <span class="tag-emerald" id="sch-nap-disp">${nap.sec > 0 ? `${Math.ceil(nap.sec / 60)}m` : '—'}</span>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><h3>🩺 ${ar ? 'التحاليل الطبية وضغط الدم' : 'Medical Labs & Blood Pressure'}</h3></div>
          <form id="sch-lab-form" class="inline-form" style="grid-template-columns:1.3fr 100px auto;margin-bottom:8px">
            <input type="text" id="sch-lb-name" placeholder="${ar ? 'التحليل (Vitamin D / B12...)' : 'Lab name'}" required />
            <input type="text" id="sch-lb-val" placeholder="${ar ? 'القيمة' : 'Value'}" required />
            <button type="submit" class="btn btn-primary btn-sm">+</button>
          </form>
          <div class="list-stack">${sc.labs.slice(0, 6).map((l) => `<div class="bill-row"><span>🧪 <strong>${esc(l.name)}</strong>: ${esc(l.value)} (${esc(l.date)})</span><button type="button" class="row-del" data-sch-lb-del="${esc(l.id)}">🗑</button></div>`).join('')}</div>
          <form id="sch-bp-form" class="inline-form" style="grid-template-columns:1fr 1fr 1fr auto;margin-top:8px;margin-bottom:4px">
            <input type="number" id="sch-bp-sys" placeholder="SYS" required />
            <input type="number" id="sch-bp-dia" placeholder="DIA" required />
            <input type="number" id="sch-bp-pul" placeholder="BPM" />
            <button type="submit" class="btn btn-soft btn-sm">+</button>
          </form>
          <div class="list-stack">${sc.bpLogs.slice(0, 3).map((b) => `<div class="bill-row"><span>❤️ ${b.sys}/${b.dia} mmHg ${b.pulse ? `• ${b.pulse} bpm` : ''} (${esc(b.date)})</span><button type="button" class="row-del" data-sch-bp-del="${esc(b.id)}">🗑</button></div>`).join('')}</div>
        </div>
      </div>`;
  }

  // ---------- #5 Analytics Studio, Correlations & Workflows (Pro Hub tab: 'analytics') ----------
  function renderAnalyticsTab(wrap, state, scoreFn, ar) {
    const sc = ensureScholarState(state);
    const td = todayISO();
    // Year progress
    const now = new Date();
    const startYr = new Date(now.getFullYear(), 0, 1);
    const endYr = new Date(now.getFullYear() + 1, 0, 1);
    const yrPct = Math.round(((now - startYr) / (endYr - startYr)) * 100);
    const daysLeft = Math.ceil((endYr - now) / 86400000);

    // Correlation Finder: Good Sleep vs Score & Prayers vs Score over last 30 days
    let gsSum = 0, gsN = 0, bsSum = 0, bsN = 0, p5Sum = 0, p5N = 0, plSum = 0, plN = 0;
    for (let i = 0; i < 30; i++) {
      const dt = addDays(td, -i);
      const s = scoreFn(dt);
      const sl = state.sleepLogs && state.sleepLogs[dt];
      if (sl && sl.inBed && sl.phoneAway) { gsSum += s.total; gsN++; } else { bsSum += s.total; bsN++; }
      if (s.prayersDone === 5) { p5Sum += s.total; p5N++; } else if (s.prayersDone > 0) { plSum += s.total; plN++; }
    }
    const gsAvg = gsN ? Math.round(gsSum / gsN) : 0, bsAvg = bsN ? Math.round(bsSum / bsN) : 0;
    const p5Avg = p5N ? Math.round(p5Sum / p5N) : 0, plAvg = plN ? Math.round(plSum / plN) : 0;

    // Life Balance Index from lifeWheel
    const lw = state.lifeWheel || { faith: 7, health: 6, study: 7, work: 6, money: 6, balance: 6 };
    const vals = Object.values(lw).map(Number);
    const lwAvg = vals.reduce((a, b) => a + b, 0) / Math.max(1, vals.length);
    const variance = vals.reduce((a, b) => a + Math.pow(b - lwAvg, 2), 0) / Math.max(1, vals.length);
    const balanceIdx = Math.max(10, Math.min(100, Math.round(lwAvg * 10 - variance * 3)));

    const snaps = loadSnapshots();

    wrap.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <div class="card-header"><h3>📊 ${ar ? 'مكتشف الارتباطات وتوازن الحياة' : 'Correlations & Life Balance'}</h3><span class="tag-emerald">${balanceIdx}/100</span></div>
          <div class="list-stack" style="margin-bottom:10px">
            <div class="bill-row"><span>🌙 ${ar ? 'أيام النوم الجيد:' : 'Good Sleep Days:'}</span><strong>${gsAvg}/100 (${gsN}d) vs ${bsAvg}/100</strong></div>
            <div class="bill-row"><span>🕌 ${ar ? 'أيام الـ 5 صلوات:' : 'All-5 Prayer Days:'}</span><strong>${p5Avg}/100 (${p5N}d) vs ${plAvg}/100</strong></div>
            <div class="bill-row"><span>⚖️ ${ar ? 'مؤشر توازن الحياة:' : 'Life Balance Index:'}</span><strong>${balanceIdx} / 100</strong></div>
          </div>
          <div>
            <div class="cat-bar-head"><span>⏳ ${ar ? `تقدّم سنة ${now.getFullYear()}` : `${now.getFullYear()} Progress`}</span><strong>${yrPct}% (${daysLeft} ${ar ? 'يوم متبقي' : 'days left'})</strong></div>
            <div class="progress-bar" style="height:10px"><div class="progress-fill fill-indigo" style="width:${yrPct}%"></div></div>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><h3>⚡ ${ar ? 'قواعد الأتمتة المحلية (Workflows)' : 'Local Automation Workflows'}</h3></div>
          <div class="list-stack">
            <label class="mod-toggle" style="padding:9px 11px;border:1px solid var(--border);border-radius:10px;background:var(--surface-2)"><input type="checkbox" data-sch-wf="all5Prayers" ${sc.workflows.all5Prayers ? 'checked' : ''} /><span>🕌 ${ar ? 'إتمام 5 صلوات ← +20 🪙 بونص يومي' : 'All 5 prayers → +20 🪙'}</span></label>
            <label class="mod-toggle" style="padding:9px 11px;border:1px solid var(--border);border-radius:10px;background:var(--surface-2)"><input type="checkbox" data-sch-wf="waterGoal" ${sc.workflows.waterGoal ? 'checked' : ''} /><span>💧 ${ar ? 'الوصول لهدف المياه ← +10 🪙 بونص' : 'Water goal hit → +10 🪙'}</span></label>
            <label class="mod-toggle" style="padding:9px 11px;border:1px solid var(--border);border-radius:10px;background:var(--surface-2)"><input type="checkbox" data-sch-wf="score80" ${sc.workflows.score80 ? 'checked' : ''} /><span>⭐ ${ar ? 'تقييم اليوم ≥ 80/100 ← +25 🪙' : 'Daily score ≥ 80 → +25 🪙'}</span></label>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3>💾 ${ar ? 'لقطات الاسترجاع التلقائي (آخر 5 نسخ)' : 'Local Auto-Snapshots (Last 5)'}</h3>
          <button type="button" class="btn btn-primary btn-sm" id="sch-save-snap">+ ${ar ? 'حفظ لقطة الآن' : 'Save Snapshot'}</button>
        </div>
        <div class="list-stack">${snaps.map((sn) => `
          <div class="bill-row">
            <span>🕒 ${new Date(sn.ts).toLocaleString(ar ? 'ar-EG' : 'en-US')}</span>
            <button type="button" class="btn btn-soft btn-sm" data-sch-restore="${esc(sn.id)}">↩ ${ar ? 'استرجاع' : 'Restore'}</button>
          </div>`).join('') || `<div class="empty-state" style="padding:8px">${ar ? 'اضغط "+ حفظ لقطة الآن" لحفظ نسخة أمان فورية.' : 'Click "+ Save Snapshot" to create a local recovery point.'}</div>`}
        </div>
      </div>`;
  }

  function bindEvents(ctx) {
    const { getState, save, toast, ar, renderProHub, renderWellness, renderStudy, onRestoreState } = ctx;

    document.addEventListener('click', (e) => {
      const st = getState(), sc = ensureScholarState(st);
      const cards = (st.toolkit && Array.isArray(st.toolkit.flashcards)) ? st.toolkit.flashcards : [];
      if (e.target.closest('#sch-q-reveal')) { quiz.showAns = true; renderStudy(); return; }
      if (e.target.closest('#sch-q-right')) { quiz.score++; quiz.idx++; quiz.showAns = false; save(); renderStudy(); toast(ar() ? '✅ إجابة صحيحة!' : '✅ Correct!'); return; }
      if (e.target.closest('#sch-q-wrong')) { quiz.idx++; quiz.showAns = false; renderStudy(); return; }
      const abInc = e.target.closest('[data-sch-ab-inc]');
      if (abInc) { const a = sc.absences.find((x) => x.id === abInc.dataset.schAbInc); if (a) { a.missed++; save(); renderStudy(); } return; }
      const abDel = e.target.closest('[data-sch-ab-del]');
      if (abDel) { sc.absences = sc.absences.filter((x) => x.id !== abDel.dataset.schAbDel); save(); renderStudy(); return; }
      const lbDel = e.target.closest('[data-sch-lb-del]');
      if (lbDel) { sc.labs = sc.labs.filter((x) => x.id !== lbDel.dataset.schLbDel); save(); renderWellness(); return; }
      const bpDel = e.target.closest('[data-sch-bp-del]');
      if (bpDel) { sc.bpLogs = sc.bpLogs.filter((x) => x.id !== bpDel.dataset.schBpDel); save(); renderWellness(); return; }
      const napBtn = e.target.closest('[data-sch-nap]');
      if (napBtn) {
        clearInterval(nap.id);
        nap.sec = Number(napBtn.dataset.schNap) || 1200;
        const el = document.getElementById('sch-nap-disp');
        if (el) el.textContent = `${Math.ceil(nap.sec / 60)}m`;
        nap.id = setInterval(() => {
          nap.sec -= 1;
          const d = document.getElementById('sch-nap-disp');
          if (nap.sec <= 0) { clearInterval(nap.id); if (d) d.textContent = '✓'; toast(ar() ? '⏰ انتهت القيلولة!' : '⏰ Nap over!'); }
          else if (d) d.textContent = `${Math.ceil(nap.sec / 60)}m`;
        }, 1000);
        return;
      }
      if (e.target.closest('#sch-nap-stop')) { clearInterval(nap.id); nap.sec = 0; const d = document.getElementById('sch-nap-disp'); if (d) d.textContent = '—'; return; }
      if (e.target.closest('#sch-save-snap')) { saveSnapshot(st); renderProHub(); toast(ar() ? '💾 تم حفظ لقطة استرجاع فورية!' : '💾 Snapshot saved!'); return; }
      const rst = e.target.closest('[data-sch-restore]');
      if (rst) {
        const sn = loadSnapshots().find((x) => x.id === rst.dataset.schRestore);
        if (sn && confirm(ar() ? 'استرجاع هذه اللقطة؟' : 'Restore this snapshot?')) {
          try { onRestoreState(JSON.parse(sn.data)); toast(ar() ? '↩ تم الاسترجاع!' : '↩ Restored!'); } catch {}
        }
      }
    });

    document.addEventListener('submit', (e) => {
      const f = e.target; if (!f) return;
      const st = getState(), sc = ensureScholarState(st);
      if (f.id === 'sch-abs-form') {
        e.preventDefault();
        sc.absences.push({ id: uid(), subject: document.getElementById('sch-ab-sub').value.trim(), missed: Number(document.getElementById('sch-ab-miss').value) || 0, total: Math.max(1, Number(document.getElementById('sch-ab-tot').value) || 14) });
        save(); renderStudy();
      } else if (f.id === 'sch-lab-form') {
        e.preventDefault();
        sc.labs.unshift({ id: uid(), name: document.getElementById('sch-lb-name').value.trim(), value: document.getElementById('sch-lb-val').value.trim(), date: todayISO() });
        save(); renderWellness();
      } else if (f.id === 'sch-bp-form') {
        e.preventDefault();
        sc.bpLogs.unshift({ id: uid(), sys: Number(document.getElementById('sch-bp-sys').value), dia: Number(document.getElementById('sch-bp-dia').value), pulse: Number(document.getElementById('sch-bp-pul').value) || 0, date: todayISO() });
        save(); renderWellness();
      }
    });

    document.addEventListener('input', (e) => {
      if (e.target && ['sch-gr-cur', 'sch-gr-w', 'sch-gr-tg'].includes(e.target.id)) updateFinalGradeCalc(ar());
    });
    document.addEventListener('change', (e) => {
      if (e.target && e.target.dataset && e.target.dataset.schWf) {
        const sc = ensureScholarState(getState());
        sc.workflows[e.target.dataset.schWf] = e.target.checked;
        save();
      }
    });
  }

  return { ensureScholarState, saveSnapshot, checkWorkflows, renderStudyPanel, renderHealthPlusPanel, renderAnalyticsTab, bindEvents };
})();
