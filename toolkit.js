/* Toolkit Module (20 Extra Pro Features) for Step to Grow (Qadam / قَدَم):
 * Notifications, GPA, Flashcards (SM-2 light), Books, Month-vs-Month comparison,
 * Shopping List, Zakat & Sadaqah, Month Calendar, Eisenhower Matrix, Box Breathing,
 * Weight + Fasting Timer, Projects/Subtasks, Spotlight Search, Qibla/Duha/Qiyam,
 * Quit Habit Counter, Markdown Export, Avatar Evolver, Year Wrapped Slides, Weekly Review.
 */
window.STG_TOOLKIT = (() => {
  'use strict';

  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const addDays = (iso, n) => { const [y, m, d] = iso.split('-').map(Number); const dt = new Date(y, m - 1, d); dt.setDate(dt.getDate() + n); return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`; };
  const diffDays = (a, b) => Math.max(0, Math.floor((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 86400000));

  function ensureToolkitState(state) {
    state.toolkit = state.toolkit || {};
    const tk = state.toolkit;
    if (!Array.isArray(tk.grades)) tk.grades = [];
    if (!Array.isArray(tk.flashcards)) tk.flashcards = [];
    if (!Array.isArray(tk.books)) tk.books = [];
    if (!Array.isArray(tk.shopping)) tk.shopping = [];
    if (!Array.isArray(tk.charity)) tk.charity = [];
    if (!Array.isArray(tk.weights)) tk.weights = [];
    if (!Array.isArray(tk.projects)) tk.projects = [];
    if (!Array.isArray(tk.quitHabits)) tk.quitHabits = [];
    if (!tk.fasting) tk.fasting = { active: false, startAt: null, hours: 16 };
    if (!tk.avatar) tk.avatar = { base: '🧑‍💻' };
    if (!tk.lastWeeklyReview) tk.lastWeeklyReview = '';
    if (typeof tk.zakatCash !== 'number') tk.zakatCash = 0;
    return tk;
  }

  // ---------- 1. Browser Notifications ----------
  async function requestNotifications(toastFn, ar) {
    if (!('Notification' in window)) { toastFn(ar ? 'المتصفح لا يدعم الإشعارات' : 'Notifications unsupported'); return; }
    const res = await Notification.requestPermission();
    toastFn(res === 'granted' ? (ar ? '🔔 تم تفعيل الإشعارات!' : '🔔 Notifications enabled!') : (ar ? 'تم رفض الإشعارات' : 'Permission denied'));
  }
  function sendNotification(title, body) {
    if ('Notification' in window && Notification.permission === 'granted') {
      const opts = { body, icon: './icon.svg' };
      const fallback = () => { try { new Notification(title, opts); } catch {} };
      // Android Chrome only allows notifications through the service worker
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) {
        navigator.serviceWorker.getRegistration()
          .then((reg) => (reg && reg.active ? reg.showNotification(title, opts) : fallback()))
          .catch(fallback);
      } else {
        fallback();
      }
    }
  }

  // ---------- 14. Qibla Bearing & Extra Prayer Times (Duha / Qiyam) ----------
  const CITY_COORDS = {
    alexandria: [31.2001, 29.9187], cairo: [30.0444, 31.2357], giza: [30.0131, 31.2089],
    mansoura: [31.0409, 31.3785], tanta: [30.7865, 31.0004], aswan: [24.0889, 32.8998],
    luxor: [25.6872, 32.6396], 'port said': [31.2653, 32.3019], suez: [29.9668, 32.5498],
    riyadh: [24.7136, 46.6753], dubai: [25.2048, 55.2708], istanbul: [41.0082, 28.9784],
    london: [51.5072, -0.1276], paris: [48.8566, 2.3522], 'new york': [40.7128, -74.0060],
  };
  function calcQiblaAngle(city) {
    const coords = CITY_COORDS[String(city || 'alexandria').toLowerCase()] || CITY_COORDS.alexandria;
    const lat1 = coords[0] * Math.PI / 180, lon1 = coords[1] * Math.PI / 180;
    const lat2 = 21.4225 * Math.PI / 180, lon2 = 39.8262 * Math.PI / 180;
    const y = Math.sin(lon2 - lon1) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(lon2 - lon1);
    return Math.round(((Math.atan2(y, x) * 180 / Math.PI) + 360) % 360);
  }
  function addMinsToHHMM(hhmm, delta) {
    if (!hhmm) return '—';
    const [h, m] = String(hhmm).split(' ')[0].split(':').map(Number);
    if (Number.isNaN(h)) return '—';
    const tot = ((h * 60 + m + delta) % 1440 + 1440) % 1440;
    const hr = Math.floor(tot / 60), mn = tot % 60;
    return `${hr % 12 || 12}:${String(mn).padStart(2, '0')} ${hr >= 12 ? 'PM' : 'AM'}`;
  }
  function calcQiyamTime(maghrib, fajr) {
    if (!maghrib || !fajr) return '—';
    const [mh, mm] = String(maghrib).split(':').map(Number);
    const [fh, fm] = String(fajr).split(':').map(Number);
    let mMin = mh * 60 + mm, fMin = fh * 60 + fm;
    if (fMin <= mMin) fMin += 1440;
    const nightLen = fMin - mMin;
    const startLastThird = Math.round(fMin - nightLen / 3) % 1440;
    const hr = Math.floor(startLastThird / 60), mn = startLastThird % 60;
    return `${hr % 12 || 12}:${String(mn).padStart(2, '0')} ${hr >= 12 ? 'PM' : 'AM'}`;
  }
  function renderPrayerExtras(state, ar) {
    const el = document.getElementById('prayer-extras-card');
    if (!el) return;
    const tim = state.prayerCache && state.prayerCache.timings;
    const fajr = tim && tim.Fajr, maghrib = tim && tim.Maghrib;
    // Estimate Sunrise as Fajr + 80m if API Sunrise not cached
    const sunrise = tim && tim.Sunrise ? tim.Sunrise : (fajr ? addMinsToHHMM(fajr, 80) : '—');
    const duha = tim && tim.Sunrise ? addMinsToHHMM(tim.Sunrise, 20) : (fajr ? addMinsToHHMM(fajr, 100) : '—');
    const qiyam = calcQiyamTime(maghrib, fajr);
    const qibla = calcQiblaAngle(state.settings.prayer && state.settings.prayer.city);
    el.innerHTML = `
      <div class="extras-grid">
        <div class="mini-stat"><span class="mini-stat-label">${ar ? '🌅 الشروق (تقريبي)' : '🌅 Sunrise'}</span><strong>${esc(sunrise)}</strong></div>
        <div class="mini-stat"><span class="mini-stat-label">${ar ? '☀️ صلاة الضحى' : '☀️ Duha'}</span><strong>${esc(duha)}</strong></div>
        <div class="mini-stat"><span class="mini-stat-label">${ar ? '🌙 ثلث الليل (قيام)' : '🌙 Last Third'}</span><strong>${esc(qiyam)}</strong></div>
        <div class="mini-stat qibla-stat">
          <span class="mini-stat-label">${ar ? '🧭 اتجاه القبلة' : '🧭 Qibla'}</span>
          <div class="qibla-compass">
            <div class="qibla-needle" style="transform:rotate(${qibla}deg)">▲</div>
            <strong>${qibla}°</strong>
          </div>
        </div>
      </div>`;
  }

  // ---------- 5. Month-vs-Month Category Comparison ----------
  function renderMonthComparison(state, selectedMonth, shiftMonthFn, moneyFn, getCatFn, ar) {
    const el = document.getElementById('month-comparison-wrap');
    if (!el) return;
    const prevMonth = shiftMonthFn(selectedMonth, -1);
    const curMap = {}, prevMap = {};
    (state.expenses || []).forEach((e) => {
      if ((e.date || '').startsWith(selectedMonth)) curMap[e.category] = (curMap[e.category] || 0) + Number(e.amount || 0);
      else if ((e.date || '').startsWith(prevMonth)) prevMap[e.category] = (prevMap[e.category] || 0) + Number(e.amount || 0);
    });
    const keys = [...new Set([...Object.keys(curMap), ...Object.keys(prevMap)])];
    if (!keys.length) { el.innerHTML = `<div class="empty-state" style="padding:10px">${ar ? 'سجّل مصاريف شهرين عشان تظهر المقارنة.' : 'Log expenses in 2 months to compare.'}</div>`; return; }
    el.innerHTML = `<div class="cat-legend">${keys.map((k) => {
      const c = getCatFn(k), cur = curMap[k] || 0, prv = prevMap[k] || 0;
      const diff = prv > 0 ? Math.round(((cur - prv) / prv) * 100) : (cur > 0 ? 100 : 0);
      const badge = diff > 0 ? `<span style="color:var(--rose)">↑ +${diff}%</span>` : diff < 0 ? `<span style="color:var(--emerald)">↓ ${diff}%</span>` : `<span>= 0%</span>`;
      return `<div class="bill-row"><span>${esc(c.emoji)} <strong>${esc(c.label)}</strong></span><span>${moneyFn(cur)} <small class="muted-text">(${moneyFn(prv)})</small> ${badge}</span></div>`;
    }).join('')}</div>`;
  }

  // ---------- 16. Markdown Journal Export ----------
  function exportJournalMarkdown(state) {
    const lines = [`# Step to Grow — Journal Export (${todayISO()})`, ''];
    Object.entries(state.journal || {}).sort((a, b) => b[0].localeCompare(a[0])).forEach(([dt, j]) => {
      lines.push(`## ${dt} ${j.mood || ''}`);
      if (j.win) lines.push(`- **Win:** ${j.win}`);
      if (j.tomorrow) lines.push(`- **Tomorrow:** ${j.tomorrow}`);
      lines.push('');
    });
    const b = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8;' });
    const u = URL.createObjectURL(b), a = document.createElement('a');
    a.href = u; a.download = `step-to-grow-journal-${todayISO()}.md`; a.click(); URL.revokeObjectURL(u);
  }

  // ---------- 18. Year in Review Wrapped Slides ----------
  let wrapSlide = 0;
  function openWrappedSlides(state, metrics, ar) {
    const tk = ensureToolkitState(state);
    const totalExp = (state.expenses || []).reduce((s, e) => s + Number(e.amount || 0), 0);
    const booksDone = tk.books.filter((b) => b.current >= b.total && b.total > 0).length;
    const slides = [
      { icon: '✨', title: ar ? `ملخص رحلتك في Step to Grow` : `Your Step to Grow Wrapped`, val: state.settings.userName || 'Champion', sub: `Level ${metrics.level} • ${metrics.xp} XP` },
      { icon: '🕌', title: ar ? 'الصلوات والقرآن' : 'Prayers & Quran', val: `${metrics.totalPrayers}`, sub: ar ? `${metrics.quranPages} صفحة قرآن • ${metrics.tasbeehTotal} تسبيحة` : `${metrics.quranPages} Quran pages • ${metrics.tasbeehTotal} tasbeeh` },
      { icon: '🌳', title: ar ? 'المذاكرة وغابة التركيز' : 'Study & Focus Forest', val: `${(metrics.studyMinutes / 60).toFixed(1)}h`, sub: ar ? `${metrics.trees} شجرة مزروعة` : `${metrics.trees} trees planted` },
      { icon: '📚', title: ar ? 'المهام والكتب' : 'Tasks & Books', val: `${metrics.doneTasks}`, sub: ar ? `مهمة منجزة • ${booksDone} كتاب مكتمل` : `tasks done • ${booksDone} books finished` },
      { icon: '💰', title: ar ? 'المال والتحويش' : 'Budget & Savings', val: `${Math.round(totalExp).toLocaleString('en-US')}`, sub: `${state.settings.currency} ${ar ? 'إجمالي المصاريف المسجلة' : 'total logged expenses'}` },
      { icon: '🔥', title: ar ? 'أيام الالتزام' : 'Consistency', val: `${metrics.activeDays}`, sub: ar ? 'يوم نشط — كمّل يا بطل!' : 'active days — keep growing!' },
    ];
    wrapSlide = 0;
    const body = document.getElementById('wrapped-slide-body');
    const draw = () => {
      const s = slides[wrapSlide];
      body.innerHTML = `<div class="wrapped-story">
        <div class="ws-dots">${slides.map((_, i) => `<span class="${i === wrapSlide ? 'on' : ''}"></span>`).join('')}</div>
        <div class="ws-icon">${s.icon}</div>
        <div class="ws-title">${esc(s.title)}</div>
        <div class="ws-val">${esc(s.val)}</div>
        <div class="ws-sub">${esc(s.sub)}</div>
      </div>`;
    };
    draw();
    document.getElementById('btn-wrap-prev').onclick = () => { wrapSlide = (wrapSlide - 1 + slides.length) % slides.length; draw(); };
    document.getElementById('btn-wrap-next').onclick = () => { wrapSlide = (wrapSlide + 1) % slides.length; draw(); };
    document.getElementById('wrapped-modal').classList.remove('hidden');
  }

  // ---------- 13. Spotlight Search across ALL data ----------
  function buildSpotlightResults(state, query, cmds, ar) {
    const q = String(query || '').trim().toLowerCase();
    const out = [];
    cmds.forEach((c, idx) => {
      if (!q || c.label.toLowerCase().includes(q)) out.push({ type: 'cmd', label: c.label, idx });
    });
    if (!q) return out;
    (state.tasks || []).forEach((t) => {
      if ((t.title || '').toLowerCase().includes(q)) out.push({ type: 'goto', view: 'tasks', label: `✓ ${t.title}` });
    });
    (state.expenses || []).forEach((e) => {
      if ((e.note || '').toLowerCase().includes(q) || String(e.amount).includes(q)) out.push({ type: 'goto', view: 'expenses', label: `💰 ${e.amount} — ${e.note || e.category}` });
    });
    const tk = ensureToolkitState(state);
    tk.books.forEach((b) => { if ((b.title || '').toLowerCase().includes(q)) out.push({ type: 'goto', view: 'toolkit', label: `📖 ${b.title}` }); });
    tk.projects.forEach((p) => { if ((p.title || '').toLowerCase().includes(q)) out.push({ type: 'goto', view: 'toolkit', label: `📁 ${p.title}` }); });
    Object.entries(state.journal || {}).forEach(([dt, j]) => {
      if (((j.win || '') + ' ' + (j.tomorrow || '')).toLowerCase().includes(q)) out.push({ type: 'goto', view: 'journal', label: `📝 ${dt}: ${(j.win || j.tomorrow).slice(0, 40)}` });
    });
    return out.slice(0, 14);
  }

  // ---------- Main Toolkit Hub Renderer ----------
  let activeTab = 'study';
  let breathTimer = null, breathPhase = 0;
  let fastTimer = null;

  function renderToolkitView(ctx) {
    const { state, save, money, ar, onToast, onOpenArchive, onAddExpense, onOpenWrapped, metrics } = ctx;
    const tk = ensureToolkitState(state);
    const wrap = document.getElementById('toolkit-content');
    if (!wrap) return;
    document.querySelectorAll('#toolkit-tabs [data-tk-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tkTab === activeTab));

    // ---- TAB 1: Study (GPA + Spaced Repetition Flashcards + Books) ----
    if (activeTab === 'study') {
      const totCr = tk.grades.reduce((s, g) => s + Number(g.credits || 0), 0);
      const pts = tk.grades.reduce((s, g) => {
        const sc = Number(g.score || 0);
        const gp = sc >= 90 ? 4 : sc >= 85 ? 3.7 : sc >= 80 ? 3.3 : sc >= 75 ? 3 : sc >= 70 ? 2.7 : sc >= 65 ? 2.3 : sc >= 60 ? 2 : 0;
        return s + gp * Number(g.credits || 0);
      }, 0);
      const gpa = totCr ? (pts / totCr).toFixed(2) : '0.00';
      const dueCards = tk.flashcards.filter((c) => !c.due || c.due <= todayISO());

      wrap.innerHTML = `<div class="grid-2">
        <div class="card">
          <div class="card-header"><h3>🎓 ${ar ? 'حاسبة المعدل والدرجات (GPA)' : 'GPA & Grades'}</h3><span class="tag-emerald">GPA: ${gpa} / 4.0</span></div>
          <form id="tk-grade-form" class="inline-form" style="grid-template-columns:1.3fr 70px 70px auto">
            <input type="text" id="tk-g-name" placeholder="${ar ? 'المادة' : 'Course'}" required />
            <input type="number" id="tk-g-cr" min="1" max="10" value="3" title="Credits" />
            <input type="number" id="tk-g-sc" min="0" max="100" value="85" title="Score %" />
            <button class="btn btn-primary btn-sm">+</button>
          </form>
          <div class="list-stack">${tk.grades.map((g) => `<div class="bill-row"><span><strong>${esc(g.name)}</strong> (${g.credits}cr)</span><span>${g.score}% <button class="row-del" data-tk-del-grade="${g.id}">🗑</button></span></div>`).join('') || `<div class="empty-state" style="padding:8px">—</div>`}</div>
        </div>

        <div class="card">
          <div class="card-header"><h3>🧠 ${ar ? 'بطاقات المراجعة المتباعدة' : 'Spaced Repetition Cards'}</h3><span class="tag-emerald">${dueCards.length} ${ar ? 'للمراجعة' : 'due'}</span></div>
          <form id="tk-fc-form" class="inline-form" style="grid-template-columns:1fr 1fr auto">
            <input type="text" id="tk-fc-q" placeholder="${ar ? 'السؤال / الكلمة' : 'Front'}" required />
            <input type="text" id="tk-fc-a" placeholder="${ar ? 'الإجابة / المعنى' : 'Back'}" required />
            <button class="btn btn-primary btn-sm">+</button>
          </form>
          ${dueCards.length ? `<div class="flashcard-box" id="tk-fc-active">
            <div class="fc-front">${esc(dueCards[0].q)}</div>
            <div class="fc-back hidden" id="tk-fc-back">${esc(dueCards[0].a)}</div>
            <button type="button" class="btn btn-soft btn-sm" id="tk-fc-flip">${ar ? 'إظهار الإجابة' : 'Flip Card'}</button>
            <div class="fc-rate hidden" id="tk-fc-rate">
              <button class="chip-btn" data-tk-fc-rate="${dueCards[0].id}" data-days="1">${ar ? 'صعب (1ي)' : 'Hard (1d)'}</button>
              <button class="chip-btn" data-tk-fc-rate="${dueCards[0].id}" data-days="3">${ar ? 'تمام (3ي)' : 'Good (3d)'}</button>
              <button class="chip-btn" data-tk-fc-rate="${dueCards[0].id}" data-days="7">${ar ? 'سهل (7ي)' : 'Easy (7d)'}</button>
            </div>
          </div>` : `<div class="empty-state" style="padding:10px">${ar ? 'كل البطاقات تمت مراجعتها! 🎉' : 'All caught up! 🎉'}</div>`}
        </div>
      </div>
      <div class="card">
        <div class="card-header"><h3>📚 ${ar ? 'مكتبة قراءة الكتب' : 'Reading Tracker'}</h3></div>
        <form id="tk-book-form" class="inline-form" style="grid-template-columns:1.5fr 1fr 90px auto">
          <input type="text" id="tk-b-title" placeholder="${ar ? 'اسم الكتاب' : 'Book title'}" required />
          <input type="text" id="tk-b-quote" placeholder="${ar ? 'اقتباس مفضل (اختياري)' : 'Favorite quote'}" />
          <input type="number" id="tk-b-total" min="1" value="250" title="Total pages" />
          <button class="btn btn-primary btn-sm">+</button>
        </form>
        <div class="goals-list">${tk.books.map((b) => {
          const pct = Math.min(100, Math.round(((b.current || 0) / Math.max(1, b.total)) * 100));
          return `<div class="goal-card"><div class="goal-head"><strong>📖 ${esc(b.title)}</strong><span>${b.current || 0}/${b.total} (${pct}%) <button class="chip-btn" data-tk-book-p10="${b.id}">+10p</button> <button class="row-del" data-tk-del-book="${b.id}">🗑</button></span></div><div class="progress-bar"><div class="progress-fill fill-indigo" style="width:${pct}%"></div></div>${b.quote ? `<small class="muted-text" style="display:block;margin-top:4px">"${esc(b.quote)}"</small>` : ''}</div>`;
        }).join('') || `<div class="empty-state" style="padding:8px">—</div>`}</div>
      </div>`;

      document.getElementById('tk-grade-form').onsubmit = (e) => { e.preventDefault(); tk.grades.push({ id: uid(), name: document.getElementById('tk-g-name').value.trim(), credits: Number(document.getElementById('tk-g-cr').value) || 3, score: Number(document.getElementById('tk-g-sc').value) || 0 }); save(); renderToolkitView(ctx); };
      document.getElementById('tk-fc-form').onsubmit = (e) => { e.preventDefault(); tk.flashcards.push({ id: uid(), q: document.getElementById('tk-fc-q').value.trim(), a: document.getElementById('tk-fc-a').value.trim(), due: todayISO() }); save(); renderToolkitView(ctx); };
      const flip = document.getElementById('tk-fc-flip');
      if (flip) flip.onclick = () => { document.getElementById('tk-fc-back').classList.remove('hidden'); document.getElementById('tk-fc-rate').classList.remove('hidden'); flip.classList.add('hidden'); };
      document.getElementById('tk-book-form').onsubmit = (e) => { e.preventDefault(); tk.books.push({ id: uid(), title: document.getElementById('tk-b-title').value.trim(), quote: document.getElementById('tk-b-quote').value.trim(), total: Math.max(1, Number(document.getElementById('tk-b-total').value) || 200), current: 0 }); save(); renderToolkitView(ctx); };
    }

    // ---- TAB 2: Planning (Month Calendar + Eisenhower Matrix + Projects/Subtasks) ----
    else if (activeTab === 'plan') {
      const now = new Date(), y = now.getFullYear(), m = now.getMonth();
      const firstDay = new Date(y, m, 1).getDay(), daysCount = new Date(y, m + 1, 0).getDate();
      const calCells = [];
      for (let i = 0; i < firstDay; i++) calCells.push('<div class="cal-cell empty"></div>');
      for (let d = 1; d <= daysCount; d++) {
        const iso = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const hasTask = state.tasks.some((t) => t.due === iso);
        const hasExp = state.expenses.some((e) => e.date === iso);
        const hasJ = Boolean(state.journal && state.journal[iso]);
        calCells.push(`<button type="button" class="cal-cell ${iso === todayISO() ? 'today' : ''}" data-tk-cal-day="${iso}"><span>${d}</span><div class="cal-dots">${hasTask ? '<i style="background:var(--primary)"></i>' : ''}${hasExp ? '<i style="background:var(--amber)"></i>' : ''}${hasJ ? '<i style="background:var(--emerald)"></i>' : ''}</div></button>`);
      }
      const q1 = state.tasks.filter((t) => !t.done && t.priority === 'high');
      const q2 = state.tasks.filter((t) => !t.done && t.priority === 'medium');
      const q3 = state.tasks.filter((t) => !t.done && t.priority === 'low');
      const q4 = state.tasks.filter((t) => t.done);

      wrap.innerHTML = `<div class="grid-2">
        <div class="card">
          <h3>📅 ${ar ? 'التقويم الشهري الكامل' : 'Month Calendar'} (${y}-${String(m + 1).padStart(2, '0')})</h3>
          <div class="cal-grid">${calCells.join('')}</div>
        </div>
        <div class="card">
          <h3>🎯 ${ar ? 'مصفوفة أيزنهاور للأولويات' : 'Eisenhower Matrix'}</h3>
          <div class="eisen-grid">
            <div class="eisen-box q1"><strong>${ar ? '🔥 عاجل ومهم' : 'Urgent & Important'}</strong>${q1.map((t) => `<div>• ${esc(t.title)}</div>`).join('') || '<small>—</small>'}</div>
            <div class="eisen-box q2"><strong>${ar ? '⭐ مهم (خطّط له)' : 'Important'}</strong>${q2.map((t) => `<div>• ${esc(t.title)}</div>`).join('') || '<small>—</small>'}</div>
            <div class="eisen-box q3"><strong>${ar ? '⚡ أولوية بسيطة' : 'Low Priority'}</strong>${q3.map((t) => `<div>• ${esc(t.title)}</div>`).join('') || '<small>—</small>'}</div>
            <div class="eisen-box q4"><strong>${ar ? '✅ مكتمل' : 'Done'}</strong><small>${q4.length} ${ar ? 'مهمة' : 'tasks'}</small></div>
          </div>
        </div>
      </div>
      <div class="card">
        <h3>📁 ${ar ? 'المشاريع والمهام الفرعية' : 'Projects & Sub-tasks'}</h3>
        <form id="tk-proj-form" class="inline-form" style="grid-template-columns:1fr auto">
          <input type="text" id="tk-proj-title" placeholder="${ar ? 'اسم مشروع جديد...' : 'New project title...'}" required />
          <button class="btn btn-primary btn-sm">+</button>
        </form>
        <div class="goals-list">${tk.projects.map((p) => {
          const subs = p.subs || [], done = subs.filter((s) => s.done).length, pct = subs.length ? Math.round((done / subs.length) * 100) : 0;
          return `<div class="goal-card">
            <div class="goal-head"><strong>📁 ${esc(p.title)} (${pct}%)</strong><button class="row-del" data-tk-del-proj="${p.id}">🗑</button></div>
            <div class="progress-bar" style="margin-bottom:8px"><div class="progress-fill fill-emerald" style="width:${pct}%"></div></div>
            <div class="list-stack" style="margin-bottom:6px">${subs.map((s, idx) => `<label class="mod-toggle"><input type="checkbox" data-tk-sub="${p.id}" data-sub-idx="${idx}" ${s.done ? 'checked' : ''} /><span style="${s.done ? 'text-decoration:line-through;opacity:.6' : ''}">${esc(s.text)}</span></label>`).join('')}</div>
            <form class="inline-form tk-sub-form" data-proj="${p.id}" style="grid-template-columns:1fr auto;margin-bottom:0">
              <input type="text" placeholder="${ar ? 'خطوة فرعية...' : 'Sub-task...'}" required />
              <button class="btn btn-soft btn-sm">+</button>
            </form>
          </div>`;
        }).join('') || `<div class="empty-state" style="padding:8px">—</div>`}</div>
      </div>`;

      document.getElementById('tk-proj-form').onsubmit = (e) => { e.preventDefault(); tk.projects.unshift({ id: uid(), title: document.getElementById('tk-proj-title').value.trim(), subs: [] }); save(); renderToolkitView(ctx); };
      wrap.querySelectorAll('.tk-sub-form').forEach((f) => {
        f.onsubmit = (e) => { e.preventDefault(); const p = tk.projects.find((x) => x.id === f.dataset.proj); const v = f.querySelector('input').value.trim(); if (p && v) { p.subs.push({ text: v, done: false }); save(); renderToolkitView(ctx); } };
      });
    }

    // ---- TAB 3: Money (Shopping List + Zakat & Sadaqah) ----
    else if (activeTab === 'money') {
      const zakatDue = +(Math.max(0, tk.zakatCash || 0) * 0.025).toFixed(2);
      const totalCharity = tk.charity.reduce((s, c) => s + Number(c.amount || 0), 0);
      wrap.innerHTML = `<div class="grid-2">
        <div class="card">
          <h3>🛒 ${ar ? 'قائمة المشتريات الذكية' : 'Smart Shopping List'}</h3>
          <form id="tk-shop-form" class="inline-form" style="grid-template-columns:1.4fr 90px auto">
            <input type="text" id="tk-sh-name" placeholder="${ar ? 'غرض للشراء' : 'Item'}" required />
            <input type="number" id="tk-sh-price" min="0" step="any" placeholder="${ar ? 'السعر' : 'Price'}" />
            <button class="btn btn-primary btn-sm">+</button>
          </form>
          <div class="list-stack">${tk.shopping.map((it) => `<div class="bill-row ${it.bought ? 'paid' : ''}">
            <span>${it.bought ? '✅' : '⬜'} <strong>${esc(it.name)}</strong> ${it.price ? `(${money(it.price)})` : ''}</span>
            <div style="display:flex;gap:5px">${it.bought ? '' : `<button class="btn btn-soft btn-sm" data-tk-buy-item="${it.id}">${ar ? 'تم + مصروف' : 'Bought + Log'}</button>`}<button class="row-del" data-tk-del-shop="${it.id}">🗑</button></div>
          </div>`).join('') || `<div class="empty-state" style="padding:8px">—</div>`}</div>
        </div>
        <div class="card">
          <h3>🤲 ${ar ? 'حاسبة الزكاة والصدقات' : 'Zakat & Sadaqah'}</h3>
          <label class="field" style="margin-bottom:8px"><span>${ar ? 'إجمالي مدخراتك / نقديتك الخاضعة للزكاة' : 'Savings / Cash subject to Zakat'}</span><input type="number" id="tk-zakat-cash" min="0" step="any" value="${tk.zakatCash || 0}" /></label>
          <div class="leak-summary"><span>${ar ? 'الزكاة (2.5%):' : 'Zakat (2.5%):'} <strong style="color:var(--emerald)">${money(zakatDue)}</strong></span><span>${ar ? 'الصدقات المسجلة:' : 'Sadaqah:'} <strong>${money(totalCharity)}</strong></span></div>
          <form id="tk-ch-form" class="inline-form" style="grid-template-columns:1fr 90px auto">
            <input type="text" id="tk-ch-note" placeholder="${ar ? 'وصف الصدقة' : 'Charity note'}" />
            <input type="number" id="tk-ch-amt" min="1" step="any" placeholder="${ar ? 'المبلغ' : 'Amount'}" required />
            <button class="btn btn-primary btn-sm">+</button>
          </form>
          <div class="list-stack">${tk.charity.slice(0, 6).map((c) => `<div class="bill-row"><span>${esc(c.date)} • ${esc(c.note || 'صدقة')}</span><strong>${money(c.amount)}</strong></div>`).join('')}</div>
        </div>
      </div>`;
      document.getElementById('tk-shop-form').onsubmit = (e) => { e.preventDefault(); tk.shopping.unshift({ id: uid(), name: document.getElementById('tk-sh-name').value.trim(), price: Number(document.getElementById('tk-sh-price').value) || 0, bought: false }); save(); renderToolkitView(ctx); };
      document.getElementById('tk-zakat-cash').onchange = (e) => { tk.zakatCash = Math.max(0, Number(e.target.value) || 0); save(); renderToolkitView(ctx); };
      document.getElementById('tk-ch-form').onsubmit = (e) => { e.preventDefault(); tk.charity.unshift({ id: uid(), date: todayISO(), note: document.getElementById('tk-ch-note').value.trim(), amount: Number(document.getElementById('tk-ch-amt').value) || 0 }); save(); renderToolkitView(ctx); };
    }

    // ---- TAB 4: Body & Mind (Box Breathing, Weight, Fasting Timer, Quit Habit) ----
    else if (activeTab === 'body') {
      const f = tk.fasting;
      const elapsedH = f.active && f.startAt ? ((Date.now() - f.startAt) / 3600000).toFixed(1) : '0.0';
      const wPts = tk.weights.slice(-10);
      wrap.innerHTML = `<div class="grid-2">
        <div class="card" style="text-align:center">
          <h3>🌬️ ${ar ? 'تمارين التنفس الموجه (4-4-4-4)' : 'Box Breathing (4-4-4-4)'}</h3>
          <div class="breath-circle" id="tk-breath-circle"><span id="tk-breath-label">${ar ? 'جاهز' : 'Ready'}</span></div>
          <div class="pomo-controls" style="margin-top:12px">
            <button type="button" class="btn btn-primary btn-sm" id="tk-breath-start">${ar ? 'ابدأ التنفس' : 'Start'}</button>
            <button type="button" class="btn btn-ghost btn-sm" id="tk-breath-stop">${ar ? 'إيقاف' : 'Stop'}</button>
          </div>
        </div>
        <div class="card">
          <h3>⏳ ${ar ? 'مؤقت الصيام المتقطع & الوزن' : 'Fasting Timer & Weight'}</h3>
          <div class="leak-summary"><span>${f.active ? (ar ? `صائم منذ ${elapsedH} / ${f.hours} ساعة` : `Fasting: ${elapsedH}/${f.hours}h`) : (ar ? 'متوقف' : 'Not active')}</span><button type="button" class="btn btn-primary btn-sm" id="tk-fast-toggle">${f.active ? (ar ? 'إنهاء' : 'End') : (ar ? 'ابدأ صيام 16:8' : 'Start 16:8')}</button></div>
          <form id="tk-weight-form" class="inline-form" style="grid-template-columns:1fr auto">
            <input type="number" id="tk-w-val" step="0.1" min="20" max="300" placeholder="${ar ? 'الوزن (كجم)' : 'Weight (kg)'}" required />
            <button class="btn btn-soft btn-sm">+</button>
          </form>
          <div class="muted-text">${wPts.length ? wPts.map((w) => `${w.date.slice(5)}: <strong>${w.kg}kg</strong>`).join(' • ') : '—'}</div>
        </div>
      </div>
      <div class="card">
        <h3>🚭 ${ar ? 'مساعد الإقلاع عن عادة سيئة' : 'Quit Habit Counter'}</h3>
        <form id="tk-quit-form" class="inline-form" style="grid-template-columns:1.4fr 110px auto">
          <input type="text" id="tk-q-name" placeholder="${ar ? 'عادة تريد تركها (سكر / تدخين / سوشيال)' : 'Habit to quit'}" required />
          <input type="number" id="tk-q-cost" min="0" step="any" placeholder="${ar ? 'توفير يومي' : 'Saved/day'}" />
          <button class="btn btn-primary btn-sm">+</button>
        </form>
        <div class="goals-list">${tk.quitHabits.map((q) => {
          const days = diffDays(q.startDate, todayISO()), saved = days * (Number(q.dailyCost) || 0);
          return `<div class="bill-row"><div><strong>🛡️ ${esc(q.name)}</strong><div class="subtitle">${days} ${ar ? 'يوم نظيف 🔥' : 'days clean 🔥'}${saved > 0 ? ` • ${ar ? 'وفّرت' : 'saved'} ${money(saved)}` : ''}</div></div><div><button class="chip-btn" data-tk-quit-reset="${q.id}">${ar ? 'تصفير' : 'Reset'}</button> <button class="row-del" data-tk-del-quit="${q.id}">🗑</button></div></div>`;
        }).join('') || `<div class="empty-state" style="padding:8px">—</div>`}</div>
      </div>`;

      document.getElementById('tk-fast-toggle').onclick = () => { tk.fasting = f.active ? { active: false, startAt: null, hours: 16 } : { active: true, startAt: Date.now(), hours: 16 }; save(); renderToolkitView(ctx); };
      document.getElementById('tk-weight-form').onsubmit = (e) => { e.preventDefault(); tk.weights.push({ date: todayISO(), kg: Number(document.getElementById('tk-w-val').value) }); save(); renderToolkitView(ctx); };
      document.getElementById('tk-quit-form').onsubmit = (e) => { e.preventDefault(); tk.quitHabits.push({ id: uid(), name: document.getElementById('tk-q-name').value.trim(), dailyCost: Number(document.getElementById('tk-q-cost').value) || 0, startDate: todayISO() }); save(); renderToolkitView(ctx); };
      const circle = document.getElementById('tk-breath-circle'), lbl = document.getElementById('tk-breath-label');
      const phases = ar ? ['شهيق (4ث)', 'حبس (4ث)', 'زفير (4ث)', 'حبس (4ث)'] : ['Inhale (4s)', 'Hold (4s)', 'Exhale (4s)', 'Hold (4s)'];
      document.getElementById('tk-breath-start').onclick = () => {
        clearInterval(breathTimer); breathPhase = 0;
        const step = () => { lbl.textContent = phases[breathPhase]; circle.className = `breath-circle p${breathPhase}`; breathPhase = (breathPhase + 1) % 4; };
        step(); breathTimer = setInterval(step, 4000);
      };
      document.getElementById('tk-breath-stop').onclick = () => { clearInterval(breathTimer); circle.className = 'breath-circle'; lbl.textContent = ar ? 'جاهز' : 'Ready'; };
    }

    // ---- TAB 5: Extras (Avatar Evolver, Year Wrapped, Markdown Export, Notifications) ----
    else if (activeTab === 'extras') {
      const m = metrics();
      const crown = m.level >= 10 ? '👑' : m.level >= 6 ? '🏆' : m.level >= 3 ? '🌟' : '🌱';
      const bases = ['🧑‍💻', '🧑‍🎓', '🏃', '🧘', '🦁', '🦉', '🚀', '🌿'];
      wrap.innerHTML = `<div class="grid-2">
        <div class="card" style="text-align:center">
          <h3>🎭 ${ar ? 'شخصيتك المتطورة (Avatar)' : 'Your Evolving Avatar'}</h3>
          <div class="avatar-stage"><span>${tk.avatar.base || '🧑‍💻'}</span><i class="av-crown">${crown}</i></div>
          <div class="subtitle" style="margin-bottom:10px">Level ${m.level} • ${m.xp} XP</div>
          <div class="chip-grid" style="justify-content:center">${bases.map((b) => `<button type="button" class="habit-chip ${tk.avatar.base === b ? 'done' : ''}" data-tk-avatar="${b}">${b}</button>`).join('')}</div>
        </div>
        <div class="card">
          <h3>🚀 ${ar ? 'أدوات سريعة وتقارير' : 'Power Tools & Exports'}</h3>
          <div class="list-stack">
            <button type="button" class="btn btn-primary btn-block" id="tk-open-wrapped">✨ ${ar ? 'عرض ملخص السنة (2027 Wrapped)' : 'Open Year Wrapped Slides'}</button>
            <button type="button" class="btn btn-soft btn-block" id="tk-export-md">📝 ${ar ? 'تصدير المفكرة بصيغة Markdown (.md)' : 'Export Journal as Markdown (.md)'}</button>
            <button type="button" class="btn btn-soft btn-block" id="tk-enable-notif">🔔 ${ar ? 'تفعيل إشعارات المتصفح الحقيقية' : 'Enable Browser Notifications'}</button>
          </div>
        </div>
      </div>`;
      document.getElementById('tk-open-wrapped').onclick = onOpenWrapped;
      document.getElementById('tk-export-md').onclick = () => { exportJournalMarkdown(state); onToast('📝 .md ✓'); };
      document.getElementById('tk-enable-notif').onclick = () => requestNotifications(onToast, ar);
    }

    // Bind delegated clicks inside wrap once
    wrap.onclick = (e) => {
      const dg = e.target.closest('[data-tk-del-grade]'); if (dg) { tk.grades = tk.grades.filter((x) => x.id !== dg.dataset.tkDelGrade); save(); renderToolkitView(ctx); }
      const fcr = e.target.closest('[data-tk-fc-rate]'); if (fcr) { const c = tk.flashcards.find((x) => x.id === fcr.dataset.tkFcRate); if (c) { c.due = addDays(todayISO(), Number(fcr.dataset.days) || 1); save(); renderToolkitView(ctx); } }
      const bp = e.target.closest('[data-tk-book-p10]'); if (bp) { const b = tk.books.find((x) => x.id === bp.dataset.tkBookP10); if (b) { b.current = Math.min(b.total, (b.current || 0) + 10); save(); renderToolkitView(ctx); } }
      const db = e.target.closest('[data-tk-del-book]'); if (db) { tk.books = tk.books.filter((x) => x.id !== db.dataset.tkDelBook); save(); renderToolkitView(ctx); }
      const cd = e.target.closest('[data-tk-cal-day]'); if (cd) onOpenArchive(cd.dataset.tkCalDay);
      const dp = e.target.closest('[data-tk-del-proj]'); if (dp) { tk.projects = tk.projects.filter((x) => x.id !== dp.dataset.tkDelProj); save(); renderToolkitView(ctx); }
      const bi = e.target.closest('[data-tk-buy-item]'); if (bi) { const it = tk.shopping.find((x) => x.id === bi.dataset.tkBuyItem); if (it) { it.bought = true; if (it.price > 0) onAddExpense(it.price, 'shopping', it.name); save(); renderToolkitView(ctx); onToast('✓'); } }
      const ds = e.target.closest('[data-tk-del-shop]'); if (ds) { tk.shopping = tk.shopping.filter((x) => x.id !== ds.dataset.tkDelShop); save(); renderToolkitView(ctx); }
      const qr = e.target.closest('[data-tk-quit-reset]'); if (qr) { const q = tk.quitHabits.find((x) => x.id === qr.dataset.tkQuitReset); if (q) { q.startDate = todayISO(); save(); renderToolkitView(ctx); } }
      const dq = e.target.closest('[data-tk-del-quit]'); if (dq) { tk.quitHabits = tk.quitHabits.filter((x) => x.id !== dq.dataset.tkDelQuit); save(); renderToolkitView(ctx); }
      const av = e.target.closest('[data-tk-avatar]'); if (av) { tk.avatar.base = av.dataset.tkAvatar; save(); renderToolkitView(ctx); }
    };
    wrap.onchange = (e) => {
      const pid = e.target.dataset.tkSub;
      if (pid) { const p = tk.projects.find((x) => x.id === pid); if (p && p.subs[e.target.dataset.subIdx]) { p.subs[e.target.dataset.subIdx].done = e.target.checked; save(); renderToolkitView(ctx); } }
    };
  }

  function setTab(tab) { activeTab = tab; }

  return {
    ensureToolkitState, requestNotifications, sendNotification,
    renderPrayerExtras, renderMonthComparison, exportJournalMarkdown,
    openWrappedSlides, buildSpotlightResults, renderToolkitView, setTab,
  };
})();
