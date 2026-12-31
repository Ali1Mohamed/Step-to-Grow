/* Pillars 6–10 Pro Pack + Profile Photo Avatar for Step to Grow (Qadam / قَدَم)
 * - Profile Photo / Avatar upload (center-crop 256×256 JPEG/WebP, IndexedDB via STG_APEX + fallback)
 * - Pillar 6: Focus Presets (52/17, 90/20, 15/3, Flowtime), Daily Hours Goal, Distraction Counter, Quality Rating, Forest Seed Picker
 * - Pillar 7: Spaced Repetition (1-3-7-21-30d), Assignments Tracker, Glossary, Cornell/Feynman Notes
 * - Pillar 8: Skill Radar SVG, Course Lesson Counter & Rating, Certificates Vault, Interview Qs Bank
 * - Pillar 9: Auto-Categorization Rules, 50/30/20 Bar, Burn Rate Alert, Latte Factor, Payday Splitter
 * - Pillar 10: Gold/Silver Portfolio, Compound Interest SVG, FIRE & Runway, Asset Allocation Donut SVG, Halal Stocks, Zakat 2.5% Nisab, Warranties Log
 */
window.STG_P610 = (() => {
  'use strict';

  const AVATAR_IDB_KEY = 'profile_avatar';
  const SR_INTERVALS = [1, 3, 7, 21, 30];
  const SEEDS = ['🌱', '🌲', '🌳', '🌴', '🌸', '🌵', '🎋', '🍁'];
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
  const diffDays = (target) => Math.round((new Date(target + 'T12:00:00') - new Date(todayISO() + 'T12:00:00')) / 86400000);
  const safeUrl = (u) => {
    const s = String(u || '').trim();
    return /^https?:\/\//i.test(s) ? esc(s) : '#';
  };
  const monthKey = () => todayISO().slice(0, 7);

  let avatarCache = '';
  let avatarLoadedFromIDB = false;
  let studyTab = 'sr'; // sr | assign | glossary | feynman
  let academyTab = 'radar'; // radar | certs | eps | interview
  let finTab = 'rules'; // rules | split | latte

  function ensureState(state) {
    state.profile = state.profile || {};
    if (typeof state.profile.avatarDataUrl !== 'string') state.profile.avatarDataUrl = '';
    if (typeof state.profile.hasIdbAvatar !== 'boolean') state.profile.hasIdbAvatar = false;

    state.p610 = state.p610 || {};
    const p = state.p610;
    // Pillar 6: Focus
    if (typeof p.focusGoalHours !== 'number') p.focusGoalHours = 3;
    if (!p.selectedSeed) p.selectedSeed = '🌳';
    if (!Array.isArray(p.distractions)) p.distractions = [];
    if (!Array.isArray(p.qualityLogs)) p.qualityLogs = [];
    // Pillar 7: Study
    if (!Array.isArray(p.srQueue)) p.srQueue = [];
    if (!Array.isArray(p.assignments)) p.assignments = [];
    if (!Array.isArray(p.glossary)) p.glossary = [];
    if (!Array.isArray(p.feynmanNotes)) p.feynmanNotes = [];
    // Pillar 8: Academy & Career
    if (!Array.isArray(p.certificates)) p.certificates = [];
    if (!p.courseProgress || typeof p.courseProgress !== 'object') p.courseProgress = {};
    if (!Array.isArray(p.interviews)) p.interviews = [];
    // Pillar 9: Budget & Rules
    if (!Array.isArray(p.autoCatRules)) {
      p.autoCatRules = [
        { id: 'r_uber', keyword: 'أوبر', category: 'transport' },
        { id: 'r_coffee', keyword: 'قهوة', category: 'food' },
      ];
    }
    if (!p.paydaySplit || typeof p.paydaySplit !== 'object') {
      p.paydaySplit = { paycheck: 0, emergency: 15, savings: 20, bills: 50, charity: 5, fun: 10 };
    }
    if (typeof p.latteDaily !== 'number') p.latteDaily = 35;
    // Pillar 10: Halal Wealth & Investing
    if (!Array.isArray(p.metals)) p.metals = [];
    if (!Array.isArray(p.stocks)) p.stocks = [];
    if (!Array.isArray(p.warranties)) p.warranties = [];
    if (!p.compound || typeof p.compound !== 'object') {
      p.compound = { initial: 10000, monthly: 1000, rate: 12, years: 10 };
    }
    if (!p.fire || typeof p.fire !== 'object') {
      p.fire = { liquidSavings: 0, monthlyBurn: 0 };
    }
    if (typeof p.gold24Price !== 'number') p.gold24Price = 4200;
    if (!p.zakatHawlDate) p.zakatHawlDate = '';
    return p;
  }

  // ==================== 👤 PROFILE PHOTO / AVATAR ====================
  function cropResizeImage(file, size = 256) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('read_failed'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('invalid_image'));
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(0, 0, size, size);
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          let out = '';
          try { out = canvas.toDataURL('image/webp', 0.82); } catch {}
          if (!out || !out.startsWith('data:image/webp')) {
            out = canvas.toDataURL('image/jpeg', 0.82);
          }
          resolve(out);
        };
        img.src = String(reader.result || '');
      };
      reader.readAsDataURL(file);
    });
  }

  function getInitials(name) {
    const clean = String(name || '').trim();
    if (!clean) return '👤';
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return clean.slice(0, 2).toUpperCase();
  }

  async function saveAvatarDataUrl(state, dataUrl) {
    ensureState(state);
    avatarCache = dataUrl || '';
    avatarLoadedFromIDB = true;
    const apex = window.STG_APEX;
    let storedIDB = false;
    if (apex && apex.saveWallpaperIDB) {
      if (dataUrl) storedIDB = await apex.saveWallpaperIDB(AVATAR_IDB_KEY, dataUrl);
      else await apex.clearWallpaperIDB(AVATAR_IDB_KEY);
    }
    state.profile.hasIdbAvatar = Boolean(dataUrl && storedIDB);
    // Keep small fallback (<= 45KB) in state so avatar works even on file:// reload or across devices!
    state.profile.avatarDataUrl = (dataUrl && dataUrl.length <= 45000) ? dataUrl : (storedIDB ? '' : dataUrl);
    return true;
  }

  function renderAvatar(state, userDisplayName) {
    ensureState(state);
    const rawSrc = avatarCache || state.profile.avatarDataUrl || '';
    const activeSrc = (window.STG_SEC && window.STG_SEC.isSafeAvatarSrc)
      ? (window.STG_SEC.isSafeAvatarSrc(rawSrc) ? rawSrc : '')
      : (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(rawSrc) ? rawSrc : '');
    const initials = getInitials(userDisplayName || state.settings?.userName || '');

    const applyToEl = (el, cls) => {
      if (!el) return;
      if (activeSrc) {
        el.textContent = '';
        const img = document.createElement('img');
        img.src = activeSrc;
        img.alt = 'Avatar';
        img.className = 'stg-avatar-img';
        el.appendChild(img);
        el.classList.add('has-photo');
      } else {
        el.textContent = initials;
        el.classList.remove('has-photo');
      }
      if (cls && !el.classList.contains(cls)) el.classList.add(cls);
    };

    applyToEl(document.getElementById('sidebar-avatar'), 'stg-avatar-sm');
    applyToEl(document.getElementById('set-avatar-preview'), 'stg-avatar-lg');
    const rmBtn = document.getElementById('btn-remove-avatar');
    if (rmBtn) rmBtn.style.display = activeSrc ? 'inline-flex' : 'none';

    if (!avatarLoadedFromIDB && state.profile.hasIdbAvatar && window.STG_APEX && window.STG_APEX.loadWallpaperIDB) {
      avatarLoadedFromIDB = true;
      window.STG_APEX.loadWallpaperIDB(AVATAR_IDB_KEY).then((val) => {
        if (val) {
          avatarCache = val;
          renderAvatar(state, userDisplayName);
        }
      }).catch(() => {});
    }
  }

  function getSelectedSeed(state) {
    const p = ensureState(state);
    return p.selectedSeed || '🌳';
  }

  // ==================== ⏱️ PILLAR 6 & 📚 PILLAR 7 (in view-pomodoro) ====================
  function renderFocusPanel(ctx) {
    const el = document.getElementById('p610-focus-panel');
    if (!el) return;
    const { state, ar } = ctx;
    const p = ensureState(state);
    const td = todayISO();
    const todayMins = (state.pomoStats?.byDate?.[td]?.minutes) || 0;
    const goalMins = Math.max(30, Math.round((Number(p.focusGoalHours) || 3) * 60));
    const goalPct = Math.min(100, Math.round((todayMins / goalMins) * 100));

    const tdDist = p.distractions.filter((d) => d.date === td);
    const tdQual = p.qualityLogs.filter((q) => q.date === td);
    const avgQual = tdQual.length ? (tdQual.reduce((s, x) => s + x.score, 0) / tdQual.length).toFixed(1) : '—';

    const presets = [
      { id: '25-5-15', label: '25/5 Classic', f: 25, s: 5, l: 15 },
      { id: '52-17-25', label: '52/17 DeskTime', f: 52, s: 17, l: 25 },
      { id: '90-20-30', label: '90/20 Ultradian', f: 90, s: 20, l: 30 },
      { id: '15-3-10', label: '15/3 Sprint', f: 15, s: 3, l: 10 },
      { id: '45-10-20', label: 'Flowtime (45/10)', f: 45, s: 10, l: 20 },
    ];

    const dueSR = p.srQueue.filter((item) => item.stage < SR_INTERVALS.length && item.nextDue <= td);
    const glossQ = (document.getElementById('p610-gloss-search')?.value || '').trim().toLowerCase();
    const glossItems = p.glossary.filter((g) => !glossQ || g.term.toLowerCase().includes(glossQ) || g.def.toLowerCase().includes(glossQ));

    let studyBody = '';
    if (studyTab === 'sr') {
      studyBody = `
        <form id="p610-sr-form" class="expense-form" style="margin-bottom:10px">
          <div class="form-row-2">
            <input type="text" id="p610-sr-topic" placeholder="${ar ? 'اسم الدرس أو المفهوم للمراجعة المتباعدة...' : 'Topic for spaced repetition...'}" required />
            <input type="text" id="p610-sr-sub" placeholder="${ar ? 'المادة (اختياري)' : 'Subject (optional)'}" />
          </div>
          <button type="submit" class="btn btn-primary btn-sm">+ ${ar ? 'إضافة لجدول 1-3-7-21-30 يوم' : 'Add to 1-3-7-21-30d queue'}</button>
        </form>
        <div class="cat-bar-head" style="margin-bottom:6px">
          <small class="subtitle">${ar ? `مستحق للمراجعة اليوم: ${dueSR.length}` : `Due today: ${dueSR.length}`}</small>
          <small class="subtitle">${ar ? `الإجمالي: ${p.srQueue.length}` : `Total: ${p.srQueue.length}`}</small>
        </div>
        <div class="list-stack">${p.srQueue.map((item) => {
          const mastered = item.stage >= SR_INTERVALS.length;
          const isDue = !mastered && item.nextDue <= td;
          const stageDays = mastered ? '✅' : `${SR_INTERVALS[item.stage]}d`;
          return `<div class="bill-row ${mastered ? 'paid' : ''}">
            <div>
              <strong>${isDue ? '🔔' : mastered ? '🏆' : '📅'} ${esc(item.topic)}</strong>
              <div class="subtitle" style="font-size:0.76rem">${item.subject ? `${esc(item.subject)} • ` : ''}${mastered ? (ar ? 'متقن بالكامل!' : 'Mastered!') : `${ar ? 'المرحلة' : 'Stage'} ${stageDays} • ${ar ? 'القادم:' : 'Next:'} ${esc(item.nextDue)}`}</div>
            </div>
            <div style="display:flex;gap:6px;align-items:center">
              ${!mastered ? `<button type="button" class="btn btn-soft btn-sm" data-p610-sr-review="${esc(item.id)}">✓ ${ar ? 'راجعته' : 'Reviewed'}</button>` : `<span class="tag-emerald">${ar ? 'متقن' : 'Done'}</span>`}
              <button type="button" class="row-del" data-p610-sr-del="${esc(item.id)}">🗑</button>
            </div>
          </div>`;
        }).join('') || `<div class="empty-state" style="padding:8px">${ar ? 'أضف أول درس لتثبيته في الذاكرة طويلة المدى 🧠' : 'Add a topic to lock it into long-term memory 🧠'}</div>`}</div>`;
    } else if (studyTab === 'assign') {
      const nextMap = { pending: 'submitted', submitted: 'graded', graded: 'pending' };
      const lblMap = { pending: ar ? '⏳ قيد التنفيذ' : '⏳ Pending', submitted: ar ? '📤 تم التسليم' : '📤 Submitted', graded: ar ? '🏆 تم التقييم' : '🏆 Graded' };
      studyBody = `
        <form id="p610-asgn-form" class="expense-form" style="margin-bottom:10px">
          <div class="form-row-3">
            <input type="text" id="p610-asgn-title" placeholder="${ar ? 'اسم الواجب / المشروع...' : 'Assignment / project...'}" required />
            <input type="text" id="p610-asgn-course" placeholder="${ar ? 'المادة' : 'Course'}" />
            <input type="date" id="p610-asgn-due" value="${td}" />
          </div>
          <button type="submit" class="btn btn-primary btn-sm">+ ${ar ? 'إضافة تسليم' : 'Add Assignment'}</button>
        </form>
        <div class="list-stack">${[...p.assignments].sort((a, b) => (a.due || '').localeCompare(b.due || '')).map((a) => {
          const left = a.due ? diffDays(a.due) : null;
          return `<div class="bill-row ${a.status === 'graded' ? 'paid' : ''}">
            <div>
              <strong>${esc(a.title)}</strong>
              <div class="subtitle" style="font-size:0.76rem">${a.course ? `${esc(a.course)} • ` : ''}${esc(a.due || '—')}${left !== null && a.status === 'pending' ? ` (${left < 0 ? (ar ? 'متأخر!' : 'Late!') : `${left}d`})` : ''}</div>
            </div>
            <div style="display:flex;gap:6px;align-items:center">
              <button type="button" class="btn btn-soft btn-sm" data-p610-asgn-cyc="${esc(a.id)}" data-next="${nextMap[a.status] || 'pending'}">${lblMap[a.status] || lblMap.pending}</button>
              <button type="button" class="row-del" data-p610-asgn-del="${esc(a.id)}">🗑</button>
            </div>
          </div>`;
        }).join('') || `<div class="empty-state" style="padding:8px">—</div>`}</div>`;
    } else if (studyTab === 'glossary') {
      studyBody = `
        <form id="p610-gloss-form" class="expense-form" style="margin-bottom:10px">
          <div class="form-row-2">
            <input type="text" id="p610-gloss-term" placeholder="${ar ? 'المصطلح الصعب...' : 'Term...'}" required />
            <input type="text" id="p610-gloss-def" placeholder="${ar ? 'التعريف المبسط...' : 'Simple definition...'}" required />
          </div>
          <button type="submit" class="btn btn-primary btn-sm">+ ${ar ? 'حفظ في القاموس' : 'Save Term'}</button>
        </form>
        <input type="search" id="p610-gloss-search" value="${esc(glossQ)}" placeholder="${ar ? 'ابحث في المصطلحات...' : 'Search glossary...'}" style="margin-bottom:8px" />
        <div class="list-stack">${glossItems.map((g) => `<div class="bill-row">
          <div><strong>${esc(g.term)}</strong><div class="subtitle" style="font-size:0.8rem">${esc(g.def)}</div></div>
          <button type="button" class="row-del" data-p610-gloss-del="${esc(g.id)}">🗑</button>
        </div>`).join('') || `<div class="empty-state" style="padding:8px">—</div>`}</div>`;
    } else {
      studyBody = `
        <form id="p610-feyn-form" class="expense-form" style="margin-bottom:10px">
          <input type="text" id="p610-feyn-topic" placeholder="${ar ? 'الموضوع / الدرس (طريقة فاينمان / كورنيل)' : 'Topic (Feynman / Cornell)'}" required />
          <textarea id="p610-feyn-explain" rows="2" placeholder="${ar ? 'اشرحه ببساطة كأنك تشرحه لشخص لا يعرفه...' : 'Explain it simply as if teaching a beginner...'}" required></textarea>
          <input type="text" id="p610-feyn-sum" placeholder="${ar ? 'الخلاصة في سطر واحد (Summary)...' : 'One-line summary...'}" />
          <button type="submit" class="btn btn-primary btn-sm">+ ${ar ? 'حفظ الملخص' : 'Save Note'}</button>
        </form>
        <div class="list-stack">${p.feynmanNotes.map((n) => `<div class="okr-card">
          <div class="cat-bar-head"><strong>📝 ${esc(n.topic)}</strong><button type="button" class="row-del" data-p610-feyn-del="${esc(n.id)}">🗑</button></div>
          <p style="margin:6px 0 4px;font-size:0.86rem;line-height:1.55">${esc(n.explain)}</p>
          ${n.summary ? `<small class="tag-emerald">💡 ${esc(n.summary)}</small>` : ''}
        </div>`).join('') || `<div class="empty-state" style="padding:8px">—</div>`}</div>`;
    }

    el.innerHTML = `
      <div class="grid-2" style="margin-top:14px">
        <div class="card">
          <div class="card-header">
            <h3>🎛️ ${ar ? 'وضع التركيز الاحترافي + مراقبة التشتت' : 'Focus Pro & Distraction Log'}</h3>
            <span class="tag-emerald">${goalPct}%</span>
          </div>
          <div style="margin-bottom:10px">
            <small class="subtitle" style="display:block;margin-bottom:6px">${ar ? 'أنماط تركيز جاهزة (Presets):' : 'Focus Presets:'}</small>
            <div class="filter-pills">${presets.map((pr) => {
              const active = Number(state.settings?.pomo?.focus) === pr.f && Number(state.settings?.pomo?.short) === pr.s;
              return `<button type="button" class="pill ${active ? 'active' : ''}" data-p610-preset="${pr.f}|${pr.s}|${pr.l}">${pr.label}</button>`;
            }).join('')}</div>
          </div>
          <div class="cat-bar-row" style="margin-bottom:12px">
            <div class="cat-bar-head">
              <span>🎯 ${ar ? 'هدف التركيز اليومي' : 'Daily Focus Goal'}: <strong>${(todayMins / 60).toFixed(1)} / ${p.focusGoalHours}h</strong></span>
              <input type="number" id="p610-focus-goal" min="0.5" max="14" step="0.5" value="${p.focusGoalHours}" style="width:68px;padding:3px 6px" />
            </div>
            <div class="progress-bar"><div class="progress-fill ${goalPct >= 100 ? 'fill-emerald' : 'fill-indigo'}" style="width:${goalPct}%"></div></div>
          </div>
          <div style="margin-bottom:12px">
            <small class="subtitle" style="display:block;margin-bottom:6px">${ar ? 'اختر بذرة / شجرة جلستك القادمة:' : 'Next Focus Tree Seed:'}</small>
            <div class="filter-pills">${SEEDS.map((sd) => `<button type="button" class="pill ${p.selectedSeed === sd ? 'active' : ''}" data-p610-seed="${sd}" style="font-size:1.05rem;padding:4px 9px">${sd}</button>`).join('')}</div>
          </div>
          <div class="p610-mini-stats">
            <div><small>${ar ? 'تشتت اليوم' : 'Distractions'}</small><strong style="color:var(--rose)">${tdDist.length}</strong></div>
            <div><small>${ar ? 'جودة التركيز' : 'Avg Quality'}</small><strong style="color:var(--amber)">${avgQual} ⭐</strong></div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin:10px 0">
            <select id="p610-dist-reason" style="flex:1;min-width:120px">
              <option value="phone">${ar ? '📱 هاتف / إشعار' : '📱 Phone'}</option>
              <option value="thought">${ar ? '💭 فكرة عابرة' : '💭 Wandering thought'}</option>
              <option value="person">${ar ? '🗣️ مقاطعة شخص' : '🗣️ Interruption'}</option>
              <option value="web">${ar ? '🌐 تصفح / سوشيال' : '🌐 Browsing'}</option>
            </select>
            <button type="button" class="btn btn-soft btn-sm" id="p610-dist-add">+1 ${ar ? 'تسجيل تشتت' : 'Log Distraction'}</button>
          </div>
          <div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap">
            <small class="subtitle">${ar ? 'قيّم جودة تركيزك:' : 'Rate focus:'}</small>
            ${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="chip-btn" data-p610-qual="${n}">${n}⭐</button>`).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3>📚 ${ar ? 'أدوات المذاكرة المتقدمة' : 'Advanced Study Toolkit'}</h3>
            <span class="tag-emerald">${dueSR.length ? `${dueSR.length} 🔔` : '✓'}</span>
          </div>
          <div class="filter-pills" style="margin-bottom:10px">
            <button type="button" class="pill ${studyTab === 'sr' ? 'active' : ''}" data-p610-stab="sr">🧠 ${ar ? 'المراجعة المتباعدة' : 'Spaced Rep'}</button>
            <button type="button" class="pill ${studyTab === 'assign' ? 'active' : ''}" data-p610-stab="assign">📋 ${ar ? 'التسليمات' : 'Assignments'}</button>
            <button type="button" class="pill ${studyTab === 'glossary' ? 'active' : ''}" data-p610-stab="glossary">📖 ${ar ? 'قاموس المصطلحات' : 'Glossary'}</button>
            <button type="button" class="pill ${studyTab === 'feynman' ? 'active' : ''}" data-p610-stab="feynman">✍️ ${ar ? 'فاينمان' : 'Feynman'}</button>
          </div>
          ${studyBody}
        </div>
      </div>`;
  }

  // ==================== 🎓 PILLAR 8 (in view-academy) ====================
  function buildSkillRadarSVG(state, ar) {
    const cat = window.STG_CATALOG_DEFAULT;
    const fields = (cat && Array.isArray(cat.fields) ? cat.fields : []).slice(0, 6);
    if (fields.length < 3) return '';
    const doneSteps = (state.academy && state.academy.completedSteps) || {};
    const stats = fields.map((f) => {
      const total = (f.levels || []).reduce((s, lv) => s + ((lv.steps || []).length), 0) || 1;
      const done = (f.levels || []).reduce((s, lv) => s + (lv.steps || []).filter((st) => doneSteps[st.id]).length, 0);
      const pct = Math.min(100, Math.round((done / total) * 100));
      return { label: (ar ? f.titleAr : f.titleEn).slice(0, 14), emoji: f.emoji || '📘', pct };
    });
    const W = 380, H = 250, cx = W / 2, cy = H / 2 + 4, R = 82;
    const n = stats.length;
    const pt = (i, frac) => {
      const ang = (i / n) * Math.PI * 2 - Math.PI / 2;
      return { x: cx + Math.cos(ang) * R * frac, y: cy + Math.sin(ang) * R * frac };
    };
    const rings = [0.25, 0.5, 0.75, 1].map((r) => {
      const d = stats.map((_, i) => pt(i, r)).map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
      return `<polygon points="${d}" fill="none" stroke="var(--border)" stroke-width="1"/>`;
    }).join('');
    const axes = stats.map((_, i) => {
      const p = pt(i, 1);
      return `<line x1="${cx}" y1="${cy}" x2="${p.x.toFixed(1)}" y2="${p.y.toFixed(1)}" stroke="var(--border)" stroke-width="1"/>`;
    }).join('');
    const dataPoly = stats.map((s, i) => pt(i, Math.max(0.08, s.pct / 100))).map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const labels = stats.map((s, i) => {
      const p = pt(i, 1.24);
      return `<text x="${p.x.toFixed(1)}" y="${p.y.toFixed(1)}" text-anchor="middle" fill="var(--text)" font-size="10.5" font-weight="700">${esc(s.emoji)} ${esc(s.label)} (${s.pct}%)</text>`;
    }).join('');

    return `<svg class="p610-radar-svg" viewBox="0 0 ${W} ${H}">
      ${rings}${axes}
      <polygon points="${dataPoly}" fill="var(--primary)" fill-opacity="0.28" stroke="var(--primary)" stroke-width="2.5"/>
      ${stats.map((s, i) => {
        const p = pt(i, Math.max(0.08, s.pct / 100));
        return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="var(--emerald)" stroke="#fff" stroke-width="1.5"/>`;
      }).join('')}
      ${labels}
    </svg>`;
  }

  function renderAcademyPanel(ctx) {
    const el = document.getElementById('p610-academy-panel');
    if (!el) return;
    const { state, ar } = ctx;
    const p = ensureState(state);
    const savedList = (state.academy && Array.isArray(state.academy.savedCourses)) ? state.academy.savedCourses : [];
    const allCourses = (window.STG_CATALOG_DEFAULT && window.STG_CATALOG_DEFAULT.courses) || [];
    const trackedCourses = savedList.map((item) => {
      const id = typeof item === 'string' ? item : item.id;
      const found = allCourses.find((c) => c.id === id);
      return found || (typeof item === 'object' ? item : { id, title: id });
    }).slice(0, 12);

    let body = '';
    if (academyTab === 'radar') {
      body = `<div class="grid-2" style="align-items:center">
        <div>${buildSkillRadarSVG(state, ar)}</div>
        <div>
          <h4>🎯 ${ar ? 'رادار تطور مهاراتك عبر المجالات' : 'Skill Radar Across Fields'}</h4>
          <p class="subtitle" style="line-height:1.6">${ar ? 'كل خطوة تخلّصها في خرائط الطريق (Roadmaps) بالأعلى بترسم لك شكل قوتك الحقيقي تلقائياً هنا. حاول توازن مهاراتك أو تخصّص في مجال واحد لتوصل 100%!' : 'Every roadmap step you complete automatically plots your real strength polygon here.'}</p>
          <div class="p610-mini-stats" style="margin-top:10px">
            <div><small>${ar ? 'شهاداتك' : 'Certificates'}</small><strong style="color:var(--emerald)">${p.certificates.length}</strong></div>
            <div><small>${ar ? 'أسئلة المقابلات' : 'Interview Qs'}</small><strong style="color:var(--primary)">${p.interviews.length}</strong></div>
          </div>
        </div>
      </div>`;
    } else if (academyTab === 'certs') {
      body = `
        <form id="p610-cert-form" class="expense-form" style="margin-bottom:10px">
          <div class="form-row-3">
            <input type="text" id="p610-cert-title" placeholder="${ar ? 'اسم الشهادة...' : 'Certificate title...'}" required />
            <input type="text" id="p610-cert-issuer" placeholder="${ar ? 'الجهة (Coursera, Udemy...)' : 'Issuer...'}" required />
            <input type="date" id="p610-cert-date" value="${todayISO()}" />
          </div>
          <input type="url" id="p610-cert-url" placeholder="${ar ? 'رابط التحقق (اختياري https://...)' : 'Verification URL (optional)'}" />
          <button type="submit" class="btn btn-primary btn-sm">+ ${ar ? 'حفظ الشهادة في الخزنة' : 'Save Certificate'}</button>
        </form>
        <div class="list-stack">${p.certificates.map((c) => `<div class="bill-row">
          <div>
            <strong>🏅 ${esc(c.title)}</strong>
            <div class="subtitle" style="font-size:0.78rem">${esc(c.issuer)} • ${esc(c.date || '')}</div>
          </div>
          <div style="display:flex;gap:6px;align-items:center">
            ${c.url ? `<a class="btn btn-soft btn-sm" href="${safeUrl(c.url)}" target="_blank" rel="noopener">↗</a>` : ''}
            <button type="button" class="row-del" data-p610-cert-del="${esc(c.id)}">🗑</button>
          </div>
        </div>`).join('') || `<div class="empty-state" style="padding:8px">${ar ? 'خزنتك فاضية حالياً — أضف أول شهادة 🎓' : 'Vault is empty — add your first certificate 🎓'}</div>`}</div>`;
    } else if (academyTab === 'eps') {
      body = trackedCourses.length ? `<div class="list-stack">${trackedCourses.map((c) => {
        const cp = p.courseProgress[c.id] || { done: 0, total: 10, rating: 0 };
        const pct = Math.min(100, Math.round(((cp.done || 0) / Math.max(1, cp.total || 10)) * 100));
        return `<div class="okr-card">
          <div class="cat-bar-head">
            <strong>🎬 ${esc(c.title)}</strong>
            <span class="tag-emerald">${pct}%</span>
          </div>
          <div class="progress-bar" style="margin:6px 0"><div class="progress-fill fill-indigo" style="width:${pct}%"></div></div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <small class="subtitle">${ar ? 'درس' : 'Ep'}:</small>
            <input type="number" min="0" max="999" value="${cp.done || 0}" data-p610-ep-done="${esc(c.id)}" style="width:62px;padding:3px 6px" />
            <span>/</span>
            <input type="number" min="1" max="999" value="${cp.total || 10}" data-p610-ep-tot="${esc(c.id)}" style="width:62px;padding:3px 6px" />
            <span style="margin-inline-start:auto;display:flex;gap:3px">${[1, 2, 3, 4, 5].map((st) => `<button type="button" class="chip-btn ${(cp.rating || 0) >= st ? 'active' : ''}" data-p610-cstar="${esc(c.id)}|${st}">★</button>`).join('')}</span>
          </div>
        </div>`;
      }).join('')}</div>` : `<div class="empty-state" style="padding:10px">${ar ? 'احفظ أي كورس من الأعلى بالضغط على ☆ عشان تتابع دروسه وتقييمك هنا!' : 'Save a course above (☆) to track lessons and ratings here!'}</div>`;
    } else {
      const mLbl = { weak: ar ? '🔴 ضعيف' : '🔴 Weak', ok: ar ? '🟡 مقبول' : '🟡 OK', mastered: ar ? '🟢 متقن' : '🟢 Mastered' };
      const mNext = { weak: 'ok', ok: 'mastered', mastered: 'weak' };
      body = `
        <form id="p610-int-form" class="expense-form" style="margin-bottom:10px">
          <div class="form-row-2">
            <input type="text" id="p610-int-q" placeholder="${ar ? 'سؤال المقابلة / الإنترفيو...' : 'Interview question...'}" required />
            <input type="text" id="p610-int-cat" placeholder="${ar ? 'التصنيف (JS, HR, SQL...)' : 'Category'}" />
          </div>
          <button type="submit" class="btn btn-primary btn-sm">+ ${ar ? 'إضافة لبنك الأسئلة' : 'Add Question'}</button>
        </form>
        <div class="list-stack">${p.interviews.map((q) => `<div class="bill-row">
          <div><strong>❓ ${esc(q.q)}</strong><div class="subtitle" style="font-size:0.75rem">${esc(q.cat || 'General')}</div></div>
          <div style="display:flex;gap:6px;align-items:center">
            <button type="button" class="btn btn-soft btn-sm" data-p610-int-cyc="${esc(q.id)}" data-next="${mNext[q.level] || 'ok'}">${mLbl[q.level] || mLbl.weak}</button>
            <button type="button" class="row-del" data-p610-int-del="${esc(q.id)}">🗑</button>
          </div>
        </div>`).join('') || `<div class="empty-state" style="padding:8px">—</div>`}</div>`;
    }

    el.innerHTML = `<div class="card" style="margin-top:14px">
      <div class="card-header">
        <h3>🧰 ${ar ? 'المهنة والشهادات ورادار المهارات' : 'Career, Certificates & Skill Radar'}</h3>
      </div>
      <div class="filter-pills" style="margin-bottom:12px">
        <button type="button" class="pill ${academyTab === 'radar' ? 'active' : ''}" data-p610-atab="radar">🕸️ ${ar ? 'رادار المهارات' : 'Skill Radar'}</button>
        <button type="button" class="pill ${academyTab === 'certs' ? 'active' : ''}" data-p610-atab="certs">🏅 ${ar ? 'خزنة الشهادات' : 'Certificates Vault'} (${p.certificates.length})</button>
        <button type="button" class="pill ${academyTab === 'eps' ? 'active' : ''}" data-p610-atab="eps">🎬 ${ar ? 'متابع الدروس والتقييم' : 'Lessons & Ratings'}</button>
        <button type="button" class="pill ${academyTab === 'interview' ? 'active' : ''}" data-p610-atab="interview">💬 ${ar ? 'بنك أسئلة المقابلات' : 'Interview Qs'}</button>
      </div>
      ${body}
    </div>`;
  }

  // ==================== 💸 PILLAR 9 (in view-expenses) ====================
  function applyAutoCategoryRule(state, noteText, selectEl) {
    if (!selectEl || !noteText) return false;
    const p = ensureState(state);
    const low = String(noteText).trim().toLowerCase();
    if (!low) return false;
    const match = p.autoCatRules.find((r) => r.keyword && low.includes(r.keyword.toLowerCase()));
    if (match && [...selectEl.options].some((o) => o.value === match.category)) {
      selectEl.value = match.category;
      return true;
    }
    return false;
  }

  function renderExpensesPanel(ctx) {
    const el = document.getElementById('p610-expenses-panel');
    if (!el) return;
    const { state, money, allCats, ar } = ctx;
    const p = ensureState(state);
    const mk = monthKey();
    const mExps = (state.expenses || []).filter((e) => (e.date || '').startsWith(mk));
    const spent = mExps.reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const income = Number(state.monthlyPlan?.income) || 0;
    const savingsTarget = state.monthlyPlan?.savingsMode === 'percent'
      ? (income * (Number(state.monthlyPlan?.savingsValue) || 0)) / 100
      : (Number(state.monthlyPlan?.savingsValue) || 0);
    const spendBudget = Math.max(0, income - savingsTarget);

    // Burn Rate Alert
    const now = new Date();
    const dayOfMonth = Math.max(1, now.getDate());
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const dailyBurn = spent / dayOfMonth;
    let burnText = ar ? 'أدخل دخلك الشهري لحساب موعد نفاد الميزانية' : 'Set monthly income to forecast burn rate';
    let burnCls = 'tag-emerald';
    if (spendBudget > 0 && dailyBurn > 0) {
      const daysUntilZero = Math.floor(spendBudget / dailyBurn);
      if (daysUntilZero < daysInMonth) {
        burnText = ar ? `🔥 تحذير وتيرة الصرف: على هذا المعدل الميزانية هتخلص يوم ${Math.max(1, daysUntilZero)} من الشهر!` : `🔥 Burn alert: budget runs out on day ${Math.max(1, daysUntilZero)}!`;
        burnCls = 'priority-badge prio-high';
      } else {
        burnText = ar ? `✅ وتيرة صرف ممتازة — متوقع توفر ${money(Math.max(0, spendBudget - dailyBurn * daysInMonth))} فوق خطتك` : `✅ Safe burn rate — projected surplus ${money(Math.max(0, spendBudget - dailyBurn * daysInMonth))}`;
      }
    }

    // 50/30/20 Actual vs Ideal
    const needCats = new Set(['food', 'bills', 'transport', 'health', 'groceries', 'rent', 'edu']);
    const needs = mExps.filter((e) => needCats.has(e.category)).reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const wants = Math.max(0, spent - needs);
    const saved = income > 0 ? Math.max(0, income - spent) : 0;
    const base = Math.max(1, income || spent);
    const nPct = Math.round((needs / base) * 100), wPct = Math.round((wants / base) * 100), sPct = Math.round((saved / base) * 100);

    // Tab Body
    let tabBody = '';
    if (finTab === 'rules') {
      tabBody = `
        <form id="p610-rule-form" class="expense-form" style="margin-bottom:10px">
          <div class="form-row-3">
            <input type="text" id="p610-rule-kw" placeholder="${ar ? 'كلمة مفتاحية (أوبر، ستاربكس...)' : 'Keyword (Uber, coffee...)'}" required />
            <select id="p610-rule-cat">${(allCats || []).map((c) => `<option value="${esc(c.id)}">${esc(c.emoji)} ${esc(ar ? (c.ar || c.label || c.id) : (c.en || c.label || c.id))}</option>`).join('')}</select>
            <button type="submit" class="btn btn-primary btn-sm">+ ${ar ? 'قاعدة تلقائية' : 'Add Rule'}</button>
          </div>
        </form>
        <div class="chip-grid">${p.autoCatRules.map((r) => `<span class="habit-chip" style="cursor:default">
          "${esc(r.keyword)}" → ${esc(r.category)}
          <button type="button" class="row-del" style="margin-inline-start:6px" data-p610-rule-del="${esc(r.id)}">×</button>
        </span>`).join('')}</div>`;
    } else if (finTab === 'split') {
      const sp = p.paydaySplit;
      const amt = Number(sp.paycheck) || income || 0;
      const rows = [
        { k: 'bills', lbl: ar ? '🏠 أساسيات وفواتير' : '🏠 Essentials', col: 'var(--primary)' },
        { k: 'savings', lbl: ar ? '💰 ادخار واستثمار' : '💰 Savings', col: 'var(--emerald)' },
        { k: 'emergency', lbl: ar ? '🛡️ صندوق الطوارئ' : '🛡️ Emergency', col: 'var(--teal)' },
        { k: 'fun', lbl: ar ? '🎉 ترفيه ومكافآت' : '🎉 Lifestyle', col: 'var(--amber)' },
        { k: 'charity', lbl: ar ? '🤲 صدقة / زكاة' : '🤲 Charity', col: 'var(--rose)' },
      ];
      tabBody = `
        <div class="form-row-2" style="margin-bottom:10px;align-items:end">
          <label class="field"><span>${ar ? 'مبلغ الراتب / الدفعة:' : 'Paycheck amount:'}</span><input type="number" id="p610-pay-amt" value="${amt || ''}" placeholder="10000" /></label>
          <small class="subtitle">${ar ? 'تقسيم تلقائي فوري يوم القبض:' : 'Instant payday split:'}</small>
        </div>
        <div class="p610-mini-stats">${rows.map((r) => `<div><small>${r.lbl} (${sp[r.k]}%)</small><strong style="color:${r.col}">${money((amt * (Number(sp[r.k]) || 0)) / 100)}</strong></div>`).join('')}</div>`;
    } else {
      const daily = Math.max(0, Number(p.latteDaily) || 0);
      tabBody = `
        <div class="form-row-2" style="align-items:end;margin-bottom:10px">
          <label class="field"><span>${ar ? 'مصروف يومي صغير (قهوة / سناكس / توصيل):' : 'Daily small spend:'}</span><input type="number" id="p610-latte-in" value="${daily}" min="0" /></label>
          <div class="subtitle">${ar ? 'شوف الرقم الصادم لو فضلت تصرفه كل يوم:' : 'See how fast small leaks compound:'}</div>
        </div>
        <div class="p610-mini-stats">
          <div><small>${ar ? 'في الشهر' : 'Monthly'}</small><strong>${money(daily * 30)}</strong></div>
          <div><small>${ar ? 'في السنة' : 'Yearly'}</small><strong style="color:var(--rose)">${money(daily * 365)}</strong></div>
          <div><small>${ar ? 'في 5 سنوات' : '5 Years'}</small><strong style="color:var(--amber)">${money(daily * 365 * 5)}</strong></div>
        </div>`;
    }

    el.innerHTML = `<div class="card" style="margin-top:14px">
      <div class="card-header" style="flex-wrap:wrap;gap:8px">
        <h3>🧠 ${ar ? 'الذكاء المالي وقواعد الصرف' : 'Smart Budget Intelligence'}</h3>
        <span class="${burnCls}">${burnText}</span>
      </div>
      <div class="grid-3" style="margin-bottom:12px">
        <div class="cat-bar-row"><div class="cat-bar-head"><span>${ar ? 'الأساسيات (الهدف 50%)' : 'Needs (50%)'}</span><strong>${nPct}% • ${money(needs)}</strong></div><div class="progress-bar"><div class="progress-fill ${nPct > 55 ? 'fill-rose' : 'fill-indigo'}" style="width:${Math.min(100, nPct)}%"></div></div></div>
        <div class="cat-bar-row"><div class="cat-bar-head"><span>${ar ? 'الكماليات (الهدف 30%)' : 'Wants (30%)'}</span><strong>${wPct}% • ${money(wants)}</strong></div><div class="progress-bar"><div class="progress-fill ${wPct > 35 ? 'fill-amber' : 'fill-indigo'}" style="width:${Math.min(100, wPct)}%"></div></div></div>
        <div class="cat-bar-row"><div class="cat-bar-head"><span>${ar ? 'الادخار (الهدف 20%)' : 'Savings (20%)'}</span><strong>${sPct}% • ${money(saved)}</strong></div><div class="progress-bar"><div class="progress-fill fill-emerald" style="width:${Math.min(100, sPct)}%"></div></div></div>
      </div>
      <div class="filter-pills" style="margin-bottom:10px">
        <button type="button" class="pill ${finTab === 'rules' ? 'active' : ''}" data-p610-ftab="rules">⚡ ${ar ? 'تصنيف تلقائي' : 'Auto Rules'}</button>
        <button type="button" class="pill ${finTab === 'split' ? 'active' : ''}" data-p610-ftab="split">💰 ${ar ? 'موزّع الراتب' : 'Payday Split'}</button>
        <button type="button" class="pill ${finTab === 'latte' ? 'active' : ''}" data-p610-ftab="latte">☕ ${ar ? 'حاسبة التسريب (Latte Factor)' : 'Latte Factor'}</button>
      </div>
      ${tabBody}
    </div>`;
  }

  // ==================== 💎 PILLAR 10: WEALTH TAB (in view-prohub) ====================
  function buildCompoundSVG(c, moneyFn, ar) {
    const P0 = Math.max(0, Number(c.initial) || 0);
    const M = Math.max(0, Number(c.monthly) || 0);
    const r = Math.max(0, Number(c.rate) || 0) / 100 / 12;
    const Y = Math.max(1, Math.min(30, Math.round(Number(c.years) || 10)));
    const pts = [];
    for (let yr = 0; yr <= Y; yr++) {
      const n = yr * 12;
      const contrib = P0 + M * n;
      const fv = r === 0 ? contrib : P0 * Math.pow(1 + r, n) + M * ((Math.pow(1 + r, n) - 1) / r);
      pts.push({ yr, contrib, fv });
    }
    const maxV = Math.max(100, pts[pts.length - 1].fv);
    const W = 520, H = 165, pad = 28;
    const sx = (i) => pad + (i / Math.max(1, pts.length - 1)) * (W - pad * 2);
    const sy = (v) => (H - 26) - (v / maxV) * (H - 46);
    const fvPoly = pts.map((p, i) => `${sx(i).toFixed(1)},${sy(p.fv).toFixed(1)}`).join(' ');
    const ctPoly = pts.map((p, i) => `${sx(i).toFixed(1)},${sy(p.contrib).toFixed(1)}`).join(' ');
    const final = pts[pts.length - 1];
    return `
      <div class="p610-mini-stats" style="margin-bottom:8px">
        <div><small>${ar ? 'إجمالي ما دفعته' : 'Principal'}</small><strong>${moneyFn(Math.round(final.contrib))}</strong></div>
        <div><small>${ar ? 'الأرباح المركّبة' : 'Compound Gain'}</small><strong style="color:var(--emerald)">+${moneyFn(Math.round(final.fv - final.contrib))}</strong></div>
        <div><small>${ar ? `القيمة بعد ${Y} سنة` : `Value in ${Y}y`}</small><strong style="color:var(--primary)">${moneyFn(Math.round(final.fv))}</strong></div>
      </div>
      <svg class="bar-chart-svg" viewBox="0 0 ${W} ${H}">
        <polyline points="${ctPoly}" fill="none" stroke="var(--text-muted)" stroke-width="2" stroke-dasharray="5 4"/>
        <polyline points="${fvPoly}" fill="none" stroke="var(--emerald)" stroke-width="3" stroke-linecap="round"/>
        <text x="${pad}" y="${H - 8}" fill="var(--text-muted)" font-size="10">0</text>
        <text x="${W - pad}" y="${H - 8}" text-anchor="end" fill="var(--text-muted)" font-size="10">${Y}y</text>
      </svg>`;
  }

  function buildAllocationDonutSVG(parts, moneyFn, ar) {
    const total = parts.reduce((s, p) => s + Math.max(0, p.val), 0);
    if (total <= 0) return `<div class="empty-state" style="padding:12px">${ar ? 'أضف أصولاً أو مدخرات لرسم التوزيع' : 'Add assets to visualize allocation'}</div>`;
    const r = 46, circ = 2 * Math.PI * r;
    let offset = 0;
    const segs = parts.filter((p) => p.val > 0).map((p) => {
      const frac = p.val / total;
      const len = frac * circ;
      const s = `<circle cx="60" cy="60" r="${r}" fill="none" stroke="${p.color}" stroke-width="18" stroke-dasharray="${len.toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 60 60)"/>`;
      offset += len;
      return s;
    }).join('');
    return `<div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">
      <svg width="120" height="120" viewBox="0 0 120 120" class="p610-donut">${segs}<text x="60" y="64" text-anchor="middle" fill="var(--text)" font-size="11" font-weight="800">100%</text></svg>
      <div style="flex:1;min-width:160px;display:flex;flex-direction:column;gap:5px">${parts.map((p) => `
        <div style="display:flex;justify-content:space-between;font-size:0.84rem">
          <span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${p.color};margin-inline-end:6px"></i>${esc(p.label)}</span>
          <strong>${Math.round((Math.max(0, p.val) / total) * 100)}% (${moneyFn(Math.round(p.val))})</strong>
        </div>`).join('')}</div>
    </div>`;
  }

  function renderWealthTab(wrap, state, money, ar) {
    const p = ensureState(state);
    const purity = { '24k': 1, '21k': 21 / 24, '18k': 18 / 24, silver: 0 };
    const metalVal = p.metals.reduce((s, m) => s + (Number(m.grams) || 0) * (Number(m.curPrice) || 0), 0);
    const metalCost = p.metals.reduce((s, m) => s + (Number(m.grams) || 0) * (Number(m.buyPrice) || 0), 0);
    const metalEq24 = p.metals.reduce((s, m) => s + (Number(m.grams) || 0) * (purity[m.karat] || 0), 0);
    const stockVal = p.stocks.reduce((s, st) => s + (Number(st.shares) || 0) * (Number(st.curPrice) || 0), 0);
    const annualDiv = p.stocks.reduce((s, st) => s + (Number(st.shares) || 0) * (Number(st.dividend) || 0), 0);
    const cashSavings = (state.savingsGoals || []).reduce((s, g) => s + (Number(g.saved) || 0), 0) + (Number(p.fire.liquidSavings) || 0);
    const owedToMe = (state.debts || []).filter((d) => !d.settled && d.type === 'owed_to_me').reduce((s, d) => s + (Number(d.amount) || 0), 0);
    const totalWealth = cashSavings + metalVal + stockVal + owedToMe;

    // Zakat Nisab (85g 24k gold)
    const nisabValue = 85 * (Number(p.gold24Price) || 4200);
    const zakatDue = totalWealth >= nisabValue ? totalWealth * 0.025 : 0;

    // FIRE & Runway
    const mBurn = Number(p.fire.monthlyBurn) || (Number(state.monthlyPlan?.income) || 0) * 0.7 || 0;
    const runwayMonths = mBurn > 0 ? (cashSavings / mBurn).toFixed(1) : '—';
    const fireTarget = mBurn > 0 ? mBurn * 12 * 25 : 0;

    wrap.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <h3>🥇 ${ar ? 'محفظة الذهب والفضة (بالجرام)' : 'Gold & Silver Portfolio'}</h3>
            <span class="tag-emerald">${metalEq24.toFixed(1)}g 24k</span>
          </div>
          <form id="p610-metal-form" class="expense-form" style="margin-bottom:10px">
            <div class="form-row-2">
              <select id="p610-m-karat"><option value="24k">ذهب 24K</option><option value="21k" selected>ذهب 21K</option><option value="18k">ذهب 18K</option><option value="silver">فضة Silver</option></select>
              <input type="number" step="0.1" id="p610-m-grams" placeholder="${ar ? 'الوزن بالجرام' : 'Grams'}" required />
            </div>
            <div class="form-row-2">
              <input type="number" step="0.1" id="p610-m-buy" placeholder="${ar ? 'سعر الشراء / جم' : 'Buy / g'}" required />
              <input type="number" step="0.1" id="p610-m-cur" placeholder="${ar ? 'السعر الحالي / جم' : 'Current / g'}" required />
            </div>
            <button type="submit" class="btn btn-primary btn-sm">+ ${ar ? 'إضافة قطعة / سبيكة' : 'Add Holding'}</button>
          </form>
          <div class="p610-mini-stats" style="margin-bottom:8px">
            <div><small>${ar ? 'القيمة الحالية' : 'Market Value'}</small><strong>${money(metalVal)}</strong></div>
            <div><small>${ar ? 'الربح / الخسارة' : 'P/L'}</small><strong style="color:${metalVal - metalCost >= 0 ? 'var(--emerald)' : 'var(--rose)'}">${metalVal - metalCost >= 0 ? '+' : ''}${money(metalVal - metalCost)}</strong></div>
          </div>
          <div class="list-stack">${p.metals.map((m) => {
            const v = m.grams * m.curPrice, pl = v - m.grams * m.buyPrice;
            return `<div class="bill-row">
              <div><strong>${m.karat === 'silver' ? '🥈' : '🥇'} ${esc(m.karat)} • ${m.grams}g</strong><div class="subtitle" style="font-size:0.75rem">${money(v)} (${pl >= 0 ? '+' : ''}${money(pl)})</div></div>
              <button type="button" class="row-del" data-p610-m-del="${esc(m.id)}">🗑</button>
            </div>`;
          }).join('') || `<div class="empty-state" style="padding:8px">—</div>`}</div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3>🥧 ${ar ? 'توزيع الأصول + زكاة المال' : 'Asset Allocation & Zakat'}</h3>
            <strong style="color:var(--emerald)">${money(totalWealth)}</strong>
          </div>
          ${buildAllocationDonutSVG([
            { label: ar ? 'كاش ومدخرات' : 'Cash', val: cashSavings, color: '#6366f1' },
            { label: ar ? 'ذهب وفضة' : 'Metals', val: metalVal, color: '#f59e0b' },
            { label: ar ? 'أسهم حلال' : 'Stocks', val: stockVal, color: '#10b981' },
            { label: ar ? 'ديون لي' : 'Receivables', val: owedToMe, color: '#14b8a6' },
          ], money, ar)}
          <hr class="divider" />
          <div class="form-row-2" style="align-items:end">
            <label class="field"><span>${ar ? 'سعر جرام 24 اليوم (للنصاب):' : 'Gold 24k price/g:'}</span><input type="number" id="p610-g24-price" value="${p.gold24Price}" /></label>
            <label class="field"><span>${ar ? 'موعد الحول القادم:' : 'Hawl Date:'}</span><input type="date" id="p610-hawl-date" value="${esc(p.zakatHawlDate)}" /></label>
          </div>
          <div class="bill-row" style="margin-top:8px">
            <span>🤲 ${ar ? `النصاب (85 جم 24): ${money(nisabValue)}` : `Nisab (85g 24k): ${money(nisabValue)}`}</span>
            <strong style="color:${zakatDue > 0 ? 'var(--emerald)' : 'var(--text-muted)'}">${zakatDue > 0 ? `${ar ? 'الزكاة 2.5%:' : 'Zakat:'} ${money(zakatDue)}` : (ar ? 'دون النصاب' : 'Below Nisab')}</strong>
          </div>
        </div>
      </div>

      <div class="grid-2" style="margin-top:14px">
        <div class="card">
          <div class="card-header"><h3>📈 ${ar ? 'محاكي الفائدة والعائد المركّب (1–30 سنة)' : 'Compound Growth Simulator'}</h3></div>
          <div class="form-row-2" style="margin-bottom:8px">
            <label class="field"><span>${ar ? 'مبلغ البداية' : 'Initial'}</span><input type="number" id="p610-ci-init" value="${p.compound.initial}" /></label>
            <label class="field"><span>${ar ? 'إضافة شهرية' : 'Monthly'}</span><input type="number" id="p610-ci-mon" value="${p.compound.monthly}" /></label>
            <label class="field"><span>${ar ? 'العائد السنوي %' : 'Annual %'}</span><input type="number" step="0.5" id="p610-ci-rate" value="${p.compound.rate}" /></label>
            <label class="field"><span>${ar ? 'عدد السنوات' : 'Years'}</span><input type="number" min="1" max="30" id="p610-ci-yrs" value="${p.compound.years}" /></label>
          </div>
          <div id="p610-ci-chart">${buildCompoundSVG(p.compound, money, ar)}</div>
        </div>

        <div class="card">
          <div class="card-header"><h3>🛡️ ${ar ? 'الحرية المالية (FIRE) + صندوق الطوارئ' : 'FIRE & Emergency Runway'}</h3></div>
          <div class="form-row-2" style="margin-bottom:10px">
            <label class="field"><span>${ar ? 'مدخرات طوارئ سائلة' : 'Liquid Savings'}</span><input type="number" id="p610-fire-liq" value="${p.fire.liquidSavings || ''}" placeholder="0" /></label>
            <label class="field"><span>${ar ? 'مصاريفك الشهرية الأساسية' : 'Monthly Burn'}</span><input type="number" id="p610-fire-burn" value="${p.fire.monthlyBurn || ''}" placeholder="${Math.round(mBurn)}" /></label>
          </div>
          <div class="p610-mini-stats">
            <div><small>${ar ? 'أشهر الأمان (Runway)' : 'Runway'}</small><strong style="color:var(--emerald)">${runwayMonths} ${ar ? 'شهر' : 'mo'}</strong></div>
            <div><small>${ar ? 'رقم الحرية المالية (FIRE)' : 'FIRE Number'}</small><strong style="color:var(--primary)">${fireTarget > 0 ? money(Math.round(fireTarget)) : '—'}</strong></div>
          </div>
          <hr class="divider" />
          <h4 style="margin-bottom:6px">📊 ${ar ? 'الأسهم الحلال والتوزيعات' : 'Halal Stocks & Dividends'} (${money(annualDiv)}/${ar ? 'سنة' : 'yr'})</h4>
          <form id="p610-stock-form" class="form-row-3" style="margin-bottom:8px">
            <input type="text" id="p610-st-sym" placeholder="Ticker (MSFT, COMI)" required />
            <input type="number" step="0.1" id="p610-st-sh" placeholder="${ar ? 'أسهم' : 'Shares'}" required />
            <input type="number" step="0.1" id="p610-st-px" placeholder="${ar ? 'السعر' : 'Price'}" required />
            <input type="number" step="0.01" id="p610-st-div" placeholder="${ar ? 'توزيع سنوي/سهم' : 'Div/share'}" />
            <button type="submit" class="btn btn-primary btn-sm">+ ${ar ? 'إضافة سهم' : 'Add'}</button>
          </form>
          <div class="list-stack">${p.stocks.map((st) => `<div class="bill-row">
            <span><strong>${esc(st.sym)}</strong> • ${st.shares} × ${money(st.curPrice)} = <strong>${money(st.shares * st.curPrice)}</strong></span>
            <button type="button" class="row-del" data-p610-st-del="${esc(st.id)}">🗑</button>
          </div>`).join('') || ''}</div>
        </div>
      </div>

      <div class="card" style="margin-top:14px">
        <div class="card-header"><h3>🧾 ${ar ? 'سجل ضمان الأجهزة والفواتير المهمة' : 'Device Warranties Log'}</h3><span class="tag-emerald">${p.warranties.length}</span></div>
        <form id="p610-war-form" class="form-row-3" style="margin-bottom:10px">
          <input type="text" id="p610-war-item" placeholder="${ar ? 'اسم الجهاز (لابتوب، موبايل...)' : 'Device name...'}" required />
          <input type="date" id="p610-war-end" required />
          <button type="submit" class="btn btn-primary btn-sm">+ ${ar ? 'حفظ الضمان' : 'Save Warranty'}</button>
        </form>
        <div class="list-stack">${p.warranties.map((w) => {
          const left = diffDays(w.endDate);
          return `<div class="bill-row ${left < 0 ? 'paid' : ''}">
            <span><strong>🧾 ${esc(w.item)}</strong> • <small class="subtitle">${ar ? 'ينتهي:' : 'Ends:'} ${esc(w.endDate)}</small></span>
            <span style="display:flex;gap:6px;align-items:center">
              <span class="${left < 0 ? 'subtitle' : left <= 30 ? 'priority-badge prio-high' : 'tag-emerald'}">${left < 0 ? (ar ? 'منتهي' : 'Expired') : `${left}d`}</span>
              <button type="button" class="row-del" data-p610-war-del="${esc(w.id)}">🗑</button>
            </span>
          </div>`;
        }).join('') || `<div class="empty-state" style="padding:8px">—</div>`}</div>
      </div>`;
  }

  // ==================== EVENTS ====================
  function bindEvents(ctx) {
    const { getState, save, toast, ar, getMoney, getAllCats, onApplyPreset, onAwardGold, renderProHub, renderHeader } = ctx;

    // Profile Photo Upload
    document.getElementById('set-avatar-input')?.addEventListener('change', async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      try {
        const dataUrl = await cropResizeImage(f, 256);
        const st = getState();
        await saveAvatarDataUrl(st, dataUrl);
        save();
        renderAvatar(st);
        if (renderHeader) renderHeader();
        toast(ar() ? '📸 تم تحديث صورة الملف الشخصي!' : '📸 Profile photo updated!');
      } catch {
        toast(ar() ? '❌ تعذر قراءة الصورة — اختر PNG/JPG' : '❌ Invalid image file');
      }
      e.target.value = '';
    });

    document.getElementById('btn-remove-avatar')?.addEventListener('click', async () => {
      const st = getState();
      await saveAvatarDataUrl(st, '');
      save();
      renderAvatar(st);
      if (renderHeader) renderHeader();
      toast(ar() ? '🗑️ تم إزالة صورة الملف الشخصي' : '🗑️ Profile photo removed');
    });

    // Click delegation
    document.addEventListener('click', (e) => {
      const st = getState(), p = ensureState(st);

      const preset = e.target.closest('[data-p610-preset]');
      if (preset) {
        const [f, s, l] = preset.dataset.p610Preset.split('|').map(Number);
        if (onApplyPreset) onApplyPreset(f, s, l);
        toast(`⏱️ ${f}/${s} ${ar() ? 'تم التفعيل' : 'active'}`);
        return;
      }
      const seed = e.target.closest('[data-p610-seed]');
      if (seed) { p.selectedSeed = seed.dataset.p610Seed; save(); renderFocusPanel({ state: st, ar: ar() }); return; }

      if (e.target.closest('#p610-dist-add')) {
        const reason = document.getElementById('p610-dist-reason')?.value || 'phone';
        p.distractions.push({ id: uid(), date: todayISO(), reason, ts: Date.now() });
        save(); renderFocusPanel({ state: st, ar: ar() });
        toast(ar() ? '📝 تم تسجيل التشتت — ارجع للتركيز!' : '📝 Distraction logged — refocus!');
        return;
      }
      const qual = e.target.closest('[data-p610-qual]');
      if (qual) {
        p.qualityLogs.push({ date: todayISO(), score: Number(qual.dataset.p610Qual) || 3 });
        save(); renderFocusPanel({ state: st, ar: ar() });
        toast(`⭐ ${qual.dataset.p610Qual}/5`);
        return;
      }
      const stab = e.target.closest('[data-p610-stab]');
      if (stab) { studyTab = stab.dataset.p610Stab; renderFocusPanel({ state: st, ar: ar() }); return; }

      const srRev = e.target.closest('[data-p610-sr-review]');
      if (srRev) {
        const it = p.srQueue.find((x) => x.id === srRev.dataset.p610SrReview);
        if (it) {
          it.stage = Math.min(SR_INTERVALS.length, (it.stage || 0) + 1);
          it.nextDue = it.stage >= SR_INTERVALS.length ? todayISO() : addDaysISO(todayISO(), SR_INTERVALS[it.stage]);
          if (onAwardGold) onAwardGold(10);
          save(); renderFocusPanel({ state: st, ar: ar() });
          toast(it.stage >= SR_INTERVALS.length ? (ar() ? '🏆 أتقنت الدرس بالكامل! +10 🪙' : '🏆 Mastered! +10 Gold') : (ar() ? `✓ المراجعة القادمة: ${it.nextDue} (+10 🪙)` : `✓ Next review: ${it.nextDue}`));
        }
        return;
      }
      const srDel = e.target.closest('[data-p610-sr-del]');
      if (srDel) { p.srQueue = p.srQueue.filter((x) => x.id !== srDel.dataset.p610SrDel); save(); renderFocusPanel({ state: st, ar: ar() }); return; }

      const asCyc = e.target.closest('[data-p610-asgn-cyc]');
      if (asCyc) {
        const a = p.assignments.find((x) => x.id === asCyc.dataset.p610AsgnCyc);
        if (a) { a.status = asCyc.dataset.next || 'submitted'; save(); renderFocusPanel({ state: st, ar: ar() }); }
        return;
      }
      const asDel = e.target.closest('[data-p610-asgn-del]');
      if (asDel) { p.assignments = p.assignments.filter((x) => x.id !== asDel.dataset.p610AsgnDel); save(); renderFocusPanel({ state: st, ar: ar() }); return; }
      const gDel = e.target.closest('[data-p610-gloss-del]');
      if (gDel) { p.glossary = p.glossary.filter((x) => x.id !== gDel.dataset.p610GlossDel); save(); renderFocusPanel({ state: st, ar: ar() }); return; }
      const fDel = e.target.closest('[data-p610-feyn-del]');
      if (fDel) { p.feynmanNotes = p.feynmanNotes.filter((x) => x.id !== fDel.dataset.p610FeynDel); save(); renderFocusPanel({ state: st, ar: ar() }); return; }

      // Academy & Career tabs
      const atab = e.target.closest('[data-p610-atab]');
      if (atab) { academyTab = atab.dataset.p610Atab; renderAcademyPanel({ state: st, ar: ar() }); return; }
      const cDel = e.target.closest('[data-p610-cert-del]');
      if (cDel) { p.certificates = p.certificates.filter((x) => x.id !== cDel.dataset.p610CertDel); save(); renderAcademyPanel({ state: st, ar: ar() }); return; }
      const cStar = e.target.closest('[data-p610-cstar]');
      if (cStar) {
        const [cid, star] = cStar.dataset.p610Cstar.split('|');
        p.courseProgress[cid] = p.courseProgress[cid] || { done: 0, total: 10, rating: 0 };
        p.courseProgress[cid].rating = Number(star) || 0;
        save(); renderAcademyPanel({ state: st, ar: ar() });
        return;
      }
      const intCyc = e.target.closest('[data-p610-int-cyc]');
      if (intCyc) {
        const q = p.interviews.find((x) => x.id === intCyc.dataset.p610IntCyc);
        if (q) { q.level = intCyc.dataset.next || 'ok'; save(); renderAcademyPanel({ state: st, ar: ar() }); }
        return;
      }
      const intDel = e.target.closest('[data-p610-int-del]');
      if (intDel) { p.interviews = p.interviews.filter((x) => x.id !== intDel.dataset.p610IntDel); save(); renderAcademyPanel({ state: st, ar: ar() }); return; }

      // Expenses panel tabs
      const ftab = e.target.closest('[data-p610-ftab]');
      if (ftab) { finTab = ftab.dataset.p610Ftab; renderExpensesPanel({ state: st, money: getMoney(), allCats: getAllCats(), ar: ar() }); return; }
      const rDel = e.target.closest('[data-p610-rule-del]');
      if (rDel) { p.autoCatRules = p.autoCatRules.filter((x) => x.id !== rDel.dataset.p610RuleDel); save(); renderExpensesPanel({ state: st, money: getMoney(), allCats: getAllCats(), ar: ar() }); return; }

      // Wealth tab deletes
      const mDel = e.target.closest('[data-p610-m-del]');
      if (mDel) { p.metals = p.metals.filter((x) => x.id !== mDel.dataset.p610MDel); save(); if (renderProHub) renderProHub(); return; }
      const stDel = e.target.closest('[data-p610-st-del]');
      if (stDel) { p.stocks = p.stocks.filter((x) => x.id !== stDel.dataset.p610StDel); save(); if (renderProHub) renderProHub(); return; }
      const wDel = e.target.closest('[data-p610-war-del]');
      if (wDel) { p.warranties = p.warranties.filter((x) => x.id !== wDel.dataset.p610WarDel); save(); if (renderProHub) renderProHub(); return; }
    });

    // Submit delegation
    document.addEventListener('submit', (e) => {
      const id = e.target && e.target.id;
      if (!id || !id.startsWith('p610-')) return;
      e.preventDefault();
      const st = getState(), p = ensureState(st);

      if (id === 'p610-sr-form') {
        p.srQueue.unshift({ id: uid(), topic: document.getElementById('p610-sr-topic').value.trim(), subject: document.getElementById('p610-sr-sub').value.trim(), stage: 0, nextDue: addDaysISO(todayISO(), SR_INTERVALS[0]) });
        save(); renderFocusPanel({ state: st, ar: ar() }); toast(ar() ? '🧠 تم الجدولة!' : '🧠 Scheduled!');
      } else if (id === 'p610-asgn-form') {
        p.assignments.push({ id: uid(), title: document.getElementById('p610-asgn-title').value.trim(), course: document.getElementById('p610-asgn-course').value.trim(), due: document.getElementById('p610-asgn-due').value, status: 'pending' });
        save(); renderFocusPanel({ state: st, ar: ar() }); toast('📋 ✓');
      } else if (id === 'p610-gloss-form') {
        p.glossary.unshift({ id: uid(), term: document.getElementById('p610-gloss-term').value.trim(), def: document.getElementById('p610-gloss-def').value.trim() });
        save(); renderFocusPanel({ state: st, ar: ar() }); toast('📖 ✓');
      } else if (id === 'p610-feyn-form') {
        p.feynmanNotes.unshift({ id: uid(), topic: document.getElementById('p610-feyn-topic').value.trim(), explain: document.getElementById('p610-feyn-explain').value.trim(), summary: document.getElementById('p610-feyn-sum').value.trim() });
        save(); renderFocusPanel({ state: st, ar: ar() }); toast('✍️ ✓');
      } else if (id === 'p610-cert-form') {
        p.certificates.unshift({ id: uid(), title: document.getElementById('p610-cert-title').value.trim(), issuer: document.getElementById('p610-cert-issuer').value.trim(), date: document.getElementById('p610-cert-date').value, url: document.getElementById('p610-cert-url').value.trim() });
        if (onAwardGold) onAwardGold(25);
        save(); renderAcademyPanel({ state: st, ar: ar() }); toast(ar() ? '🏅 شهادة محفوظة! +25 🪙' : '🏅 Certificate saved! +25 Gold');
      } else if (id === 'p610-int-form') {
        p.interviews.unshift({ id: uid(), q: document.getElementById('p610-int-q').value.trim(), cat: document.getElementById('p610-int-cat').value.trim(), level: 'weak' });
        save(); renderAcademyPanel({ state: st, ar: ar() }); toast('💬 ✓');
      } else if (id === 'p610-rule-form') {
        p.autoCatRules.unshift({ id: uid(), keyword: document.getElementById('p610-rule-kw').value.trim(), category: document.getElementById('p610-rule-cat').value });
        save(); renderExpensesPanel({ state: st, money: getMoney(), allCats: getAllCats(), ar: ar() }); toast('⚡ ✓');
      } else if (id === 'p610-metal-form') {
        p.metals.push({ id: uid(), karat: document.getElementById('p610-m-karat').value, grams: Number(document.getElementById('p610-m-grams').value) || 0, buyPrice: Number(document.getElementById('p610-m-buy').value) || 0, curPrice: Number(document.getElementById('p610-m-cur').value) || 0 });
        save(); if (renderProHub) renderProHub(); toast('🥇 ✓');
      } else if (id === 'p610-stock-form') {
        p.stocks.push({ id: uid(), sym: document.getElementById('p610-st-sym').value.trim().toUpperCase(), shares: Number(document.getElementById('p610-st-sh').value) || 0, curPrice: Number(document.getElementById('p610-st-px').value) || 0, dividend: Number(document.getElementById('p610-st-div').value) || 0 });
        save(); if (renderProHub) renderProHub(); toast('📊 ✓');
      } else if (id === 'p610-war-form') {
        p.warranties.push({ id: uid(), item: document.getElementById('p610-war-item').value.trim(), endDate: document.getElementById('p610-war-end').value });
        save(); if (renderProHub) renderProHub(); toast('🧾 ✓');
      }
    });

    // Input/Change delegation
    document.addEventListener('change', (e) => {
      const t = e.target, st = getState(), p = ensureState(st);
      if (t.id === 'p610-focus-goal') { p.focusGoalHours = Math.max(0.5, Number(t.value) || 3); save(); renderFocusPanel({ state: st, ar: ar() }); }
      else if (t.dataset.p610EpDone) {
        const cid = t.dataset.p610EpDone;
        p.courseProgress[cid] = p.courseProgress[cid] || { done: 0, total: 10, rating: 0 };
        p.courseProgress[cid].done = Math.max(0, Number(t.value) || 0);
        save(); renderAcademyPanel({ state: st, ar: ar() });
      } else if (t.dataset.p610EpTot) {
        const cid = t.dataset.p610EpTot;
        p.courseProgress[cid] = p.courseProgress[cid] || { done: 0, total: 10, rating: 0 };
        p.courseProgress[cid].total = Math.max(1, Number(t.value) || 10);
        save(); renderAcademyPanel({ state: st, ar: ar() });
      } else if (t.id === 'p610-pay-amt') {
        p.paydaySplit.paycheck = Math.max(0, Number(t.value) || 0);
        save(); renderExpensesPanel({ state: st, money: getMoney(), allCats: getAllCats(), ar: ar() });
      } else if (t.id === 'p610-latte-in') {
        p.latteDaily = Math.max(0, Number(t.value) || 0);
        save(); renderExpensesPanel({ state: st, money: getMoney(), allCats: getAllCats(), ar: ar() });
      } else if (t.id === 'p610-g24-price') {
        p.gold24Price = Math.max(1, Number(t.value) || 4200);
        save(); if (renderProHub) renderProHub();
      } else if (t.id === 'p610-hawl-date') {
        p.zakatHawlDate = t.value;
        save();
      } else if (t.id === 'p610-fire-liq' || t.id === 'p610-fire-burn') {
        p.fire.liquidSavings = Number(document.getElementById('p610-fire-liq')?.value) || 0;
        p.fire.monthlyBurn = Number(document.getElementById('p610-fire-burn')?.value) || 0;
        save(); if (renderProHub) renderProHub();
      } else if (['p610-ci-init', 'p610-ci-mon', 'p610-ci-rate', 'p610-ci-yrs'].includes(t.id)) {
        p.compound = {
          initial: Number(document.getElementById('p610-ci-init')?.value) || 0,
          monthly: Number(document.getElementById('p610-ci-mon')?.value) || 0,
          rate: Number(document.getElementById('p610-ci-rate')?.value) || 0,
          years: Math.max(1, Math.min(30, Number(document.getElementById('p610-ci-yrs')?.value) || 10)),
        };
        save();
        const chart = document.getElementById('p610-ci-chart');
        if (chart) chart.innerHTML = buildCompoundSVG(p.compound, getMoney(), ar());
      }
    });

    document.addEventListener('input', (e) => {
      if (e.target && e.target.id === 'p610-gloss-search') {
        const val = e.target.value, pos = e.target.selectionStart || 0;
        renderFocusPanel({ state: getState(), ar: ar() });
        const inp = document.getElementById('p610-gloss-search');
        if (inp) { inp.focus(); try { inp.setSelectionRange(pos, pos); } catch {} }
      }
    });
  }

  return {
    ensureState,
    renderAvatar,
    getSelectedSeed,
    renderFocusPanel,
    renderAcademyPanel,
    applyAutoCategoryRule,
    renderExpensesPanel,
    renderWealthTab,
    bindEvents,
  };
})();
