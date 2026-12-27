/* Academy & A-to-Z Roadmap Module (v15) for Step to Grow (Qadam / قَدَم)
 * Features:
 * - Interest-based course recommendations across 12 major fields (YouTube, Coursera, edX, freeCodeCamp, Edraak, etc.)
 * - Level-by-level A→Z interactive Roadmaps (L1→L4) with % progress, hours, step notes, +15 Gold & +Add to Tasks
 * - Custom Roadmap & Custom Course Builder (user can create their own fields, levels, steps & URLs)
 * - Auto-Updating Catalog Engine: auto-fetches courses-catalog.json (or custom remote JSON URL) + live Dev.to tutorials feed
 * - Dynamic "Newest Right Now" discovery links for YouTube (upload-date sorted), Coursera & Udemy
 */
window.STG_ACADEMY = (() => {
  'use strict';

  const CATALOG_CACHE_KEY = 'stg_academy_catalog_v1';
  const DEFAULT_REMOTE_CATALOG = 'https://ali1mohamed.github.io/Step-to-Grow/courses-catalog.json';
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

  function builtinCatalog() {
    const d = window.STG_CATALOG_DEFAULT;
    if (d && Array.isArray(d.fields) && d.fields.length) return d;
    return { version: 'local', updatedAt: '', fields: [], courses: [], platforms: [] };
  }

  function loadCachedCatalog() {
    const base = builtinCatalog();
    try {
      const raw = localStorage.getItem(CATALOG_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.fields) && parsed.fields.length) {
          const baseTs = Date.parse(base.updatedAt || 0) || 0;
          const cacheTs = Date.parse(parsed.updatedAt || 0) || 0;
          if (cacheTs >= baseTs) return parsed;
        }
      }
    } catch {}
    return base;
  }

  let catalog = loadCachedCatalog();
  let activeTab = 'discover';
  let activeFieldId = 'web';
  let filterLang = 'all';
  let filterFree = false;
  let filterLevel = 'all';
  let searchQ = '';
  let liveArticles = [];
  let liveStatus = '';
  let lastFetchInfo = '';

  function ensureAcademyState(state) {
    state.academy = state.academy || {};
    const ac = state.academy;
    if (!Array.isArray(ac.interests)) ac.interests = ['web', 'ai', 'languages'];
    if (!ac.completedSteps) ac.completedSteps = {}; // { stepId: 'YYYY-MM-DD' }
    if (!ac.stepNotes) ac.stepNotes = {}; // { stepId: 'note' }
    if (!Array.isArray(ac.savedCourses)) ac.savedCourses = []; // [{ id, title, platform, url, status, field }]
    if (!Array.isArray(ac.customFields)) ac.customFields = []; // user-built custom roadmaps
    if (!ac.customSteps) ac.customSteps = {}; // { 'fieldId:lvIdx': [stepObj...] } survives auto-update & syncs!
    if (typeof ac.autoSync !== 'boolean') ac.autoSync = true;
    if (typeof ac.catalogUrl !== 'string') ac.catalogUrl = '';
    if (typeof ac.lastSyncAt !== 'number') ac.lastSyncAt = 0;
    return ac;
  }

  function allFields(state) {
    const ac = ensureAcademyState(state);
    const builtIn = (catalog.fields || []).map((f) => ({
      ...f,
      levels: (f.levels || []).map((lv, idx) => ({
        ...lv,
        steps: [
          ...(lv.steps || []),
          ...(((ac.customSteps && ac.customSteps[`${f.id}:${idx}`]) || []).map((s) => ({ ...s, _custom: true, _key: `${f.id}:${idx}` }))),
        ],
      })),
    }));
    const customF = (ac.customFields || []).map((f) => ({
      ...f,
      levels: (f.levels || []).map((lv, idx) => ({
        ...lv,
        steps: (lv.steps || []).map((s) => ({ ...s, _custom: true, _cfId: f.id, _lvIdx: idx })),
      })),
    }));
    return [...builtIn, ...customF];
  }

  // ---------- Live Auto-Update Engine ----------
  async function syncCatalog(state, force = false, toastFn = null, ar = true) {
    const ac = ensureAcademyState(state);
    // Always make sure built-in catalog is populated if empty
    if (!catalog.fields.length) catalog = builtinCatalog();
    if (!force && !ac.autoSync && catalog.fields.length) return false;
    const now = Date.now();
    // Auto-check every 6 hours unless forced
    if (!force && catalog.fields.length && now - ac.lastSyncAt < 6 * 3600 * 1000) return false;
    const isFileProto = location.protocol === 'file:';
    const url = (ac.catalogUrl && ac.catalogUrl.trim())
      ? ac.catalogUrl.trim()
      : (isFileProto ? DEFAULT_REMOTE_CATALOG : './courses-catalog.json');
    const sep = url.includes('?') ? '&' : '?';
    try {
      const res = await fetch(`${url}${sep}v=${Math.floor(now / 60000)}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!data || !Array.isArray(data.fields) || !data.fields.length) throw new Error('Invalid catalog');
      const curTs = Date.parse(catalog.updatedAt || 0) || 0;
      const remTs = Date.parse(data.updatedAt || 0) || 0;
      if (catalog.fields.length && remTs > 0 && curTs > 0 && remTs < curTs) {
        // Remote file is older than our built-in catalog — keep newer built-in catalog!
        ac.lastSyncAt = now;
        lastFetchInfo = ar ? `✅ أحدث نسخة مفعّلة (v${catalog.version})` : `✅ Latest catalog active (v${catalog.version})`;
        if (toastFn && force) toastFn(lastFetchInfo);
        return false;
      }
      catalog = data;
      localStorage.setItem(CATALOG_CACHE_KEY, JSON.stringify(data));
      ac.lastSyncAt = now;
      lastFetchInfo = `${ar ? '✅ تم التحديث من السحابة' : '✅ Synced live'} • v${data.version || 'latest'}`;
      if (toastFn && force) toastFn(ar ? `🔄 تم تحديث الكورسات والمسارات (v${data.version})` : `🔄 Catalog updated (v${data.version})`);
      return true;
    } catch {
      // Gracefully keep embedded built-in catalog instead of showing an empty screen
      if (!catalog.fields.length) catalog = builtinCatalog();
      ac.lastSyncAt = now;
      lastFetchInfo = ar
        ? `✅ الكتالوج المدمج جاهز ويعمل بالكامل (v${catalog.version || '2026'})`
        : `✅ Built-in catalog ready (v${catalog.version || '2026'})`;
      if (toastFn && force) toastFn(lastFetchInfo);
      return false;
    }
  }

  async function fetchLiveArticles(tag = 'webdev', ar = true) {
    if (!navigator.onLine) { liveArticles = []; liveStatus = ar ? 'أوفلاين — لا يوجد تحديث حي حالياً' : 'Offline'; return; }
    liveStatus = ar ? 'جاري جلب أحدث الدروس والمقالات...' : 'Fetching latest tutorials...';
    try {
      const res = await fetch(`https://dev.to/api/articles?tag=${encodeURIComponent(tag)}&per_page=6`);
      if (!res.ok) throw new Error('fail');
      const items = await res.json();
      liveArticles = Array.isArray(items) ? items : [];
      liveStatus = ar ? `🔥 محدّث الآن (${liveArticles.length} درس حي)` : `🔥 Live now (${liveArticles.length})`;
    } catch {
      liveArticles = [];
      liveStatus = ar ? 'استخدم روابط البحث المحدّثة بالأسفل' : 'Use live search links below';
    }
  }

  // ---------- Helpers ----------
  function fieldStats(field, ac) {
    let totalSteps = 0, doneSteps = 0, totalHours = 0, doneHours = 0;
    (field.levels || []).forEach((lv) => {
      (lv.steps || []).forEach((st) => {
        totalSteps++;
        const h = Number(st.hours) || 0;
        totalHours += h;
        if (ac.completedSteps[st.id]) { doneSteps++; doneHours += h; }
      });
    });
    const pct = totalSteps ? Math.round((doneSteps / totalSteps) * 100) : 0;
    return { totalSteps, doneSteps, totalHours, doneHours, remHours: Math.max(0, totalHours - doneHours), pct };
  }

  function ytFreshUrl(q) {
    // sp=CAI%253D sorts YouTube results by upload date (newest first)
    return `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}&sp=CAI%253D`;
  }

  function safeUrl(u) {
    const s = String(u || '').trim();
    return /^https?:\/\//i.test(s) ? s : '#';
  }

  // ---------- Main Renderer ----------
  function renderView(ctx) {
    const wrap = document.getElementById('academy-content');
    if (!wrap) return;
    const { state, ar } = ctx;
    const ac = ensureAcademyState(state);
    const fields = allFields(state);
    if (!fields.some((f) => f.id === activeFieldId) && fields.length) activeFieldId = fields[0].id;

    document.querySelectorAll('#academy-tabs [data-ac-tab]').forEach((b) => b.classList.toggle('active', b.dataset.acTab === activeTab));

    const badge = document.getElementById('academy-sync-badge');
    if (badge) {
      badge.textContent = catalog.version !== 'local'
        ? `v${catalog.version} • ${ac.lastSyncAt ? new Date(ac.lastSyncAt).toLocaleDateString(ar ? 'ar-EG' : 'en-US') : '—'}`
        : (ar ? 'جاري التحميل...' : 'Loading...');
    }

    if (activeTab === 'discover') renderDiscover(wrap, state, ac, fields, ar);
    else if (activeTab === 'roadmap') renderRoadmap(wrap, state, ac, fields, ar);
    else if (activeTab === 'saved') renderSaved(wrap, state, ac, fields, ar);
    else if (activeTab === 'live') renderLiveTab(wrap, state, ac, fields, ar);
  }

  // Tab 1: Personalized Course Recommendations + Live Feed
  function renderDiscover(wrap, state, ac, fields, ar) {
    const selectedSet = new Set(ac.interests || []);
    let list = (catalog.courses || []).filter((c) => {
      if (selectedSet.size && !selectedSet.has(c.field) && !searchQ) return false;
      if (filterLang !== 'all' && c.lang !== filterLang) return false;
      if (filterFree && !c.free) return false;
      if (filterLevel !== 'all' && c.level !== filterLevel) return false;
      if (searchQ && !(`${c.title} ${c.platform} ${c.field}`).toLowerCase().includes(searchQ.toLowerCase())) return false;
      return true;
    });
    const savedIds = new Set(ac.savedCourses.map((s) => s.id));
    const focusField = fields.find((f) => f.id === (ac.interests[0] || activeFieldId)) || fields[0];

    wrap.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <h3>🎯 ${ar ? 'اختر اهتماماتك (الكورسات بتترشّحلك تلقائياً)' : 'Pick Your Interests'}</h3>
            <small class="subtitle">${ar ? 'اضغط على المجالات اللي مهتم بيها عشان نرشّحلك أفضل الكورسات من كل المواقع' : 'Toggle fields you care about to personalize recommendations'}</small>
          </div>
          <button type="button" class="btn btn-soft btn-sm" id="ac-refresh-now">🔄 ${ar ? 'تحديث الآن' : 'Refresh'}</button>
        </div>
        <div class="chip-grid">
          <button type="button" class="habit-chip ${selectedSet.size === 0 ? 'done' : ''}" id="ac-show-all-fields">✨ ${ar ? 'عرض الكل' : 'All'}</button>
          ${fields.map((f) => `
          <button type="button" class="habit-chip ${selectedSet.has(f.id) ? 'done' : ''}" data-ac-interest="${esc(f.id)}">
            ${esc(f.emoji)} ${esc(ar ? f.titleAr : f.titleEn)}
          </button>`).join('')}
        </div>
      </div>

      <div class="card">
        <div class="ac-filter-bar">
          <input type="search" id="ac-search" value="${esc(searchQ)}" placeholder="${ar ? 'ابحث عن كورس، منصة، مجال...' : 'Search course, platform...'}" />
          <select id="ac-lang">
            <option value="all" ${filterLang === 'all' ? 'selected' : ''}>${ar ? 'كل اللغات' : 'All Languages'}</option>
            <option value="ar" ${filterLang === 'ar' ? 'selected' : ''}>${ar ? 'عربي فقط 🇪🇬' : 'Arabic Only'}</option>
            <option value="en" ${filterLang === 'en' ? 'selected' : ''}>${ar ? 'إنجليزي 🌍' : 'English'}</option>
          </select>
          <select id="ac-level">
            <option value="all" ${filterLevel === 'all' ? 'selected' : ''}>${ar ? 'كل المستويات' : 'All Levels'}</option>
            <option value="beginner" ${filterLevel === 'beginner' ? 'selected' : ''}>${ar ? 'مبتدئ' : 'Beginner'}</option>
            <option value="intermediate" ${filterLevel === 'intermediate' ? 'selected' : ''}>${ar ? 'متوسط' : 'Intermediate'}</option>
            <option value="advanced" ${filterLevel === 'advanced' ? 'selected' : ''}>${ar ? 'متقدم' : 'Advanced'}</option>
          </select>
          <label class="env-roll-lbl"><input type="checkbox" id="ac-free" ${filterFree ? 'checked' : ''} /> ${ar ? 'مجاني فقط' : 'Free only'}</label>
        </div>

        <div class="ac-course-grid">${list.map((c) => {
          const fld = fields.find((f) => f.id === c.field);
          const isSaved = savedIds.has(c.id);
          return `<div class="ac-course-card">
            <div class="ac-cc-top">
              <span class="cat-pill">${esc(c.platform)}</span>
              <span class="tag-emerald" style="${c.free ? '' : 'background:var(--amber-soft);color:var(--amber)'}">${c.free ? (ar ? 'مجاني' : 'Free') : (ar ? 'مدفوع/Audit' : 'Paid/Audit')}</span>
            </div>
            <strong class="ac-cc-title">${esc(c.title)}</strong>
            <div class="ac-cc-meta">
              <span>${fld ? `${esc(fld.emoji)} ${esc(ar ? fld.titleAr : fld.titleEn)}` : ''}</span>
              <span>${c.lang === 'ar' ? '🇪🇬 AR' : '🌍 EN'} • ${c.hours}h</span>
            </div>
            <div class="ac-cc-actions">
              <a class="btn btn-primary btn-sm" href="${safeUrl(c.url)}" target="_blank" rel="noopener">${ar ? 'افتح الكورس ↗' : 'Open ↗'}</a>
              <button type="button" class="btn ${isSaved ? 'btn-soft' : 'btn-ghost'} btn-sm" data-ac-save="${esc(c.id)}">${isSaved ? '★' : '☆'} ${isSaved ? (ar ? 'محفوظ' : 'Saved') : (ar ? 'حفظ' : 'Save')}</button>
              <button type="button" class="btn btn-ghost btn-sm" data-ac-totask="${esc(c.title)}" title="${ar ? 'أضف لمهام اليوم' : 'Add to Tasks'}">+✓</button>
            </div>
          </div>`;
        }).join('') || `<div class="empty-state" style="grid-column:1/-1">${ar ? 'مفيش كورسات مطابقة للفلتر الحالي — جرّب تغيير الفلتر أو اختَر مجالات أكتر.' : 'No matching courses — adjust filters.'}</div>`}
        </div>
      </div>

      ${focusField ? `<div class="card">
        <div class="card-header">
          <div>
            <h3>🔥 ${ar ? `محدّث تلقائياً الآن — ${esc(focusField.titleAr)}` : `Live Updates — ${esc(focusField.titleEn)}`}</h3>
            <small class="subtitle">${esc(liveStatus || (ar ? 'اضغط زر الجلب لجلب أحدث دروس ومقالات اليوم مباشرة!' : 'Click fetch for live tutorials!'))}</small>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <a class="btn btn-soft btn-sm" href="${ytFreshUrl(focusField.ytQuery || focusField.titleEn)}" target="_blank" rel="noopener">▶️ ${ar ? 'أحدث يوتيوب' : 'Newest YT'}</a>
            <a class="btn btn-ghost btn-sm" href="https://www.coursera.org/search?query=${encodeURIComponent(focusField.titleEn)}" target="_blank" rel="noopener">🎓 Coursera</a>
            <a class="btn btn-ghost btn-sm" href="https://www.udemy.com/courses/search/?q=${encodeURIComponent(focusField.titleEn)}&price=price-free" target="_blank" rel="noopener">🟣 Udemy Free</a>
            <button type="button" class="btn btn-primary btn-sm" id="ac-fetch-live" data-tag="${esc(focusField.devtoTag || 'webdev')}">⚡ ${ar ? 'جلب دروس اليوم' : 'Fetch Live'}</button>
          </div>
        </div>
        <div class="ac-live-list">${liveArticles.map((a) => `
          <a class="bill-row" href="${safeUrl(a.url)}" target="_blank" rel="noopener" style="text-decoration:none;color:inherit">
            <span>📰 <strong>${esc(a.title)}</strong><div class="subtitle" style="font-size:0.75rem">${esc(a.readable_publish_date || '')} • ${a.reading_time_minutes || 3}m read</div></span>
            <span class="tag-emerald">↗</span>
          </a>`).join('') || ''}
        </div>
      </div>` : ''}`;
  }

  // Tab 2: A-to-Z Level-by-Level Roadmap Tracker + Custom Builder
  function renderRoadmap(wrap, state, ac, fields, ar) {
    const fld = fields.find((f) => f.id === activeFieldId) || fields[0];
    if (!fld) { wrap.innerHTML = `<div class="card"><div class="empty-state">${ar ? 'اضغط تحديث الآن لتحميل المسارات.' : 'Press Refresh to load roadmaps.'}</div></div>`; return; }
    const st = fieldStats(fld, ac);
    const isCustom = (ac.customFields || []).some((x) => x.id === fld.id);

    wrap.innerHTML = `
      <div class="card">
        <div class="card-header">
          <h3>🗺️ ${ar ? 'اختر المجال (Roadmap من الألف للياء)' : 'Choose Your Field (A→Z Roadmap)'}</h3>
          <button type="button" class="btn btn-primary btn-sm" id="ac-toggle-custom-rm">+ ${ar ? 'مسار مخصص' : 'Custom Roadmap'}</button>
        </div>
        <form id="ac-custom-rm-form" class="goal-form hidden" style="margin-bottom:12px">
          <div class="form-row-3">
            <span class="emoji-field-wrap"><input type="text" id="ac-crm-emoji" value="🚀" maxlength="4" style="width:46px" /><button type="button" class="emoji-trg-btn" data-emoji-for="ac-crm-emoji" title="Emoji">😀</button></span>
            <input type="text" id="ac-crm-title" placeholder="${ar ? 'اسم المجال الجديد (مثلاً: هندسة كهرباء / طب)' : 'Custom field name...'}" required />
            <button type="submit" class="btn btn-primary btn-sm">${ar ? 'إنشاء المسار' : 'Create'}</button>
          </div>
        </form>
        <div class="chip-grid">${fields.map((f) => {
          const fs = fieldStats(f, ac);
          return `<button type="button" class="habit-chip ${f.id === fld.id ? 'done' : ''}" data-ac-field="${esc(f.id)}">
            ${esc(f.emoji)} ${esc(ar ? f.titleAr : f.titleEn)} <small style="opacity:0.8">(${fs.pct}%)</small>
          </button>`;
        }).join('')}</div>
      </div>

      <div class="card ac-rm-hero">
        <div class="card-header">
          <div>
            <h3>${esc(fld.emoji)} ${esc(ar ? fld.titleAr : fld.titleEn)}</h3>
            <small class="subtitle">${st.doneSteps}/${st.totalSteps} ${ar ? 'خطوة مكتملة' : 'steps'} • ${st.doneHours}/${st.totalHours} ${ar ? 'ساعة' : 'hrs'} • ${ar ? `متبقي ${st.remHours} ساعة` : `${st.remHours}h left`}</small>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
            <span class="tag-emerald">${st.pct}%</span>
            ${fld.roadmapUrl ? `<a class="btn btn-soft btn-sm" href="${safeUrl(fld.roadmapUrl)}" target="_blank" rel="noopener">roadmap.sh ↗</a>` : ''}
            <a class="btn btn-ghost btn-sm" href="${ytFreshUrl(fld.ytQuery || fld.titleEn)}" target="_blank" rel="noopener">▶️ ${ar ? 'أحدث كورسات' : 'Latest YT'}</a>
            ${isCustom ? `<button type="button" class="btn btn-danger-outline btn-sm" data-ac-del-field="${esc(fld.id)}">🗑</button>` : ''}
          </div>
        </div>
        <div class="progress-bar" style="height:12px"><div class="progress-fill fill-emerald" style="width:${st.pct}%"></div></div>
        <div class="ac-rm-eta" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-top:10px">
          <small class="subtitle">⏳ ${ar ? `على وتيرة 1.5 ساعة/يوم: تخلص خلال ~${Math.max(1, Math.ceil(st.remHours / 1.5))} يوم (${new Date(Date.now() + Math.max(1, Math.ceil(st.remHours / 1.5)) * 86400000).toLocaleDateString('ar-EG')})` : `At 1.5h/day: finish in ~${Math.max(1, Math.ceil(st.remHours / 1.5))} days`}</small>
          <button type="button" class="btn btn-soft btn-sm" data-ng-cert="${esc(ar ? fld.titleAr : fld.titleEn)}|${st.pct}|${st.doneHours}">📜 ${ar ? 'شهادة الإنجاز PNG' : 'Certificate PNG'}</button>
        </div>
      </div>

      <div class="ac-levels-stack">${(fld.levels || []).map((lv, idx) => {
        const lTotal = (lv.steps || []).length;
        const lDone = (lv.steps || []).filter((x) => ac.completedSteps[x.id]).length;
        const lPct = lTotal ? Math.round((lDone / lTotal) * 100) : 0;
        return `<div class="card ac-level-card">
          <div class="card-header">
            <div>
              <span class="pill-soft">Level ${lv.level || idx + 1}</span>
              <h4 style="margin-top:5px">${esc(ar ? lv.titleAr : lv.titleEn)}</h4>
            </div>
            <span class="tag-emerald">${lDone}/${lTotal} (${lPct}%)</span>
          </div>
          <div class="progress-bar" style="margin-bottom:10px"><div class="progress-fill fill-indigo" style="width:${lPct}%"></div></div>
          <div class="list-stack">${(lv.steps || []).map((step) => {
            const done = Boolean(ac.completedSteps[step.id]);
            const note = ac.stepNotes[step.id] || '';
            return `<div class="ac-step-row ${done ? 'done' : ''}">
              <button type="button" class="task-check ${done ? 'checked' : ''}" data-ac-step="${esc(step.id)}">${done ? '✓' : ''}</button>
              <div class="task-body">
                <div class="task-title">${esc(step.title)}</div>
                <div class="task-meta">
                  <span>⏱ ${step.hours || 0}h</span>
                  ${step.url ? `<a href="${safeUrl(step.url)}" target="_blank" rel="noopener" class="link-btn" style="font-size:0.78rem">${ar ? 'المصدر / الكورس ↗' : 'Course Link ↗'}</a>` : ''}
                  ${done ? `<span>✅ ${esc(ac.completedSteps[step.id])}</span>` : ''}
                </div>
                <input type="text" class="ac-step-note" data-ac-note="${esc(step.id)}" value="${esc(note)}" placeholder="${ar ? 'ملاحظتك أو رابط درسك هنا...' : 'Add note or lesson link...'}" />
              </div>
              <button type="button" class="btn btn-ghost btn-sm" data-ac-totask="${esc(step.title)}" title="${ar ? 'أضف لمهام اليوم' : 'Add to Tasks'}">+✓</button>
              ${step._custom ? `<button type="button" class="row-del" data-ac-del-step="${esc(step.id)}" title="${ar ? 'حذف الخطوة' : 'Delete step'}">🗑</button>` : ''}
            </div>`;
          }).join('')}</div>
          <form class="inline-form ac-add-step-form" data-field-id="${esc(fld.id)}" data-lv-idx="${idx}" style="grid-template-columns:1.4fr 1fr 70px auto;margin-top:10px;margin-bottom:0">
            <input type="text" placeholder="${ar ? 'أضف خطوة/كورس لهذا المستوى...' : 'Add step/course...'}" required />
            <input type="url" placeholder="https://youtube.com/..." />
            <input type="number" min="1" value="5" title="Hours" />
            <button type="submit" class="btn btn-soft btn-sm">+</button>
          </form>
        </div>`;
      }).join('')}</div>`;
  }

  // Tab 3: Saved Courses & My Learning Tracker
  function renderSaved(wrap, state, ac, fields, ar) {
    wrap.innerHTML = `
      <div class="card">
        <h3>➕ ${ar ? 'أضف أي كورس خارجي لقائمتك (YouTube / Udemy / Coursera)' : 'Add Custom Course'}</h3>
        <form id="ac-custom-course-form" class="expense-form">
          <div class="form-row-2">
            <input type="text" id="ac-cc-title" placeholder="${ar ? 'اسم الكورس' : 'Course title'}" required />
            <input type="text" id="ac-cc-plat" placeholder="${ar ? 'المنصة (YouTube / Udemy...)' : 'Platform'}" value="YouTube" />
          </div>
          <div class="form-row-2">
            <input type="url" id="ac-cc-url" placeholder="https://..." required />
            <button type="submit" class="btn btn-primary btn-sm">+ ${ar ? 'حفظ في قائمتي' : 'Save Course'}</button>
          </div>
        </form>
      </div>
      <div class="card">
        <div class="card-header">
          <h3>★ ${ar ? 'كورساتي المحفوظة وقيد الدراسة' : 'My Saved Courses'}</h3>
          <span class="tag-emerald">${ac.savedCourses.length}</span>
        </div>
        <div class="list-stack">${ac.savedCourses.map((c) => `
          <div class="bill-row">
            <div>
              <a href="${safeUrl(c.url)}" target="_blank" rel="noopener" style="color:inherit;text-decoration:none"><strong>${esc(c.title)} ↗</strong></a>
              <div class="subtitle" style="font-size:0.76rem">${esc(c.platform || '')}</div>
            </div>
            <div style="display:flex;gap:6px;align-items:center">
              <select data-ac-status="${esc(c.id)}" style="width:auto;padding:4px 8px;font-size:0.8rem">
                <option value="want" ${c.status === 'want' ? 'selected' : ''}>${ar ? 'لاحقاً' : 'Saved'}</option>
                <option value="learning" ${c.status === 'learning' ? 'selected' : ''}>${ar ? 'أدرسه الآن' : 'In Progress'}</option>
                <option value="done" ${c.status === 'done' ? 'selected' : ''}>${ar ? 'مكتمل ✅' : 'Done ✅'}</option>
              </select>
              <button type="button" class="row-del" data-ac-del-saved="${esc(c.id)}">🗑</button>
            </div>
          </div>`).join('') || `<div class="empty-state" style="padding:12px">${ar ? 'احفظ أي كورس من تبويب الترشيحات عشان يظهر هنا.' : 'Bookmark courses from Discover tab.'}</div>`}
        </div>
      </div>`;
  }

  // Tab 4: Auto-Update Settings & All Global Learning Platforms
  function renderLiveTab(wrap, state, ac, fields, ar) {
    wrap.innerHTML = `
      <div class="card">
        <div class="card-header">
          <h3>🔄 ${ar ? 'نظام التحديث التلقائي للكورسات والـ Roadmaps' : 'Auto-Update Catalog Engine'}</h3>
          <span class="tag-emerald">v${esc(catalog.version || 'local')}</span>
        </div>
        <p class="subtitle" style="margin-bottom:10px">
          ${ar ? 'يتم تحديث الكتالوج تلقائياً كل 6 ساعات من ملف ' : 'Auto-syncs every 6 hours from '}<code>courses-catalog.json</code>${ar ? ' على GitHub Pages (أو أي رابط JSON مخصص تضعه بالأسفل) — يعني أي كورس جديد يتضاف يوصل لكل المستخدمين فوراً!' : ' (or your custom remote JSON URL).'}
        </p>
        <div class="mini-stats" style="margin-bottom:12px">
          <div class="mini-stat"><span class="mini-stat-label">${ar ? 'عدد المجالات' : 'Fields'}</span><strong>${fields.length}</strong></div>
          <div class="mini-stat"><span class="mini-stat-label">${ar ? 'عدد الكورسات' : 'Courses'}</span><strong>${(catalog.courses || []).length}</strong></div>
          <div class="mini-stat"><span class="mini-stat-label">${ar ? 'آخر فحص' : 'Last Check'}</span><strong>${ac.lastSyncAt ? new Date(ac.lastSyncAt).toLocaleTimeString(ar ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit' }) : '—'}</strong></div>
        </div>
        <label class="toggle-row" style="margin-bottom:10px">
          <input type="checkbox" id="ac-auto-sync" ${ac.autoSync ? 'checked' : ''} />
          <span>${ar ? 'تفعيل التحديث التلقائي عند فتح التطبيق' : 'Auto-update on app open'}</span>
        </label>
        <form id="ac-url-form" class="inline-form" style="grid-template-columns:1fr auto">
          <input type="url" id="ac-custom-url" value="${esc(ac.catalogUrl || '')}" placeholder="${ar ? 'اختياري: رابط courses-catalog.json خارجي على GitHub' : 'Optional custom remote JSON URL'}" />
          <button type="submit" class="btn btn-primary btn-sm">${ar ? 'حفظ وتحديث 🔄' : 'Save & Sync'}</button>
        </form>
        ${lastFetchInfo ? `<p class="subtitle" style="margin-top:8px">${esc(lastFetchInfo)}</p>` : ''}
      </div>

      <div class="card">
        <h3>🌐 ${ar ? 'دليل أفضل منصات الكورسات في العالم' : 'Global Learning Platforms Directory'}</h3>
        <div class="ac-plat-grid">${(catalog.platforms || []).map((p) => `
          <a class="sky-brief-pill" href="${safeUrl(p.url)}" target="_blank" rel="noopener" style="text-decoration:none">
            <span class="sky-bp-ico">${esc(p.emoji)}</span>
            <div><strong>${esc(p.name)} ↗</strong><small>${esc(p.noteAr || '')}</small></div>
          </a>`).join('')}
        </div>
      </div>`;
  }

  // ---------- Event Binding ----------
  function bindEvents(ctx) {
    const { getState, save, toast, ar, onAddTask, onAwardGold } = ctx;
    const rerender = () => renderView({ state: getState(), ar: ar() });

    document.addEventListener('click', async (e) => {
      const tab = e.target.closest('[data-ac-tab]');
      if (tab) { activeTab = tab.dataset.acTab; rerender(); return; }

      const st = getState(), ac = ensureAcademyState(st);

      if (e.target.closest('#ac-show-all-fields')) {
        ac.interests = []; save(); rerender(); return;
      }
      const intBtn = e.target.closest('[data-ac-interest]');
      if (intBtn) {
        const fid = intBtn.dataset.acInterest;
        ac.interests = ac.interests.includes(fid) ? ac.interests.filter((x) => x !== fid) : [...ac.interests, fid];
        save(); rerender(); return;
      }
      const fldBtn = e.target.closest('[data-ac-field]');
      if (fldBtn) { activeFieldId = fldBtn.dataset.acField; rerender(); return; }

      const delFld = e.target.closest('[data-ac-del-field]');
      if (delFld) {
        ac.customFields = ac.customFields.filter((x) => x.id !== delFld.dataset.acDelField);
        save(); rerender(); return;
      }
      if (e.target.closest('#ac-toggle-custom-rm')) {
        document.getElementById('ac-custom-rm-form')?.classList.toggle('hidden'); return;
      }
      const stepBtn = e.target.closest('[data-ac-step]');
      if (stepBtn) {
        const sid = stepBtn.dataset.acStep;
        if (ac.completedSteps[sid]) delete ac.completedSteps[sid];
        else {
          ac.completedSteps[sid] = todayISO();
          if (onAwardGold) onAwardGold(15);
          toast(ar() ? '🎓 خطوة رائعة! (+15 🪙)' : '🎓 Step completed! (+15 🪙)');
        }
        save(); rerender(); return;
      }
      const saveBtn = e.target.closest('[data-ac-save]');
      if (saveBtn) {
        const cid = saveBtn.dataset.acSave;
        const c = (catalog.courses || []).find((x) => x.id === cid);
        if (c) {
          if (ac.savedCourses.some((x) => x.id === cid)) ac.savedCourses = ac.savedCourses.filter((x) => x.id !== cid);
          else { ac.savedCourses.unshift({ id: c.id, title: c.title, platform: c.platform, url: c.url, status: 'want', field: c.field }); toast(ar() ? '★ تم الحفظ في قائمتك' : '★ Saved'); }
          save(); rerender();
        }
        return;
      }
      const delStep = e.target.closest('[data-ac-del-step]');
      if (delStep) {
        const sid = delStep.dataset.acDelStep;
        Object.keys(ac.customSteps || {}).forEach((k) => {
          ac.customSteps[k] = (ac.customSteps[k] || []).filter((x) => x.id !== sid);
        });
        (ac.customFields || []).forEach((cf) => {
          (cf.levels || []).forEach((lv) => { lv.steps = (lv.steps || []).filter((x) => x.id !== sid); });
        });
        delete ac.completedSteps[sid];
        delete ac.stepNotes[sid];
        save(); rerender(); return;
      }
      const delSaved = e.target.closest('[data-ac-del-saved]');
      if (delSaved) { ac.savedCourses = ac.savedCourses.filter((x) => x.id !== delSaved.dataset.acDelSaved); save(); rerender(); return; }

      const toTask = e.target.closest('[data-ac-totask]');
      if (toTask && onAddTask) {
        onAddTask(toTask.dataset.acTotask);
        toast(ar() ? '✓ أُضيف لمهام اليوم!' : '✓ Added to Tasks!'); return;
      }
      if (e.target.closest('#ac-refresh-now')) {
        await syncCatalog(st, true, toast, ar()); save(); rerender(); return;
      }
      const liveBtn = e.target.closest('#ac-fetch-live');
      if (liveBtn) {
        await fetchLiveArticles(liveBtn.dataset.tag || 'webdev', ar()); rerender(); return;
      }
    });

    document.addEventListener('submit', async (e) => {
      const f = e.target; if (!f) return;
      const st = getState(), ac = ensureAcademyState(st);

      if (f.id === 'ac-custom-rm-form') {
        e.preventDefault();
        const title = document.getElementById('ac-crm-title').value.trim();
        const emoji = document.getElementById('ac-crm-emoji').value.trim() || '🚀';
        if (!title) return;
        const id = 'cf_' + uid();
        ac.customFields.push({
          id, emoji, titleAr: title, titleEn: title, roadmapUrl: '', devtoTag: 'learning', ytQuery: title + ' course',
          levels: [
            { level: 1, titleAr: 'المستوى 1: التأسيس', titleEn: 'Level 1: Foundations', steps: [] },
            { level: 2, titleAr: 'المستوى 2: التطبيق', titleEn: 'Level 2: Practice', steps: [] },
            { level: 3, titleAr: 'المستوى 3: الاحتراف', titleEn: 'Level 3: Mastery', steps: [] },
          ],
        });
        activeFieldId = id; save(); rerender();
        toast(ar() ? '🗺️ تم إنشاء مسارك المخصص!' : '🗺️ Custom roadmap created!');
      } else if (f.classList && f.classList.contains('ac-add-step-form')) {
        e.preventDefault();
        const fid = f.dataset.fieldId, lvIdx = Number(f.dataset.lvIdx);
        const inp = f.querySelector('input[type="text"]');
        const urlInp = f.querySelector('input[type="url"]');
        const hrInp = f.querySelector('input[type="number"]');
        const fld = allFields(st).find((x) => x.id === fid);
        if (fld && fld.levels[lvIdx] && inp && inp.value.trim()) {
          // If adding to a built-in field, clone into customSteps? Mutate catalog in memory and mirror into customFields if built-in
          const targetInCustom = ac.customFields.find((x) => x.id === fid);
          const stepObj = { id: 'cs_' + uid(), title: inp.value.trim(), hours: Math.max(1, Number(hrInp.value) || 5), url: urlInp ? urlInp.value.trim() : '' };
          if (targetInCustom) targetInCustom.levels[lvIdx].steps.push(stepObj);
          else {
            const key = `${fid}:${lvIdx}`;
            ac.customSteps[key] = ac.customSteps[key] || [];
            ac.customSteps[key].push(stepObj);
          }
          save(); rerender();
        }
      } else if (f.id === 'ac-custom-course-form') {
        e.preventDefault();
        ac.savedCourses.unshift({
          id: 'uc_' + uid(),
          title: document.getElementById('ac-cc-title').value.trim(),
          platform: document.getElementById('ac-cc-plat').value.trim() || 'Web',
          url: document.getElementById('ac-cc-url').value.trim(),
          status: 'want',
        });
        save(); rerender(); toast(ar() ? '★ تمت إضافة الكورس' : '★ Course added');
      } else if (f.id === 'ac-url-form') {
        e.preventDefault();
        ac.catalogUrl = document.getElementById('ac-custom-url').value.trim();
        save();
        await syncCatalog(st, true, toast, ar()); save(); rerender();
      }
    });

    document.addEventListener('change', (e) => {
      const t = e.target; if (!t) return;
      const st = getState(), ac = ensureAcademyState(st);
      if (t.id === 'ac-lang') { filterLang = t.value; rerender(); }
      else if (t.id === 'ac-level') { filterLevel = t.value; rerender(); }
      else if (t.id === 'ac-free') { filterFree = t.checked; rerender(); }
      else if (t.id === 'ac-auto-sync') { ac.autoSync = t.checked; save(); }
      else if (t.dataset && t.dataset.acStatus) {
        const c = ac.savedCourses.find((x) => x.id === t.dataset.acStatus);
        if (c) {
          const wasDone = c.status === 'done';
          c.status = t.value;
          if (!wasDone && t.value === 'done' && onAwardGold) { onAwardGold(25); toast(ar() ? '🎉 مبروك إنهاء الكورس! (+25 🪙)' : '🎉 Course completed! (+25 🪙)'); }
          save();
        }
      } else if (t.dataset && t.dataset.acNote) {
        ac.stepNotes[t.dataset.acNote] = t.value; save();
      }
    });

    document.addEventListener('input', (e) => {
      if (e.target && e.target.id === 'ac-search') {
        const pos = e.target.selectionStart || 0;
        searchQ = e.target.value;
        rerender();
        const inp = document.getElementById('ac-search');
        if (inp) { inp.focus(); try { inp.setSelectionRange(pos, pos); } catch {} }
      }
    });
  }

  return { ensureAcademyState, syncCatalog, renderView, bindEvents, setTab: (t) => { activeTab = t; } };
})();
