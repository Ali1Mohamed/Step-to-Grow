/* Apex Module (v29 — Master Backlog Selection) for Step to Grow (Qadam / قَدَم):
 * #438 Privacy Blur Mode (blur financial numbers in public)
 * #979 IndexedDB Wallpaper Storage (removes 5MB localStorage limit for images!)
 * #551 Second Brain Interactive Graph View SVG (clickable [[wikilink]] nodes)
 * #269 Dynamic SVG Favicon Timer during active Pomodoro sessions
 * #957 AES-GCM 256-bit Encrypted Backup Export & Import (Web Crypto API)
 * #1000 Digital Time Capsule (letters to your future self locked until target date!)
 */
window.STG_APEX = (() => {
  'use strict';

  const IDB_NAME = 'stg_media_db';
  const IDB_STORE = 'wallpapers';
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const diffDays = (target) => Math.round((new Date(target + 'T12:00:00') - new Date(todayISO() + 'T12:00:00')) / 86400000);

  let origFaviconHref = null;

  function ensureApexState(state) {
    state.apex = state.apex || {};
    const ax = state.apex;
    if (typeof ax.privacyBlur !== 'boolean') ax.privacyBlur = false;
    if (!Array.isArray(ax.capsules)) ax.capsules = [];
    return ax;
  }

  // ---------- #438 Privacy Blur ----------
  function applyPrivacyBlur(state) {
    const ax = ensureApexState(state);
    document.body.classList.toggle('privacy-blur', ax.privacyBlur);
    const btn = document.getElementById('btn-privacy-blur');
    if (btn) {
      btn.classList.toggle('active', ax.privacyBlur);
      btn.textContent = ax.privacyBlur ? '🙈' : '👁️';
    }
  }

  // ---------- #979 IndexedDB Large Wallpaper Storage ----------
  function openIDB() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) { reject(new Error('No IDB')); return; }
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(IDB_STORE)) req.result.createObjectStore(IDB_STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  async function saveWallpaperIDB(key, dataUrl) {
    try {
      const db = await openIDB();
      return await new Promise((resolve) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(dataUrl, key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      });
    } catch { return false; }
  }
  async function loadWallpaperIDB(key) {
    try {
      const db = await openIDB();
      return await new Promise((resolve) => {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).get(key);
        req.onsuccess = () => resolve(req.result || '');
        req.onerror = () => resolve('');
      });
    } catch { return ''; }
  }
  async function clearWallpaperIDB(key) {
    try {
      const db = await openIDB();
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(key);
    } catch {}
  }

  // ---------- #269 Dynamic SVG Favicon Timer ----------
  function updateFaviconTimer(running, frac, isFocus = true) {
    const link = document.querySelector('link[rel="icon"]');
    if (!link) return;
    if (!origFaviconHref) origFaviconHref = link.getAttribute('href') || './icon.svg';
    if (!running) {
      if (link.getAttribute('href') !== origFaviconHref) link.setAttribute('href', origFaviconHref);
      return;
    }
    const r = 13, circ = 2 * Math.PI * r;
    const f = Math.max(0, Math.min(1, Number(frac) || 0));
    const col = isFocus ? '%236366f1' : '%2310b981';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="%230f172a"/><circle cx="16" cy="16" r="${r}" fill="none" stroke="%23334155" stroke-width="3.5"/><circle cx="16" cy="16" r="${r}" fill="none" stroke="${col}" stroke-width="3.5" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${(circ * (1 - f)).toFixed(1)}" stroke-linecap="round" transform="rotate(-90 16 16)"/></svg>`;
    link.setAttribute('href', `data:image/svg+xml,${svg}`);
  }

  // ---------- #551 Second Brain Interactive Graph View SVG ----------
  function renderGraphSVG(notes, activeNoteId, ar) {
    if (!notes || !notes.length) return '';
    const W = 560, H = 220, cx = W / 2, cy = H / 2;
    const n = notes.length;
    const nodes = notes.slice(0, 18).map((nt, i) => {
      const ang = (i / Math.max(1, Math.min(n, 18))) * Math.PI * 2 - Math.PI / 2;
      const radX = n === 1 ? 0 : 185;
      const radY = n === 1 ? 0 : 72;
      return { ...nt, x: cx + Math.cos(ang) * radX, y: cy + Math.sin(ang) * radY };
    });
    const edges = [];
    nodes.forEach((src) => {
      nodes.forEach((dst) => {
        if (src.id !== dst.id && dst.title && (src.body || '').includes(`[[${dst.title}]]`)) {
          edges.push({ x1: src.x, y1: src.y, x2: dst.x, y2: dst.y });
        }
      });
    });
    return `<div class="ax-graph-wrap">
      <div class="cat-bar-head" style="margin-bottom:6px"><small class="subtitle">🕸️ ${ar ? 'خريطة الروابط (اضغط أي عقدة لفتح الملاحظة)' : 'Knowledge Graph (click any node)'}</small><small class="subtitle">${nodes.length} ${ar ? 'عقدة' : 'nodes'} • ${edges.length} ${ar ? 'رابط' : 'links'}</small></div>
      <svg class="ax-graph-svg" viewBox="0 0 ${W} ${H}">
        ${edges.map((e) => `<line x1="${e.x1.toFixed(1)}" y1="${e.y1.toFixed(1)}" x2="${e.x2.toFixed(1)}" y2="${e.y2.toFixed(1)}" stroke="var(--primary)" stroke-opacity="0.55" stroke-width="2"/>`).join('')}
        ${nodes.map((nd) => {
          const isAct = nd.id === activeNoteId;
          const shortTitle = (nd.title || 'Note').slice(0, 14);
          return `<g class="ax-node" data-sky-pick-note="${esc(nd.id)}" style="cursor:pointer">
            <circle cx="${nd.x.toFixed(1)}" cy="${nd.y.toFixed(1)}" r="${isAct ? 14 : 10}" fill="${isAct ? 'var(--emerald)' : 'var(--primary)'}" stroke="#fff" stroke-width="2"/>
            <text x="${nd.x.toFixed(1)}" y="${(nd.y + 24).toFixed(1)}" text-anchor="middle" fill="var(--text)" font-size="10.5" font-weight="700">${esc(shortTitle)}</text>
          </g>`;
        }).join('')}
      </svg>
    </div>`;
  }

  // ---------- #957 AES-GCM 256-bit Encrypted Backup ----------
  const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
  const fromB64 = (str) => Uint8Array.from(atob(str), (c) => c.charCodeAt(0));

  async function deriveKey(password, salt) {
    const enc = new TextEncoder();
    const keyMat = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
      keyMat,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }
  async function encryptBackup(obj, password) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(password, salt);
    const data = new TextEncoder().encode(JSON.stringify(obj));
    const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data);
    return JSON.stringify({ _stgEnc: 1, alg: 'AES-GCM-256', salt: b64(salt), iv: b64(iv), ct: b64(cipher) });
  }
  async function decryptBackup(rawJson, password) {
    const pkg = JSON.parse(rawJson);
    if (!pkg || !pkg._stgEnc || !pkg.salt || !pkg.iv || !pkg.ct) throw new Error('Not an encrypted backup');
    const key = await deriveKey(password, fromB64(pkg.salt));
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(pkg.iv) }, key, fromB64(pkg.ct));
    return JSON.parse(new TextDecoder().decode(plain));
  }

  // ---------- #1000 Digital Time Capsule ----------
  function renderCapsules(state, ar) {
    const el = document.getElementById('ax-capsules-card');
    if (!el) return;
    const ax = ensureApexState(state);
    const td = todayISO();
    el.innerHTML = `
      <div class="card-header">
        <h3>⏳ ${ar ? 'كبسولة الزمن (رسالة لنفسك في المستقبل)' : 'Digital Time Capsule'}</h3>
        <span class="tag-emerald">${ax.capsules.length}</span>
      </div>
      <form id="ax-capsule-form" class="expense-form" style="margin-bottom:10px">
        <div class="form-row-2">
          <input type="text" id="ax-cap-title" placeholder="${ar ? 'عنوان الرسالة...' : 'Capsule title...'}" required />
          <input type="date" id="ax-cap-date" min="${td}" required />
        </div>
        <textarea id="ax-cap-body" rows="2" placeholder="${ar ? 'اكتب رسالة لنفسك المستقبلية — ستظل مقفلة حتى موعد الفتح...' : 'Write a sealed letter to your future self...'}" required></textarea>
        <button type="submit" class="btn btn-primary btn-sm">🔒 ${ar ? 'إغلاق وحفظ الكبسولة' : 'Seal Capsule'}</button>
      </form>
      <div class="list-stack">${ax.capsules.map((c) => {
        const left = diffDays(c.unlockDate);
        const unlocked = left <= 0;
        return `<div class="okr-card">
          <div class="cat-bar-head">
            <strong>${unlocked ? '🔓' : '🔒'} ${esc(c.title)}</strong>
            <span style="display:flex;gap:6px;align-items:center">
              <span class="tag-emerald">${unlocked ? (ar ? 'مفتوحة الآن!' : 'Unlocked!') : `${left}d`}</span>
              <button type="button" class="row-del" data-ax-del-cap="${esc(c.id)}">🗑</button>
            </span>
          </div>
          ${unlocked ? `<p style="margin:6px 0 0;font-size:0.9rem;line-height:1.6">${esc(c.body)}</p><small class="subtitle">${ar ? 'كُتبت في:' : 'Written:'} ${esc(c.createdDate)}</small>`
            : `<small class="subtitle">${ar ? `مقفلة حتى ${c.unlockDate} — اصبر وكمّل رحلتك!` : `Sealed until ${c.unlockDate}`}</small>`}
        </div>`;
      }).join('') || `<div class="empty-state" style="padding:8px">—</div>`}</div>`;
  }

  function bindEvents(ctx) {
    const { getState, save, renderAll, toast, ar, onRestoreState } = ctx;

    document.getElementById('btn-privacy-blur')?.addEventListener('click', () => {
      const st = getState(), ax = ensureApexState(st);
      ax.privacyBlur = !ax.privacyBlur;
      applyPrivacyBlur(st); save();
      toast(ax.privacyBlur ? (ar() ? '🙈 تم إخفاء الأرقام المالية' : '🙈 Financial numbers hidden') : (ar() ? '👁️ تم إظهار الأرقام' : '👁️ Numbers visible'));
    });

    document.getElementById('btn-export-encrypted')?.addEventListener('click', async () => {
      const pw = prompt(ar() ? 'اكتب كلمة سر لتشفير النسخة الاحتياطية (AES-256):' : 'Enter password to encrypt backup (AES-256):');
      if (!pw || pw.length < 4) { toast(ar() ? 'كلمة السر 4 أحرف على الأقل' : 'Min 4 characters'); return; }
      try {
        const enc = await encryptBackup(getState(), pw);
        const b = new Blob([enc], { type: 'application/json' });
        const u = URL.createObjectURL(b), a = document.createElement('a');
        a.href = u; a.download = `step-to-grow-encrypted-${todayISO()}.stg.enc.json`; a.click(); URL.revokeObjectURL(u);
        toast(ar() ? '🔐 تم تصدير النسخة المشفّرة بنجاح!' : '🔐 Encrypted backup exported!');
      } catch (ex) { toast('Encrypt error: ' + ex.message); }
    });

    document.getElementById('input-import-encrypted')?.addEventListener('change', (e) => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = async () => {
        const pw = prompt(ar() ? 'أدخل كلمة سر فك التشفير:' : 'Enter decryption password:');
        if (!pw) return;
        try {
          const parsed = await decryptBackup(String(r.result), pw);
          if (window.STG_SEC && window.STG_SEC.validateBackupObject) {
            const check = window.STG_SEC.validateBackupObject(parsed);
            if (!check.ok) { toast(ar() ? check.errorAr : check.errorEn); return; }
            if (onRestoreState) onRestoreState(check.data);
          } else if (onRestoreState) {
            onRestoreState(parsed);
          }
          toast(ar() ? '🔓 تم فك التشفير واسترجاع البيانات!' : '🔓 Decrypted & restored!');
        } catch {
          toast(ar() ? '❌ كلمة السر غير صحيحة أو الملف تالف' : '❌ Wrong password or corrupt file');
        }
      };
      r.readAsText(f);
    });

    document.addEventListener('submit', (e) => {
      if (e.target && e.target.id === 'ax-capsule-form') {
        e.preventDefault();
        const st = getState(), ax = ensureApexState(st);
        ax.capsules.unshift({
          id: uid(),
          title: document.getElementById('ax-cap-title').value.trim(),
          unlockDate: document.getElementById('ax-cap-date').value,
          body: document.getElementById('ax-cap-body').value.trim(),
          createdDate: todayISO(),
        });
        save(); renderCapsules(st, ar());
        toast(ar() ? '🔒 تم إغلاق كبسولة الزمن!' : '🔒 Time capsule sealed!');
      }
    });

    document.addEventListener('click', (e) => {
      const del = e.target.closest('[data-ax-del-cap]');
      if (del) {
        const st = getState(), ax = ensureApexState(st);
        ax.capsules = ax.capsules.filter((x) => x.id !== del.dataset.axDelCap);
        save(); renderCapsules(st, ar());
      }
    });
  }

  return {
    ensureApexState, applyPrivacyBlur,
    saveWallpaperIDB, loadWallpaperIDB, clearWallpaperIDB,
    updateFaviconTimer, renderGraphSVG,
    encryptBackup, decryptBackup,
    renderCapsules, bindEvents,
  };
})();
