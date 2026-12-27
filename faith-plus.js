/* Faith Plus Module (v27 — Roadmap Batch 3) for Step to Grow (Qadam / قَدَم):
 * #13 Interactive 30-Juz Khatmah Grid
 * #15 Haptic Vibration toggle for Tasbeeh (navigator.vibrate)
 * #17 Specialized Adhkar (After Prayer / Sleep / Wake Up / Travel / Rain)
 * #18 Personal Dua List (قائمة دعواتي + answered tracker)
 * #20 Integrated Ramadan Mode Companion (Taraweeh, Tahajjud, Suhoor, Iftar, Charity)
 * #21 Ramadan Qada (missed fasting days counter)
 */
window.STG_FAITH = (() => {
  'use strict';

  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

  const SPECIAL_ADHKAR = {
    after_prayer: {
      ar: 'بعد الصلاة', en: 'After Prayer',
      items: [
        'أستغفر الله (ثلاثاً) — اللهم أنت السلام ومنك السلام تباركت يا ذا الجلال والإكرام',
        'لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير',
        'سبحان الله (33) • الحمد لله (33) • الله أكبر (33)',
        'آية الكرسي (مرة واحدة)',
      ],
    },
    sleep: {
      ar: 'قبل النوم', en: 'Sleep',
      items: [
        'باسمك ربي وضعت جنبي وبك أرفعه، فإن أمسكت نفسي فارحمها',
        'اللهم قني عذابك يوم تبعث عبادك (3 مرات)',
        'سورة الإخلاص والفلق والناس (3 مرات)',
        'سبحان الله (33) • الحمد لله (33) • الله أكبر (34)',
      ],
    },
    wakeup: {
      ar: 'الاستيقاظ', en: 'Wake Up',
      items: [
        'الحمد لله الذي أحيانا بعد ما أماتنا وإليه النشور',
        'الحمد لله الذي عافاني في جسدي، ورد عليّ روحي، وأذن لي بذكره',
      ],
    },
    travel: {
      ar: 'السفر', en: 'Travel',
      items: [
        'سبحان الذي سخر لنا هذا وما كنا له مقرنين وإنا إلى ربنا لمنقلبون',
        'اللهم إنا نسألك في سفرنا هذا البر والتقوى ومن العمل ما ترضى',
      ],
    },
    rain: {
      ar: 'المطر', en: 'Rain',
      items: [
        'اللهم صيباً نافعاً',
        'مطرنا بفضل الله ورحمته',
      ],
    },
  };

  let activeAdhkarCat = 'after_prayer';

  function ensureFaithState(state) {
    state.faithPlus = state.faithPlus || {};
    const fp = state.faithPlus;
    if (!Array.isArray(fp.juzDone)) fp.juzDone = []; // [1..30]
    if (!Array.isArray(fp.duas)) {
      fp.duas = [
        { id: 'd_1', text: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ', answered: false },
        { id: 'd_2', text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْماً نَافِعاً وَرِزْقاً طَيِّباً وَعَمَلاً مُتَقَبَّلاً', answered: false },
      ];
    }
    if (typeof fp.haptic !== 'boolean') fp.haptic = true;
    if (typeof fp.ramadanMode !== 'boolean') fp.ramadanMode = false;
    if (!fp.ramadanLogs) fp.ramadanLogs = {}; // { 'YYYY-MM-DD': { suhoor, iftar, taraweeh, tahajjud, charity } }
    if (typeof fp.fastQada !== 'number') fp.fastQada = 0;
    return fp;
  }

  function vibrateTap(state, isTarget = false) {
    const fp = ensureFaithState(state);
    if (!fp.haptic || typeof navigator.vibrate !== 'function') return;
    try { navigator.vibrate(isTarget ? [45, 40, 75] : 22); } catch {}
  }

  function renderPanel(ctx) {
    const el = document.getElementById('faithplus-panel');
    if (!el) return;
    const { state, ar } = ctx;
    const fp = ensureFaithState(state);
    const td = todayISO();
    const rLog = fp.ramadanLogs[td] || {};
    const juzPct = Math.round((fp.juzDone.length / 30) * 100);
    const curAd = SPECIAL_ADHKAR[activeAdhkarCat] || SPECIAL_ADHKAR.after_prayer;

    el.innerHTML = `
      <div class="grid-2" style="margin-top:14px">
        <!-- #13 30-Juz Khatmah Grid -->
        <div class="card">
          <div class="card-header">
            <h3>📖 ${ar ? 'ختمة القرآن التفاعلية (30 جزء)' : '30-Juz Khatmah Grid'}</h3>
            <span class="tag-emerald">${fp.juzDone.length}/30 (${juzPct}%)</span>
          </div>
          <div class="progress-bar" style="margin-bottom:10px"><div class="progress-fill fill-emerald" style="width:${juzPct}%"></div></div>
          <div class="juz-grid">${Array.from({ length: 30 }, (_, i) => {
            const n = i + 1, done = fp.juzDone.includes(n);
            return `<button type="button" class="juz-tile ${done ? 'done' : ''}" data-fp-juz="${n}">${n}</button>`;
          }).join('')}</div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;flex-wrap:wrap;gap:8px">
            <label class="env-roll-lbl"><input type="checkbox" id="fp-haptic-toggle" ${fp.haptic ? 'checked' : ''} /> 📳 ${ar ? 'اهتزاز السبحة (Haptic)' : 'Haptic Tasbeeh'}</label>
            <button type="button" class="btn btn-ghost btn-sm" id="fp-juz-reset">${ar ? 'ختمة جديدة' : 'Reset'}</button>
          </div>
        </div>

        <!-- #18 Personal Dua List -->
        <div class="card">
          <div class="card-header">
            <h3>🤲 ${ar ? 'قائمة دعواتي الشخصية' : 'My Personal Duas'}</h3>
            <span class="tag-emerald">${fp.duas.length}</span>
          </div>
          <form id="fp-dua-form" class="inline-form" style="grid-template-columns:1fr auto;margin-bottom:10px">
            <input type="text" id="fp-dua-input" placeholder="${ar ? 'اكتب دعاءك هنا...' : 'Write a dua...'}" required />
            <button type="submit" class="btn btn-primary btn-sm">+</button>
          </form>
          <div class="list-stack">${fp.duas.map((d) => `
            <div class="bill-row ${d.answered ? 'paid' : ''}">
              <span style="flex:1;line-height:1.5">${esc(d.text)}</span>
              <span style="display:flex;gap:5px">
                <button type="button" class="chip-btn ${d.answered ? 'active' : ''}" data-fp-dua-ans="${esc(d.id)}" title="${ar ? 'استُجيب بفضل الله' : 'Answered'}">✨</button>
                <button type="button" class="row-del" data-fp-dua-del="${esc(d.id)}">🗑</button>
              </span>
            </div>`).join('')}
          </div>
        </div>
      </div>

      <div class="grid-2">
        <!-- #17 Specialized Adhkar Tabs -->
        <div class="card">
          <div class="card-header"><h3>🌿 ${ar ? 'أذكار متخصصة' : 'Specialized Adhkar'}</h3></div>
          <div class="filter-pills" style="margin-bottom:10px">${Object.entries(SPECIAL_ADHKAR).map(([k, v]) =>
            `<button type="button" class="pill ${activeAdhkarCat === k ? 'active' : ''}" data-fp-adcat="${k}">${esc(ar ? v.ar : v.en)}</button>`
          ).join('')}</div>
          <div class="list-stack">${curAd.items.map((txt) => `<div class="dhikr-row"><div class="dhikr-text" style="font-size:0.9rem">${esc(txt)}</div></div>`).join('')}</div>
        </div>

        <!-- #20 Ramadan Mode Companion & #21 Fasting Qada -->
        <div class="card">
          <div class="card-header">
            <h3>🌙 ${ar ? 'وضع رمضان وصيام القضاء' : 'Ramadan Mode & Fasting Qada'}</h3>
            <label class="env-roll-lbl"><input type="checkbox" id="fp-ramadan-toggle" ${fp.ramadanMode ? 'checked' : ''} /> ${ar ? 'تفعيل' : 'On'}</label>
          </div>
          <div class="leak-summary" style="margin-bottom:10px">
            <span>${ar ? 'أيام قضاء صيام متبقية:' : 'Fasting Qada days:'}</span>
            <span style="display:flex;gap:6px;align-items:center">
              <button type="button" class="chip-btn" data-fp-fq="-1">−</button>
              <strong>${fp.fastQada}</strong>
              <button type="button" class="chip-btn" data-fp-fq="1">+</button>
            </span>
          </div>
          <div class="list-stack ${fp.ramadanMode ? '' : 'hidden'}" id="fp-ramadan-box">${[
            ['suhoor', ar ? '🥣 السحور' : '🥣 Suhoor'],
            ['iftar', ar ? '🌴 الإفطار والدعاء' : '🌴 Iftar & Dua'],
            ['taraweeh', ar ? '🕌 صلاة التراويح' : '🕌 Taraweeh'],
            ['tahajjud', ar ? '🌃 التهجد والقيام' : '🌃 Tahajjud'],
            ['charity', ar ? '🪙 صدقة اليوم' : '🪙 Daily Charity'],
          ].map(([k, lbl]) => `
            <label class="mod-toggle" style="padding:8px 10px;border-radius:10px;border:1px solid var(--border);background:var(--surface-2)">
              <input type="checkbox" data-fp-rlog="${k}" ${rLog[k] ? 'checked' : ''} />
              <span>${lbl}</span>
            </label>`).join('')}
          </div>
        </div>
      </div>`;
  }

  function bindEvents(ctx) {
    const { getState, save, toast, ar, onAwardGold } = ctx;
    const rerender = () => renderPanel({ state: getState(), ar: ar() });

    document.addEventListener('click', (e) => {
      const st = getState(), fp = ensureFaithState(st);
      const jz = e.target.closest('[data-fp-juz]');
      if (jz) {
        const n = Number(jz.dataset.fpJuz);
        if (fp.juzDone.includes(n)) fp.juzDone = fp.juzDone.filter((x) => x !== n);
        else { fp.juzDone.push(n); if (onAwardGold) onAwardGold(15); vibrateTap(st, fp.juzDone.length === 30); toast(fp.juzDone.length === 30 ? (ar() ? '🎉 مبروك! أتممت الختمة المباركة!' : '🎉 Khatmah Complete!') : `📖 ${ar() ? `جزء ${n}` : `Juz ${n}`} (+15 🪙)`); }
        save(); rerender(); return;
      }
      if (e.target.closest('#fp-juz-reset')) {
        if (confirm(ar() ? 'بدء ختمة جديدة وتصفير الـ 30 جزء؟' : 'Start a new Khatmah?')) { fp.juzDone = []; save(); rerender(); }
        return;
      }
      const ad = e.target.closest('[data-fp-adcat]');
      if (ad) { activeAdhkarCat = ad.dataset.fpAdcat; rerender(); return; }
      const fq = e.target.closest('[data-fp-fq]');
      if (fq) { fp.fastQada = Math.max(0, fp.fastQada + Number(fq.dataset.fpFq)); save(); rerender(); return; }
      const da = e.target.closest('[data-fp-dua-ans]');
      if (da) { const d = fp.duas.find((x) => x.id === da.dataset.fpDuaAns); if (d) { d.answered = !d.answered; save(); rerender(); } return; }
      const dd = e.target.closest('[data-fp-dua-del]');
      if (dd) { fp.duas = fp.duas.filter((x) => x.id !== dd.dataset.fpDuaDel); save(); rerender(); return; }
      // Hook haptic vibrate on main Tasbeeh tap!
      if (e.target.closest('#btn-tasbeeh-tap')) vibrateTap(st, false);
    });

    document.addEventListener('submit', (e) => {
      if (e.target && e.target.id === 'fp-dua-form') {
        e.preventDefault();
        const txt = document.getElementById('fp-dua-input')?.value.trim();
        if (!txt) return;
        const st = getState(), fp = ensureFaithState(st);
        fp.duas.unshift({ id: uid(), text: txt, answered: false });
        save(); rerender(); toast(ar() ? '🤲 تمت إضافة دعائك' : '🤲 Dua added');
      }
    });

    document.addEventListener('change', (e) => {
      const t = e.target; if (!t) return;
      const st = getState(), fp = ensureFaithState(st);
      if (t.id === 'fp-haptic-toggle') { fp.haptic = t.checked; save(); }
      else if (t.id === 'fp-ramadan-toggle') { fp.ramadanMode = t.checked; save(); rerender(); }
      else if (t.dataset && t.dataset.fpRlog) {
        const td = todayISO();
        fp.ramadanLogs[td] = fp.ramadanLogs[td] || {};
        fp.ramadanLogs[td][t.dataset.fpRlog] = t.checked;
        if (t.checked && onAwardGold) onAwardGold(10);
        save();
      }
    });
  }

  return { ensureFaithState, vibrateTap, renderPanel, bindEvents };
})();
