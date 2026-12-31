/* NextGen Module (v25 — Roadmap Batch 1) for Step to Grow (Qadam / قَدَم):
 * Implements approved roadmap items:
 * #2  Arabic Font Picker (System / Cairo / Tajawal / IBM Plex Arabic / Readex Pro)
 * #6  Overview Card Organizer (show/hide & reorder overview sections)
 * #25 Task Subtasks (inline checkable sub-items per task with progress bar)
 * #50 Ambient Audio Mixer (Rain + Brown/Warm + Wind + White Noise layered Web Audio)
 * #74 Academy Finish-Date Estimator (hours/day -> target completion date)
 * #79 Roadmap PNG Completion Certificate Generator
 * #109 Auto-Plan My Day around Prayer Times
 * #120 "What's New?" Changelog Modal
 */
window.STG_NEXT = (() => {
  'use strict';

  const APP_VERSION = 'latest';
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  const FONTS = [
    { id: 'system', label: 'الافتراضي (System)', family: '"Segoe UI", "Tahoma", "Noto Sans Arabic", system-ui, sans-serif' },
    { id: 'cairo', label: 'Cairo', family: '"Cairo", "Segoe UI", system-ui, sans-serif' },
    { id: 'tajawal', label: 'Tajawal', family: '"Tajawal", "Segoe UI", system-ui, sans-serif' },
    { id: 'ibm', label: 'IBM Plex Sans Arabic', family: '"IBM Plex Sans Arabic", "Segoe UI", system-ui, sans-serif' },
    { id: 'readex', label: 'Readex Pro', family: '"Readex Pro", "Segoe UI", system-ui, sans-serif' },
  ];

  const OV_CARDS = [
    { id: 'ov-sky-briefing', ar: 'إحاطة الصباح (Pro)', en: 'Morning Briefing' },
    { id: 'ov-v2-strip', ar: 'لوحة التحكم (التركيز والطاقة والصحة)', en: 'Control Strip (Focus & Energy)' },
    { id: 'ov-turbo-card', ar: 'أهم 3 مهام + مؤشر الأداء', en: 'Top 3 MIT & Sparkline' },
    { id: 'ov-rings-card', ar: 'حلقات يومك', en: 'Day Rings' },
    { id: 'ov-coach-card', ar: 'خطة اليوم الذهبية (Coach)', en: 'Smart Coach' },
    { id: 'ov-twoweek-card', ar: 'مقارنة الأسبوعين', en: 'Two-Week Compare' },
  ];

  const CHANGELOG = [
    { v: 'الأحدث', date: '2026-12-31', items: [
      '⚡ محرّك الإنتاجية الذكي: أولوية "حرج" (Critical) + نافذة تفاصيل المهمة الكاملة (وصف، بداية/نهاية، مدة مقدّرة وفعلية، ملاحظات)',
      '🗓️ طرق عرض جديدة للمهام: عرض التقويم الشهري + عرض الأولوية + تحليلات الإنتاجية (بيانات حقيقية 100%)',
      '🧠 المخطط اليومي الذكي: كتل زمنية بوقت بداية ونهاية + عرض أسبوعي + اقتراح خطة ذكية مع اعتماد أو رفض',
      '🔗 ربط ثنائي حقيقي بين المهام والجدول الزمني (بدون تكرار المهام — إنهاء أي منهما يحدّث الآخر تلقائياً)',
    ] },
    { v: 'تحسينات الواجهة والوصول', date: '2026-12-31', items: [
      '🧭 كروت الصفحة الرئيسية أصبحت كلها تفاعلية وتفتح قسمها مباشرة (مهام، عادات، مصاريف، ادخار)',
      '📅 بطاقة "الجدول القادم اليوم" في الرئيسية من بياناتك الحقيقية بدون أي أرقام وهمية',
      '✅ مؤشر لون جانبي لأولوية المهام + رسائل فراغ واضحة ومشجعة',
      '🕒 تطوير الجدول اليومي: تنقل بين الأيام + زر "الآن" + تمييز الساعة الحالية والمنقضية + عدّاد الساعات المخططة',
      '♿ تحسين إمكانية الوصول (Skip Link، aria-current، أهداف لمس مريحة، ودعم شاشات 320px)',
    ] },
    { v: 'الهوية البصرية الجديدة', date: '2026-12-31', items: [
      '🎨 هوية بصرية هادئة ومتناسقة (#0B0F19 • #151B2B • #35C9A5 • #A78BFA • #F5C451) + ثيم Midnight الجديد',
      '🖌️ منتقي اللون الرئيسي (Accent Color) من الإعدادات لتخصيص التطبيق بالكامل',
      '🗓️ عرض التاريخ الميلادي والهجري معاً في الترويسة',
      '🎯 شريط التحكم اليومي في الرئيسية: تركيز اليوم، الطاقة (1–5)، ساعات التعلّم، مؤشر الصحة، واختصارات سريعة',
      '📋 نافذة ملخص اليوم (ماذا أنجزت؟ ساعات التركيز والمذاكرة؟ العادات؟ المهام المتبقية؟) مع زر النسخ',
    ] },
    { v: 'تطوير الواجهة', date: '2026-12-28', items: [
      '✨ تطوير الواجهة بالكامل بأسلوب Bento Grid وLinear/Things 3/Monarch Money',
      '📱 نوافذ Bottom Sheet حديثة في الموبايل مع مقبض سحب وحركة انسيابية',
      '🧊 شريط تنقل سفلي زجاجي عائم (Floating Glass Pill) + مؤشر نشط متوهّج',
      '🔢 أرقام Tabular متناسقة لا تهتز في المؤقتات والماليات + تفاعلات Checkbox ناعمة + Scrollbars أنيقة',
      '🛠️ إصلاح كامل لقائمة الموبايل الجانبية + شريط علوي قابل للسحب بسطر واحد',
    ] },
    { v: 'المحاور 11–20', date: '2026-12-28', items: [
      '💼 الفريلانس بلس: حاسبة سعر الساعة + سجل الساعات والفوترة + معرض الأعمال',
      '🧠 العقل الثاني بلس: اقرأ لاحقاً (Bookmarks) + صندوق الأفكار + مذكرات القرارات',
      '📚 مكتبتي الشخصية: متابع الكتب والصفحات + الهدف السنوي + خزنة الاقتباسات (+30 🪙)',
      '⏳ الصحة واللياقة بلس: الصيام المتقطع + جدول الأدوية + منحنى الوزن + جدول التمرين + الكارديو + الإطالات',
      '🌍 تبويب اللغات والسفر والعائلة: بنك الكلمات مع قلب البطاقة + قائمة الأمنيات + حقيبة السفر + صلة الرحم + الهدايا',
      '⚔️ تحديات RPG: مهمة جانبية يومية + قتال الزعيم (Boss Fight) + شجرة المهارات + ألقاب قابلة للفتح',
      '🟩 خريطة التزام 90 يوماً (GitHub Style) + المستشار الذكي الفوري + فاحص سلامة البيانات والمساحة',
    ] },
    { v: 'الصورة الشخصية والمحاور 6–10', date: '2026-12-28', items: [
      '📸 صورة الملف الشخصي (Avatar) مع قصّ دائري تلقائي وحفظ داخل IndexedDB',
      '🎛️ أنماط تركيز جاهزة (52/17, 90/20, 15/3, Flowtime) + مراقب التشتت + تقييم الجودة + اختيار بذرة الشجرة',
      '🧠 المراجعة المتباعدة (1-3-7-21-30 يوم) + التسليمات + قاموس المصطلحات + ملخصات فاينمان',
      '🧰 رادار المهارات SVG + خزنة الشهادات + متابع الدروس والتقييم + بنك أسئلة المقابلات',
      '💸 قواعد التصنيف التلقائي + مؤشر 50/30/20 + تحذير وتيرة الصرف + موزّع الراتب + Latte Factor',
      '💎 تبويب الثروة والاستثمار: محفظة الذهب/الفضة + العائد المركّب SVG + FIRE/Runway + الأسهم الحلال + الزكاة 2.5% + الضمانات',
    ] },
    { v: 'المذاكرة والتحليلات', date: '2026-12-27', items: [
      '🧪 اختبار سريع من البطاقات (Active Recall) + حاسبة الفاينال + عدّاد الغياب',
      '🧮 مؤشر BMI واحتياج الماء + التحاليل الطبية وضغط الدم + مؤقت قيلولة ذكية',
      '📊 مكتشف الارتباطات + مؤشر توازن الحياة + قواعد الأتمتة المحلية + لقطات استرجاع تلقائية',
      '✨ إزالة أرقام الإصدارات من الواجهة لمظهر أنظف وأكثر احترافية',
    ] },
    { v: 'الفريلانس واللياقة', date: '2026-12-27', items: [
      '💼 الفريلانس وMini CRM (العملاء، Pipeline، Win Rate %، فواتير HTML/PDF، وحاسبة صافي الربح بعد العمولات)',
      '🏋️ سجل الجيم والأوزان (Sets×Reps×Kg، Total Volume، كشف PR تلقائي +20 🪙، 1RM، ومؤقت راحة 60/90/120s)',
      '🥗 حاسبة TDEE/Macros + سجل الوجبات والبروتين + عدّاد الكافيين + دورات النوم (90 دقيقة)',
    ] },
    { v: 'الخصوصية والأمان', date: '2026-12-27', items: [
      '👁️ وضع الخصوصية لإخفاء الأرقام المالية بضغطة',
      '🖼️ حفظ الخلفيات داخل IndexedDB بدل حد الـ 5MB',
      '🕸️ خريطة روابط العقل الثاني Graph View SVG تفاعلية',
      '⏱️ مؤقت دائري حي على أيقونة المتصفح',
      '🎚️ ميكسر صوتيات محيطية بـ 7 قنوات بدون نت',
      '🔐 تشفير وفك تشفير النسخ الاحتياطية AES-GCM 256-bit',
      '⏳ كبسولة الزمن لكتابة رسائل لنفسك المستقبلية',
    ] },
    { v: 'الإيمانيات والمال', date: '2026-12-27', items: [
      '📖 ختمة القرآن التفاعلية (30 جزء) + اهتزاز السبحة (Haptic)',
      '🤲 قائمة دعواتي الشخصية + 🌿 أذكار متخصصة + وضع رمضان وقضاء الصيام',
      '👛 محافظ متعددة + تحويل بين الحسابات + أقساط + قائمة انتظار 72 ساعة',
      '🎓 توسيع الأكاديمية إلى 20 مجال (58 كورس)',
    ] },
    { v: 'الإنتاجية والواجهة', date: '2026-12-27', items: [
      '🧩 مهام فرعية (Subtasks) + مخطط اليوم التلقائي حول مواقيت الصلاة + خطوط عربية مخصصة',
      '⭐ أهم 3 مهام (MIT) + Sparkline + زر الإضافة السريعة العائم + ثيمات Liquid Glass',
      '🖼️ إصلاح ظهور الخلفية وراء Liquid Glass + فوتر Step to Grow ثنائي اللغة',
    ] },
  ];

  function ensureNextState(state) {
    state.nextgen = state.nextgen || {};
    const ng = state.nextgen;
    if (!ng.fontId) ng.fontId = 'system';
    if (!Array.isArray(ng.hiddenOvCards)) ng.hiddenOvCards = [];
    if (!ng.lastSeenVersion) ng.lastSeenVersion = '';
    if (typeof ng.studyHoursPerDay !== 'number') ng.studyHoursPerDay = 1;
    return ng;
  }

  // ---------- #2 Font Picker ----------
  function applyFont(state) {
    const ng = ensureNextState(state);
    const f = FONTS.find((x) => x.id === ng.fontId) || FONTS[0];
    document.body.style.fontFamily = f.family;
    // Dynamically inject Google Fonts stylesheet only if non-system font chosen & online
    if (f.id !== 'system' && navigator.onLine && !document.getElementById('stg-gfont-' + f.id)) {
      const link = document.createElement('link');
      link.id = 'stg-gfont-' + f.id;
      link.rel = 'stylesheet';
      const fam = f.id === 'ibm' ? 'IBM+Plex+Sans+Arabic:wght@400;600;700' : `${encodeURIComponent(f.label)}:wght@400;600;700;800`;
      link.href = `https://fonts.googleapis.com/css2?family=${fam}&display=swap`;
      document.head.appendChild(link);
    }
  }

  // ---------- #6 Overview Cards Organizer ----------
  function applyOverviewCardVisibility(state) {
    const ng = ensureNextState(state);
    OV_CARDS.forEach((c) => {
      const el = document.getElementById(c.id);
      if (el) el.style.display = ng.hiddenOvCards.includes(c.id) ? 'none' : '';
    });
  }

  function renderSettingsControls(state, ar) {
    const ng = ensureNextState(state);
    const fSel = document.getElementById('ng-font-select');
    if (fSel) {
      fSel.innerHTML = FONTS.map((f) => `<option value="${f.id}" ${ng.fontId === f.id ? 'selected' : ''}>${esc(f.label)}</option>`).join('');
    }
    const ovWrap = document.getElementById('ng-ov-toggles');
    if (ovWrap) {
      ovWrap.innerHTML = OV_CARDS.map((c) => `
        <label class="mod-toggle">
          <input type="checkbox" data-ng-ov="${c.id}" ${ng.hiddenOvCards.includes(c.id) ? '' : 'checked'} />
          <span>${esc(ar ? c.ar : c.en)}</span>
        </label>`).join('');
    }
  }

  // ---------- #25 Task Subtasks HTML (Upgraded with % bar & clear state) ----------
  const openSubtaskSet = new Set();
  function renderSubtaskArea(tk, ar) {
    const subs = Array.isArray(tk.subtasks) ? tk.subtasks : [];
    const done = subs.filter((s) => s.done).length;
    const isOpen = openSubtaskSet.has(tk.id);
    const pct = subs.length ? Math.round((done / subs.length) * 100) : 0;
    const allDone = subs.length > 0 && done === subs.length;
    const badge = `<button type="button" class="chip-btn ng-sub-toggle ${allDone ? 'active' : ''}" data-ng-subtoggle="${esc(tk.id)}" title="${ar ? 'عرض/إضافة مهام فرعية' : 'Subtasks'}">🧩 ${subs.length ? `${done}/${subs.length} (${pct}%)` : (ar ? '+ فرعية' : '+ sub')}</button>`;
    if (!isOpen) return { badge, panel: '' };
    const panel = `<div class="ng-sub-panel">
      ${subs.length ? `<div class="cat-bar-head" style="margin-bottom:4px"><small class="subtitle">${ar ? 'تقدّم المهام الفرعية:' : 'Subtasks progress:'}</small><small class="tag-emerald">${pct}%${allDone ? (ar ? ' • مكتملة 🎉' : ' • All done 🎉') : ''}</small></div><div class="progress-bar" style="height:6px;margin-bottom:8px"><div class="progress-fill fill-emerald" style="width:${pct}%"></div></div>` : ''}
      ${subs.map((s) => `<div class="ng-sub-row ${s.done ? 'done' : ''}">
        <button type="button" class="task-check sm ${s.done ? 'checked' : ''}" data-ng-subchk="${esc(tk.id)}|${esc(s.id)}" aria-label="Toggle subtask">${s.done ? '✓' : ''}</button>
        <span style="flex:1;${s.done ? 'text-decoration:line-through;opacity:0.6' : ''}">${esc(s.title)}</span>
        <button type="button" class="row-del" data-ng-subdel="${esc(tk.id)}|${esc(s.id)}" aria-label="Delete subtask">✕</button>
      </div>`).join('') || `<small class="subtitle" style="display:block;margin-bottom:6px">${ar ? 'لا توجد خطوات فرعية بعد — قسّم المهمة لخطوات صغيرة بالأسفل!' : 'No subtasks yet — break this task into small steps!'}</small>`}
      <form class="inline-form ng-sub-form" data-task-id="${esc(tk.id)}" style="grid-template-columns:1fr auto;margin:6px 0 0">
        <input type="text" placeholder="${ar ? 'اكتب خطوة فرعية واضغط Enter...' : 'Add subtask & press Enter...'}" style="padding:6px 10px;font-size:0.82rem" required />
        <button type="submit" class="btn btn-primary btn-sm">+ ${ar ? 'إضافة' : 'Add'}</button>
      </form>
    </div>`;
    return { badge, panel };
  }

  // ---------- #50 Ambient Audio Mixer (Pure Web Audio API) ----------
  const mixer = { ctx: null, channels: {} };
  function ensureAudioCtx() {
    if (!mixer.ctx) mixer.ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (mixer.ctx.state === 'suspended') mixer.ctx.resume().catch(() => {});
    return mixer.ctx;
  }
  function createNoiseBuffer(ctx, kind) {
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === 'brown' || kind === 'ocean') { last = (last + 0.02 * w) / 1.02; data[i] = last * 3.2; }
      else if (kind === 'rain' || kind === 'forest') { last = (last + 0.08 * w) / 1.08; data[i] = last * 1.6; }
      else if (kind === 'fire') { last = (last + 0.04 * w) / 1.04; data[i] = (last * 2.4) + (Math.random() > 0.998 ? (Math.random() * 0.9) : 0); }
      else data[i] = w * 0.35;
    }
    return buf;
  }
  function setMixerLevel(kind, vol) {
    const v = Math.max(0, Math.min(1, Number(vol) || 0));
    if (v <= 0.01) {
      if (mixer.channels[kind]) {
        try { mixer.channels[kind].src.stop(); } catch {}
        delete mixer.channels[kind];
      }
      return;
    }
    try {
      const ctx = ensureAudioCtx();
      if (!mixer.channels[kind]) {
        const src = ctx.createBufferSource();
        src.buffer = createNoiseBuffer(ctx, kind);
        src.loop = true;
        const filter = ctx.createBiquadFilter();
        if (kind === 'wind') { filter.type = 'bandpass'; filter.frequency.value = 380; filter.Q.value = 1.6; }
        else if (kind === 'ocean') { filter.type = 'lowpass'; filter.frequency.value = 600; }
        else if (kind === 'fire') { filter.type = 'lowpass'; filter.frequency.value = 950; }
        else if (kind === 'forest') { filter.type = 'bandpass'; filter.frequency.value = 1200; filter.Q.value = 0.8; }
        else if (kind === 'rain') { filter.type = 'lowpass'; filter.frequency.value = 1800; }
        else if (kind === 'brown') { filter.type = 'lowpass'; filter.frequency.value = 420; }
        else { filter.type = 'highpass'; filter.frequency.value = 600; }
        const gain = ctx.createGain();
        gain.gain.value = v * 0.35;
        src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
        src.start();
        mixer.channels[kind] = { src, gain };
      } else {
        mixer.channels[kind].gain.gain.value = v * 0.35;
      }
    } catch {}
  }
  function stopAllMixer() {
    Object.keys(mixer.channels).forEach((k) => setMixerLevel(k, 0));
    document.querySelectorAll('[data-ng-mix]').forEach((inp) => { inp.value = '0'; });
  }

  // ---------- #109 Auto-Plan My Day around Prayer Times ----------
  function autoPlanDay(state, dateIso, timings, ar) {
    const active = (state.tasks || []).filter((t) => !t.done);
    if (!active.length) return 0;
    const rank = { high: 1, medium: 2, low: 3 };
    active.sort((a, b) => (rank[a.priority] || 2) - (rank[b.priority] || 2));
    // Mark prayer hours so tasks never collide with prayer times!
    const busyHours = new Set();
    if (timings) {
      ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].forEach((k) => {
        const hh = parseInt(String(timings[k] || '').split(':')[0], 10);
        if (!Number.isNaN(hh)) busyHours.add(hh);
      });
    }
    state.schedule = state.schedule || {};
    state.schedule[dateIso] = state.schedule[dateIso] || {};
    const dayObj = state.schedule[dateIso];
    if (timings) {
      [['Fajr', ar ? '🕌 صلاة الفجر' : '🕌 Fajr'], ['Dhuhr', ar ? '🕌 صلاة الظهر' : '🕌 Dhuhr'], ['Asr', ar ? '🕌 صلاة العصر' : '🕌 Asr'], ['Maghrib', ar ? '🕌 صلاة المغرب' : '🕌 Maghrib'], ['Isha', ar ? '🕌 صلاة العشاء' : '🕌 Isha']].forEach(([k, lbl]) => {
        const hh = parseInt(String(timings[k] || '').split(':')[0], 10);
        if (!Number.isNaN(hh) && hh >= 6 && hh <= 23 && !dayObj[hh]) dayObj[hh] = lbl;
      });
    }
    let idx = 0, placed = 0;
    for (let h = 8; h <= 22 && idx < active.length; h++) {
      if (busyHours.has(h) || dayObj[h]) continue;
      dayObj[h] = `✓ ${active[idx].title}`;
      idx++; placed++;
    }
    return placed;
  }

  // ---------- #79 PNG Roadmap Certificate Generator ----------
  function downloadRoadmapCertificate(userName, fieldTitle, pct, hoursDone) {
    const c = document.createElement('canvas');
    c.width = 1200; c.height = 760;
    const g = c.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 1200, 760);
    grad.addColorStop(0, '#0f172a'); grad.addColorStop(0.55, '#312e81'); grad.addColorStop(1, '#0f766e');
    g.fillStyle = grad; g.fillRect(0, 0, 1200, 760);
    g.strokeStyle = 'rgba(251, 191, 36, 0.85)'; g.lineWidth = 10; g.strokeRect(36, 36, 1128, 688);
    g.strokeStyle = 'rgba(255, 255, 255, 0.25)'; g.lineWidth = 2; g.strokeRect(56, 56, 1088, 648);
    g.fillStyle = '#fbbf24'; g.font = 'bold 28px system-ui, sans-serif'; g.textAlign = 'center';
    g.fillText('STEP TO GROW • قَدَم', 600, 140);
    g.fillStyle = '#f8fafc'; g.font = 'bold 54px system-ui, sans-serif';
    g.fillText('Certificate of Mastery', 600, 230);
    g.fillStyle = '#cbd5e1'; g.font = '26px system-ui, sans-serif';
    g.fillText('Awarded to', 600, 310);
    g.fillStyle = '#34d399'; g.font = 'bold 58px system-ui, sans-serif';
    g.fillText(String(userName || 'Champion'), 600, 385);
    g.fillStyle = '#e2e8f0'; g.font = '28px system-ui, sans-serif';
    g.fillText(`${fieldTitle} — ${pct}% (${hoursDone} hrs)`, 600, 465);
    g.fillStyle = '#94a3b8'; g.font = '22px system-ui, sans-serif';
    g.fillText(new Date().toISOString().slice(0, 10), 600, 560);
    g.fillStyle = '#fbbf24'; g.font = 'bold 26px system-ui, sans-serif';
    g.fillText('🏆 Keep Growing Every Day', 600, 625);
    const a = document.createElement('a');
    a.download = `step-to-grow-certificate-${Date.now()}.png`;
    a.href = c.toDataURL('image/png');
    a.click();
  }

  // ---------- #120 Changelog Modal ----------
  function openChangelog() {
    const body = document.getElementById('ng-changelog-body');
    if (body) {
      body.innerHTML = CHANGELOG.map((r) => `
        <div class="ng-cl-block">
          <div class="cat-bar-head"><span class="tag-emerald">${esc(r.v)}</span><small class="subtitle">${esc(r.date)}</small></div>
          <ul style="margin:6px 0 0;padding-inline-start:18px;font-size:0.86rem;line-height:1.7">${r.items.map((it) => `<li>${esc(it)}</li>`).join('')}</ul>
        </div>`).join('');
    }
    document.getElementById('changelog-modal')?.classList.remove('hidden');
  }

  // ---------- Bind Events ----------
  function bindEvents(ctx) {
    const { getState, save, renderAll, toast, ar, getTimings, getScheduleDate, renderSchedule } = ctx;

    document.getElementById('btn-close-changelog')?.addEventListener('click', () => document.getElementById('changelog-modal')?.classList.add('hidden'));
    document.getElementById('btn-open-changelog')?.addEventListener('click', openChangelog);

    document.getElementById('btn-auto-plan-day')?.addEventListener('click', () => {
      const st = getState();
      const dt = getScheduleDate();
      const count = autoPlanDay(st, dt, getTimings(), ar());
      save(); renderSchedule();
      toast(count > 0 ? (ar() ? `🪄 تم ترتيب ${count} مهام تلقائياً حول مواقيت الصلاة!` : `🪄 Auto-planned ${count} tasks around prayer times!`) : (ar() ? 'لا توجد مهام نشطة أو كل الساعات ممتلئة.' : 'No active tasks or open hours.'));
    });

    document.getElementById('ng-mix-stop')?.addEventListener('click', stopAllMixer);
    document.addEventListener('input', (e) => {
      if (e.target && e.target.dataset && e.target.dataset.ngMix) {
        setMixerLevel(e.target.dataset.ngMix, e.target.value);
      }
    });

    document.addEventListener('change', (e) => {
      const t = e.target; if (!t) return;
      const st = getState(), ng = ensureNextState(st);
      if (t.id === 'ng-font-select') {
        ng.fontId = t.value; applyFont(st); save();
      } else if (t.dataset && t.dataset.ngOv) {
        const cid = t.dataset.ngOv;
        ng.hiddenOvCards = t.checked ? ng.hiddenOvCards.filter((x) => x !== cid) : [...new Set([...ng.hiddenOvCards, cid])];
        applyOverviewCardVisibility(st); save();
      }
    });

    document.addEventListener('click', (e) => {
      const st = getState();
      const tg = e.target.closest('[data-ng-subtoggle]');
      if (tg) {
        const id = tg.dataset.ngSubtoggle;
        if (openSubtaskSet.has(id)) openSubtaskSet.delete(id); else openSubtaskSet.add(id);
        renderAll(); return;
      }
      const chk = e.target.closest('[data-ng-subchk]');
      if (chk) {
        const [tid, sid] = chk.dataset.ngSubchk.split('|');
        const tk = (st.tasks || []).find((x) => x.id === tid);
        const sub = tk && (tk.subtasks || []).find((x) => x.id === sid);
        if (sub) { sub.done = !sub.done; save(); renderAll(); }
        return;
      }
      const del = e.target.closest('[data-ng-subdel]');
      if (del) {
        const [tid, sid] = del.dataset.ngSubdel.split('|');
        const tk = (st.tasks || []).find((x) => x.id === tid);
        if (tk) { tk.subtasks = (tk.subtasks || []).filter((x) => x.id !== sid); save(); renderAll(); }
        return;
      }
      const cert = e.target.closest('[data-ng-cert]');
      if (cert) {
        const [title, pct, hrs] = cert.dataset.ngCert.split('|');
        downloadRoadmapCertificate(st.settings.userName || 'Champion', title, pct, hrs);
        toast(ar() ? '📜 تم تنزيل شهادة الإنجاز PNG!' : '📜 Certificate PNG downloaded!');
      }
    });

    document.addEventListener('submit', (e) => {
      const f = e.target;
      if (f && f.classList && f.classList.contains('ng-sub-form')) {
        e.preventDefault();
        const tid = f.dataset.taskId;
        const inp = f.querySelector('input[type="text"]');
        const txt = inp ? inp.value.trim() : '';
        if (!txt) return;
        const st = getState();
        const tk = (st.tasks || []).find((x) => x.id === tid);
        if (tk) {
          tk.subtasks = Array.isArray(tk.subtasks) ? tk.subtasks : [];
          tk.subtasks.push({ id: uid(), title: txt, done: false });
          save(); renderAll();
        }
      }
    });
  }

  return {
    APP_VERSION, ensureNextState, applyFont, applyOverviewCardVisibility,
    renderSettingsControls, renderSubtaskArea, stopAllMixer,
    autoPlanDay, downloadRoadmapCertificate, openChangelog, bindEvents,
  };
})();
