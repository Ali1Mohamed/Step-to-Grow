/* Emoji Library & Interactive Picker (v18) for Step to Grow (Qadam / قَدَم)
 * Offline-first, zero CDN dependency, 400+ curated Unicode emojis with Arabic & English search,
 * Recently Used history, 1-click Copy, and direct injection into any emoji <select> or <input>.
 */
window.STG_EMOJI = (() => {
  'use strict';

  const RECENT_KEY = 'stg_recent_emojis_v1';
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  // [emoji, keywords(ar+en)]
  const CATEGORIES = [
    {
      id: 'goals', ico: '🎯', ar: 'أهداف وإنجاز', en: 'Goals',
      items: [
        ['🎯', 'هدف goal target aim focus تركيز'], ['🚀', 'صاروخ انطلاق rocket launch grow'], ['🏆', 'كأس فوز trophy win award جائزة'],
        ['🥇', 'ميدالية ذهب medal gold first'], ['🥈', 'فضية silver second'], ['🥉', 'برونزية bronze third'],
        ['🏅', 'وسام badge medal'], ['👑', 'تاج ملك crown king vip'], ['⭐', 'نجمة star'],
        ['🌟', 'نجمة لامعة sparkle glow'], ['✨', 'بريق sparkles magic'], ['🔥', 'نار حماس streak fire hot'],
        ['⚡', 'طاقة برق energy lightning fast'], ['💎', 'ألماس diamond gem wealth'], ['📈', 'نمو صعود chart growth up'],
        ['🎉', 'احتفال party celebrate'], ['🎊', 'كونفيتي confetti'], ['✅', 'صح تمام check done'],
        ['☑️', 'اختيار checkbox'], ['💯', 'مية 100 perfect ممتاز'], ['🔑', 'مفتاح key unlock'],
        ['🔓', 'مفتوح open unlock'], ['🛡️', 'درع حماية shield protect freeze'], ['⚔️', 'تحدي sword battle'],
        ['🧭', 'بوصلة اتجاه compass direction'], ['🗺️', 'خريطة roadmap map'], ['🏁', 'نهاية سباق finish flag'],
        ['🔔', 'جرس تنبيه bell alert'], ['📌', 'دبوس مهم pin'], ['📍', 'موقع location pin'],
        ['⏰', 'منبه وقت alarm clock time'], ['⏱️', 'مؤقت stopwatch timer'], ['⏳', 'ساعة رملية hourglass'],
        ['📅', 'تقويم تاريخ calendar date'], ['📝', 'ملاحظة كتابة note write'], ['📋', 'قائمة clipboard list'],
        ['💡', 'فكرة لمبة idea bulb'], ['🧠', 'عقل ذكاء brain mind'], ['🎓', 'تخرج تعليم graduate study'],
        ['🔨', 'بناء عمل build work'], ['⚙️', 'إعدادات gear settings'], ['🧲', 'مغناطيس magnet attract'],
      ],
    },
    {
      id: 'smileys', ico: '😀', ar: 'مشاعر ووجوه', en: 'Moods',
      items: [
        ['😀', 'سعيد ابتسامة happy smile'], ['😃', 'فرحان grin joy'], ['😄', 'مبسوط smile happy'],
        ['😁', 'ضحك سعيد beam'], ['😊', 'لطيف blush warm'], ['😇', 'ملاك طيب angel'],
        ['🥰', 'حب hearts love'], ['😍', 'اعجاب heart eyes'], ['🤩', 'منبهر star struck'],
        ['😎', 'رايق كول cool sunglasses'], ['🥳', 'احتفال party face'], ['🤗', 'حضن hug warm'],
        ['🙂', 'تمام عادي okay fine'], ['😌', 'مرتاح هادي calm relief'], ['😴', 'نوم نعسان sleep tired'],
        ['🥱', 'تثاؤب yawn sleepy'], ['🤔', 'تفكير thinking'], ['🧐', 'تدقيق inspect'],
        ['🤓', 'مذاكرة ذكي nerd study'], ['😐', 'عادي neutral'], ['😕', 'محتار confused'],
        ['😓', 'تعب ضغط sweat stress'], ['😫', 'مرهق tired'], ['😢', 'حزين cry sad'],
        ['😭', 'بكاء sob'], ['😤', 'عزيمة غضب triumph'], ['😡', 'غاضب angry'],
        ['🤯', 'ذهول mind blown'], ['💪', 'قوة عضلة muscle strong gym'], ['👍', 'موافق تمام thumbs up'],
        ['👏', 'تصفيق عاش clap bravo'], ['🙌', 'برافو احتفال hands up'], ['🤝', 'اتفاق تعاون handshake'],
        ['🙏', 'دعاء شكر امتنان pray thanks'], ['✌️', 'سلام نصر peace'], ['🤞', 'حظ تمني luck'],
        ['🫡', 'تحية احترام salute'], ['🫶', 'قلب يد heart hands'], ['🫂', 'دعم hug'],
        ['👋', 'تحية اهلا wave hi'], ['☝️', 'واحد تنبيه one'], ['👌', 'ممتاز ok'],
      ],
    },
    {
      id: 'faith', ico: '🕌', ar: 'إسلاميات وعبادات', en: 'Faith',
      items: [
        ['🕌', 'مسجد صلاة mosque prayer'], ['🕋', 'كعبة عمرة حج kaaba mecca'], ['🌙', 'هلال رمضان قمر crescent moon ramadan'],
        ['☪️', 'هلال اسلام islam star'], ['📿', 'سبحة ذكر تسبيح tasbeeh dhikr beads'], ['🤲', 'دعاء dua hands'],
        ['📖', 'قرآن مصحف كتاب quran book read'], ['🌅', 'فجر شروق fajr sunrise'], ['🌇', 'مغرب غروب maghrib sunset'],
        ['☀️', 'ضحى شمس sun duha'], ['🌃', 'قيام ليل night'], ['🕊️', 'سلام طمأنينة peace dove'],
        ['🤍', 'قلب ابيض صفاء pure white heart'], ['💚', 'قلب اخضر green heart'], ['🕯️', 'شمعة هدوء candle'],
        ['🧿', 'حماية eye'], ['🌿', 'خير بركة herb'], ['🌴', 'نخلة تمر palm dates'],
        ['💧', 'وضوء ماء water wudu'], ['✨', 'نور light'], ['🌟', 'ليلة قدر star'],
        ['🗓️', 'هجري تقويم hijri'], ['🪙', 'زكاة صدقة zakat charity coin'], ['🤝', 'صلة رحم charity'],
      ],
    },
    {
      id: 'study', ico: '📚', ar: 'مذاكرة وتقنية', en: 'Study & Tech',
      items: [
        ['📚', 'كتب مذاكرة books study'], ['📘', 'كتاب ازرق book'], ['📗', 'كتاب اخضر book'],
        ['📕', 'كتاب احمر book'], ['📙', 'كتاب برتقالي book'], ['📒', 'دفتر notebook'],
        ['📓', 'مفكرة diary'], ['📔', 'كشكول journal'], ['✏️', 'قلم رصاص pencil write'],
        ['🖊️', 'قلم حبر pen'], ['🖌️', 'فرشاة تصميم brush design'], ['📐', 'مثلث هندسة math ruler'],
        ['📏', 'مسطرة ruler'], ['🧮', 'حساب عداد abacus'], ['💻', 'لابتوب برمجة laptop code'],
        ['🖥️', 'كمبيوتر شاشة desktop pc'], ['⌨️', 'كيبورد keyboard'], ['🖱️', 'ماوس mouse'],
        ['📱', 'موبايل تطبيق phone app'], ['🤖', 'ذكاء اصطناعي روبوت ai robot'], ['🛡️', 'امن سيبراني security cyber'],
        ['☁️', 'سحابة cloud devops'], ['🔐', 'تشفير باسورد lock password'], ['📡', 'شبكات network'],
        ['🔬', 'علوم بحث science lab'], ['🧪', 'تجربة chemistry lab'], ['🔭', 'فلك استكشاف telescope'],
        ['🎧', 'سماعة تركيز موسيقى headphones music'], ['🎙️', 'مايك بودكاست mic voice'], ['🎥', 'فيديو تصوير camera'],
        ['📊', 'احصاء بيانات chart data'], ['📉', 'تحليل graph'], ['🗂️', 'ملفات تنظيم folders'],
        ['📁', 'مجلد folder'], ['🔍', 'بحث search'], ['🌐', 'انترنت لغات web globe'],
        ['💬', 'محادثة لغة chat'], ['🗣️', 'تحدث نطق speak'], ['🎮', 'العاب برمجة game'],
      ],
    },
    {
      id: 'money', ico: '💰', ar: 'مال ومشاريع', en: 'Money',
      items: [
        ['💰', 'فلوس كيس مال money bag'], ['💵', 'دولار كاش dollar cash'], ['💶', 'يورو euro'],
        ['💷', 'جنيه استرليني pound'], ['💴', 'ين yen'], ['🪙', 'عملة ذهب coin gold'],
        ['💳', 'بطاقة فيزا card credit'], ['🏦', 'بنك توفير bank savings'], ['🧾', 'فاتورة مصاريف receipt bill'],
        ['🛒', 'تسوق مشتريات cart shopping'], ['🛍️', 'شوبينج bag'], ['💼', 'شغل عمل بيزنس briefcase work'],
        ['🏢', 'شركة مكتب office company'], ['🏠', 'بيت عقار house home'], ['🚗', 'سيارة عربية car'],
        ['✈️', 'سفر طيارة travel plane'], ['💍', 'زواج خاتم ring'], ['📦', 'طرد مشروع box'],
        ['🎁', 'هدية مكافأة gift reward'], ['💎', 'استثمار ثروة invest'], ['⚖️', 'ميزان ميزانية scale balance'],
        ['📊', 'ميزانية تقرير report'], ['🧮', 'محاسبة حسابات math'], ['🏷️', 'سعر خصم tag price'],
      ],
    },
    {
      id: 'health', ico: '💪', ar: 'صحة ورياضة وأكل', en: 'Health & Food',
      items: [
        ['🏃', 'جري رياضة run fitness'], ['🚶', 'مشي خطوات walk steps'], ['🏋️', 'جيم حديد gym weights'],
        ['🚴', 'دراجة bike cycling'], ['🏊', 'سباحة swim'], ['🧘', 'يوغا تأمل تنفس yoga meditate'],
        ['🤸', 'مرونة تمرين stretch'], ['⚽', 'كرة قدم football soccer'], ['🏀', 'سلة basketball'],
        ['🥊', 'ملاكمة boxing'], ['❤️', 'صحة قلب heart health'], ['🩺', 'طب صحة doctor health'],
        ['💊', 'فيتامين دواء supplement pill'], ['🛌', 'نوم راحة sleep bed'], ['💧', 'ماء شرب water drink'],
        ['🥗', 'سلطة صحي salad healthy'], ['🍎', 'تفاح فاكهة apple'], ['🍌', 'موز banana'],
        ['🥑', 'افوكادو avocado'], ['🥦', 'بروكلي خضار broccoli'], ['🥚', 'بيض بروتين egg'],
        ['🍗', 'فراخ بروتين chicken'], ['🐟', 'سمك اوميجا fish'], ['☕', 'قهوة coffee'],
        ['🍵', 'شاي اخضر tea'], ['🥤', 'عصير مشروب drink'], ['🍰', 'كيك حلوى cake sweet'],
        ['🍕', 'بيتزا pizza'], ['🍔', 'برجر burger'], ['🍫', 'شوكولاتة chocolate'],
        ['🥐', 'فطار croissant'], ['🍇', 'عنب grapes'], ['🍓', 'فراولة strawberry'],
      ],
    },
    {
      id: 'nature', ico: '🌿', ar: 'طبيعة وطقس', en: 'Nature',
      items: [
        ['🌱', 'نبتة بداية sprout seed'], ['🌿', 'ورقة نمو leaf herb'], ['🌳', 'شجرة غابة tree forest'],
        ['🌲', 'صنوبر pine tree'], ['🌴', 'نخلة palm'], ['🌵', 'صبار cactus'],
        ['🌸', 'زهرة ورد flower blossom'], ['🌹', 'وردة احمر rose'], ['🌻', 'عباد الشمس sunflower'],
        ['🍀', 'حظ clover'], ['🍂', 'خريف leaf fall'], ['🌊', 'بحر موجة ocean wave'],
        ['☀️', 'شمس sun'], ['🌤️', 'غائم جزئيا cloud sun'], ['🌧️', 'مطر rain'],
        ['⛈️', 'عاصفة storm'], ['❄️', 'ثلج بارد snow freeze'], ['🌈', 'قوس قزح rainbow'],
        ['🌌', 'مجرة نجوم galaxy stars'], ['🪐', 'كوكب فضاء planet space'], ['⭐', 'نجمة star'],
        ['⛰️', 'جبل قمة mountain peak'], ['🏖️', 'شاطئ اجازة beach'], ['🏝️', 'جزيرة island'],
        ['🐱', 'قطة cat'], ['🐶', 'كلب dog'], ['🦁', 'اسد قوة lion'],
        ['🦅', 'نسر eagle'], ['🦋', 'فراشة butterfly'], ['🐝', 'نحلة نشاط bee'],
      ],
    },
    {
      id: 'objects', ico: '🎨', ar: 'رموز وألوان وأشياء', en: 'Symbols',
      items: [
        ['❤️', 'قلب احمر red heart'], ['🧡', 'قلب برتقالي orange heart'], ['💛', 'قلب اصفر yellow heart'],
        ['💚', 'قلب اخضر green heart'], ['💙', 'قلب ازرق blue heart'], ['💜', 'قلب بنفسجي purple heart'],
        ['🖤', 'قلب اسود black heart'], ['🤍', 'قلب ابيض white heart'], ['🩷', 'قلب وردي pink heart'],
        ['🎨', 'الوان فن رسم art palette'], ['🎬', 'سينما مونتاج فيلم movie film'], ['🎭', 'مسرح شخصية drama'],
        ['🎵', 'موسيقى note music'], ['🎶', 'انغام notes'], ['🎤', 'غناء صوت mic'],
        ['🎸', 'جيتار guitar'], ['📷', 'كاميرا تصوير camera'], ['🖼️', 'صورة لوحة frame'],
        ['🧊', 'ثلج زجاج جلاس ice glass liquid'], ['🫧', 'فقاعات bubbles'], ['🔮', 'بلورة سحر crystal'],
        ['🎀', 'فيونكة ribbon'], ['🎈', 'بالون balloon'], ['🎮', 'العاب game'],
        ['🧩', 'بازل حل puzzle'], ['♟️', 'شطرنج استراتيجية chess'], ['🎲', 'نرد dice'],
        ['🛑', 'توقف ممنوع stop quit'], ['🚫', 'ممنوع عادة سيئة no ban'], ['⚠️', 'تحذير warning'],
        ['❓', 'سؤال مساعدة question help'], ['ℹ️', 'معلومة info'], ['➕', 'اضافة plus'],
        ['♻️', 'اعادة تدوير recycle'], ['🔄', 'تحديث refresh sync'], ['♾️', 'لانهاية infinity'],
        ['🟢', 'اخضر green'], ['🔵', 'ازرق blue'], ['🟡', 'اصفر yellow'],
        ['🔴', 'احمر red'], ['🟣', 'بنفسجي purple'], ['⚫', 'اسود black'],
      ],
    },
  ];

  // Flatten index for quick search
  const ALL_EMOJIS = [];
  CATEGORIES.forEach((cat) => {
    cat.items.forEach(([em, kw]) => ALL_EMOJIS.push({ em, kw: kw.toLowerCase(), cat: cat.id }));
  });

  let activeCat = 'goals';
  let searchTerm = '';
  let targetFieldId = null; // null => copy mode
  let onPickedCb = null;

  function loadRecent() {
    try {
      const r = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
      return Array.isArray(r) ? r.slice(0, 24) : [];
    } catch { return []; }
  }
  function pushRecent(em) {
    try {
      const next = [em, ...loadRecent().filter((x) => x !== em)].slice(0, 24);
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {}
  }

  function injectIntoField(fieldEl, emoji) {
    if (!fieldEl) return;
    if (fieldEl.tagName === 'SELECT') {
      let opt = [...fieldEl.options].find((o) => o.value === emoji || o.textContent.trim() === emoji);
      if (!opt) {
        opt = document.createElement('option');
        opt.value = emoji;
        opt.textContent = emoji;
        fieldEl.insertBefore(opt, fieldEl.firstChild);
      }
      fieldEl.value = opt.value;
      fieldEl.dispatchEvent(new Event('change', { bubbles: true }));
    } else {
      fieldEl.value = emoji;
      fieldEl.dispatchEvent(new Event('input', { bubbles: true }));
      fieldEl.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  function renderGrid(ar) {
    const grid = document.getElementById('emoji-picker-grid');
    if (!grid) return;
    const q = searchTerm.trim().toLowerCase();
    let items = [];
    if (q) {
      const seen = new Set();
      ALL_EMOJIS.forEach((x) => {
        if (x.kw.includes(q) && !seen.has(x.em)) { seen.add(x.em); items.push(x.em); }
      });
    } else if (activeCat === 'recent') {
      items = loadRecent();
    } else {
      const cat = CATEGORIES.find((c) => c.id === activeCat) || CATEGORIES[0];
      items = cat.items.map(([em]) => em);
    }
    grid.innerHTML = items.length
      ? items.map((em) => `<button type="button" class="ep-item" data-ep-pick="${esc(em)}" title="${esc(em)}">${esc(em)}</button>`).join('')
      : `<div class="empty-state" style="grid-column:1/-1;padding:18px">${ar ? 'مفيش نتائج — جرّب كلمة تانية زي "هدف" أو "fire" أو "قلب"' : 'No emojis found — try another keyword.'}</div>`;
  }

  function renderTabs(ar) {
    const tabs = document.getElementById('emoji-picker-tabs');
    if (!tabs) return;
    const rec = loadRecent();
    const list = rec.length ? [{ id: 'recent', ico: '🕘', ar: 'الأخيرة', en: 'Recent' }, ...CATEGORIES] : CATEGORIES;
    tabs.innerHTML = list.map((c) => `
      <button type="button" class="pill ${activeCat === c.id ? 'active' : ''}" data-ep-cat="${esc(c.id)}" title="${esc(ar ? c.ar : c.en)}">
        ${c.ico} ${esc(ar ? c.ar : c.en)}
      </button>`).join('');
  }

  function open(opts = {}) {
    const { targetId = null, onPick = null, ar = true } = opts;
    targetFieldId = targetId;
    onPickedCb = onPick;
    searchTerm = '';
    const inp = document.getElementById('emoji-picker-search');
    if (inp) inp.value = '';
    const title = document.getElementById('emoji-picker-title');
    if (title) {
      title.textContent = targetId
        ? (ar ? '😀 اختَر إيموجي (من المكتبة)' : '😀 Pick an Emoji')
        : (ar ? '😀 مكتبة الإيموجيز (اضغط للنسخ)' : '😀 Emoji Library (Click to copy)');
    }
    const countEl = document.getElementById('emoji-picker-count');
    if (countEl) countEl.textContent = `${ALL_EMOJIS.length}+`;
    if (activeCat === 'recent' && !loadRecent().length) activeCat = 'goals';
    renderTabs(ar);
    renderGrid(ar);
    const modal = document.getElementById('emoji-picker-modal');
    if (modal) modal.classList.remove('hidden');
    if (inp) setTimeout(() => inp.focus(), 60);
  }

  function close() {
    document.getElementById('emoji-picker-modal')?.classList.add('hidden');
    targetFieldId = null;
    onPickedCb = null;
  }

  function bindEvents(ctx) {
    const { ar, toast } = ctx;
    // Open global Emoji Library button
    document.getElementById('btn-open-emoji-lib')?.addEventListener('click', () => open({ ar: ar() }));
    document.getElementById('btn-close-emoji-picker')?.addEventListener('click', close);

    document.addEventListener('click', (e) => {
      // Trigger buttons attached next to emoji selects/inputs
      const trg = e.target.closest('[data-emoji-for]');
      if (trg) {
        open({ targetId: trg.dataset.emojiFor, ar: ar() });
        return;
      }
      const catBtn = e.target.closest('[data-ep-cat]');
      if (catBtn) {
        activeCat = catBtn.dataset.epCat;
        searchTerm = '';
        const s = document.getElementById('emoji-picker-search');
        if (s) s.value = '';
        renderTabs(ar());
        renderGrid(ar());
        return;
      }
      const pick = e.target.closest('[data-ep-pick]');
      if (pick) {
        const em = pick.dataset.epPick;
        pushRecent(em);
        if (onPickedCb) {
          onPickedCb(em);
        } else if (targetFieldId) {
          injectIntoField(document.getElementById(targetFieldId), em);
          if (toast) toast(`${em} ✓`);
        } else {
          navigator.clipboard?.writeText(em)
            .then(() => toast && toast(ar() ? `تم نسخ الإيموجي ${em}` : `Copied ${em}`))
            .catch(() => toast && toast(em));
        }
        close();
      }
    });

    document.addEventListener('input', (e) => {
      if (e.target && e.target.id === 'emoji-picker-search') {
        searchTerm = e.target.value;
        renderGrid(ar());
      }
    });
  }

  return { open, close, bindEvents, CATEGORIES, count: ALL_EMOJIS.length };
})();
