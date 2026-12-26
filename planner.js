/* Planner 2027 Upgrade Module for Step to Grow (Qadam / قَدَم):
 * - "Tell me your day" smart natural-language parser (AR/EN) + Web Speech API voice input
 * - Day Rings SVG renderer (Day Plan, Water L, Habits)
 * - Life Wheel SVG radar chart (6 life dimensions)
 * - 7-day Sport & Move bar chart
 * - Word of the Year & Sleep duration calculator
 */
window.STG_PLANNER = (() => {
  'use strict';

  function parseNaturalInput(rawText) {
    const text = String(rawText || '').trim();
    if (!text) return null;
    const low = text.toLowerCase();

    // 1. Water: "شربت 2 كوباية مية" / "drank 2 water" / "3 glasses"
    if (/مية|ماء|water|glass|كوبا|كوب/.test(low)) {
      const m = text.match(/\d+/);
      const cups = m ? Math.min(10, Math.max(1, Number(m[0]))) : 1;
      return { type: 'water', cups, summaryAr: `💧 إضافة ${cups} كوب مية`, summaryEn: `💧 Logged ${cups} water glass(es)` };
    }

    // 2. Expense: "صرفت 80 غداء" / "spent 80 lunch" / "دفعت 50 مواصلات"
    if (/صرفت|دفعت|اشتريت|spent|paid|bought/.test(low)) {
      const m = text.match(/(\d+(?:\.\d+)?)/);
      if (m) {
        const amount = Number(m[1]);
        let category = 'other';
        if (/اكل|أكل|غداء|عشاء|فطار|قهوة|شاي|food|lunch|dinner|coffee|snack/.test(low)) category = 'food';
        else if (/مواصلات|اوبر|أوبر|مترو|uber|bus|taxi|transport/.test(low)) category = 'transport';
        else if (/فاتورة|نت|كهرباء|إيجار|bill|rent|internet/.test(low)) category = 'bills';
        else if (/لبس|تسوق|شراء|shop|clothes|shoes/.test(low)) category = 'shopping';
        else if (/دواء|صيدلية|دكتور|health|med|pharmacy/.test(low)) category = 'health';
        else if (/كورس|كتاب|مذاكرة|course|book|study/.test(low)) category = 'edu';
        else if (/خروج|سينما|لعبة|fun|movie|game/.test(low)) category = 'fun';
        const note = text.replace(/صرفت|دفعت|اشتريت|spent|paid|bought|جنيه|ج\.م|ريال|egp|usd/gi, '').replace(m[1], '').trim();
        return { type: 'expense', amount, category, note: note || text, summaryAr: `💰 تسجيل مصروف ${amount}`, summaryEn: `💰 Logged expense ${amount}` };
      }
    }

    // 3. Prayer: "صليت الظهر" / "prayed fajr"
    if (/صليت|أديت|prayed/.test(low)) {
      const map = [
        ['Fajr', /فجر|fajr/], ['Dhuhr', /ظهر|ضهر|dhuhr|zuhr/],
        ['Asr', /عصر|asr/], ['Maghrib', /مغرب|maghrib/], ['Isha', /عشاء|عشا|isha/],
      ];
      for (const [key, rx] of map) {
        if (rx.test(low)) return { type: 'prayer', key, summaryAr: `🕌 تسجيل صلاة ${key}`, summaryEn: `🕌 Marked ${key} prayer` };
      }
    }

    // 4. Sport / Move: "تمرنت 30 دقيقة" / "مشيت 40 د" / "walked 30 min" / "gym 45"
    if (/تمرن|تمرين|رياضة|مشي|مشيت|جري|جيم|walk|run|gym|workout|sport|exercise/.test(low)) {
      const m = text.match(/(\d+)/);
      const minutes = m ? Math.min(300, Math.max(5, Number(m[1]))) : 20;
      const stepsM = low.match(/(\d+)\s*(?:خطوة|خطوات|step|steps)/);
      return {
        type: 'move',
        minutes,
        steps: stepsM ? Number(stepsM[1]) : 0,
        summaryAr: `🏃 تسجيل ${minutes} دقيقة حركة`,
        summaryEn: `🏃 Logged ${minutes} min move`,
      };
    }

    // 5. Study: "ذاكرت 45 دقيقة" / "studied 30 min"
    if (/ذاكرت|مذاكرة|درست|study|studied/.test(low)) {
      const m = text.match(/(\d+)/);
      const minutes = m ? Math.min(300, Math.max(5, Number(m[1]))) : 25;
      return { type: 'study', minutes, summaryAr: `⏱ تسجيل ${minutes} دقيقة مذاكرة`, summaryEn: `⏱ Logged ${minutes} min study` };
    }

    // 6. Supplement: "أخذت فيتامين" / "took vitamin" / "supplement"
    if (/اخدت|أخذت|تناولت|مكمل|فيتامين|دواء|took|vitamin|supplement/.test(low)) {
      return { type: 'supplement', text, summaryAr: `💊 تم تحديد المكمل`, summaryEn: `💊 Supplement checked` };
    }

    // 7. Scheduled task: extract time like "14:00" or "21:30"
    const timeM = text.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
    if (timeM) {
      const hour = Number(timeM[1]);
      const clean = text.replace(timeM[0], '').trim() || text;
      return { type: 'schedule', hour, text: clean, summaryAr: `📅 أُضيفت لجدول الساعة ${timeM[0]}`, summaryEn: `📅 Scheduled at ${timeM[0]}` };
    }

    // Default -> Task
    return { type: 'task', title: text, summaryAr: `✓ أُضيفت كمهمة لليوم`, summaryEn: `✓ Added as today’s task` };
  }

  function calcSleepHours(bedtime = '22:00', wakeup = '07:00') {
    const [bh, bm] = String(bedtime).split(':').map(Number);
    const [wh, wm] = String(wakeup).split(':').map(Number);
    if (Number.isNaN(bh) || Number.isNaN(wh)) return 8;
    let diff = (wh * 60 + (wm || 0)) - (bh * 60 + (bm || 0));
    if (diff <= 0) diff += 1440;
    return +(diff / 60).toFixed(1);
  }

  function renderDayRingsSVG(planPct, waterPct, habitsPct, labels) {
    const ring = (pct, color, r, lbl) => {
      const c = 2 * Math.PI * r;
      const off = c * (1 - Math.max(0, Math.min(100, pct)) / 100);
      return `
        <div class="day-ring-item">
          <svg viewBox="0 0 88 88" width="76" height="76">
            <circle cx="44" cy="44" r="${r}" fill="none" stroke="var(--surface-2)" stroke-width="8" />
            <circle cx="44" cy="44" r="${r}" fill="none" stroke="${color}" stroke-width="8"
              stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"
              transform="rotate(-90 44 44)" style="transition:stroke-dashoffset 0.55s ease" />
            <text x="44" y="49" text-anchor="middle" fill="var(--text)" font-size="14" font-weight="800">${Math.round(pct)}%</text>
          </svg>
          <span>${lbl}</span>
        </div>
      `;
    };
    return `<div class="day-rings-row">
      ${ring(planPct, 'var(--primary)', 34, labels.plan)}
      ${ring(waterPct, '#0ea5e9', 34, labels.water)}
      ${ring(habitsPct, 'var(--teal)', 34, labels.habits)}
    </div>`;
  }

  function renderMoveWeekChart(daysData) {
    const maxV = Math.max(30, ...daysData.map((d) => d.minutes));
    return `<div class="move-bars-row">${daysData.map((d) => {
      const h = Math.round((d.minutes / maxV) * 100);
      return `<div class="move-bar-col" title="${d.date}: ${d.minutes}m">
        <div class="move-bar-track"><div class="move-bar-fill" style="height:${Math.max(d.minutes > 0 ? 12 : 4, h)}%"></div></div>
        <small>${d.label}</small>
      </div>`;
    }).join('')}</div>`;
  }

  function renderLifeWheelSVG(values, labels) {
    const cx = 130, cy = 125, maxR = 86;
    const keys = Object.keys(labels);
    const n = keys.length;
    const pt = (i, val) => {
      const ang = (Math.PI * 2 * i) / n - Math.PI / 2;
      const r = (Math.max(1, Math.min(10, val)) / 10) * maxR;
      return [cx + r * Math.cos(ang), cy + r * Math.sin(ang)];
    };
    const grids = [2.5, 5, 7.5, 10].map((v) => {
      const pts = keys.map((_, i) => pt(i, v).join(',')).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="var(--border)" stroke-width="1" />`;
    }).join('');
    const axes = keys.map((k, i) => {
      const [x, y] = pt(i, 10);
      const [lx, ly] = pt(i, 12.4);
      return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--border)" stroke-width="1" />
        <text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="middle" fill="var(--text-muted)" font-size="10.5" font-weight="700">${labels[k]}</text>`;
    }).join('');
    const polyPts = keys.map((k, i) => pt(i, values[k] || 5).map((n2) => n2.toFixed(1)).join(',')).join(' ');
    const dots = keys.map((k, i) => {
      const [x, y] = pt(i, values[k] || 5);
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="var(--primary)" />`;
    }).join('');
    return `<svg viewBox="0 0 260 250" class="life-wheel-svg">${grids}${axes}
      <polygon points="${polyPts}" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="2.2" />
      ${dots}
    </svg>`;
  }

  return { parseNaturalInput, calcSleepHours, renderDayRingsSVG, renderMoveWeekChart, renderLifeWheelSVG };
})();
