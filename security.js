/* Security & Data Integrity Core for Step to Grow (Qadam / قَدَم)
 * - Schema versioning & safe non-destructive migrations
 * - Prototype-pollution stripping (__proto__, constructor, prototype)
 * - Deep backup JSON validation & safe pre-restore snapshot
 * - Corrupt LocalStorage quarantine (never silently deletes user data!)
 * - Conflict-aware state merge (union-by-id + non-destructive map merge)
 * - Strict URL & raster data:image/ sanitization
 * - Salted PBKDF2-HMAC-SHA256 helper for local PIN / offline auth fallback
 */
window.STG_SEC = (() => {
  'use strict';

  const SCHEMA_VERSION = 5;
  const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
  const MAX_BACKUP_BYTES = 8 * 1024 * 1024; // 8 MB safety cap
  const ALLOWED_CHALLENGE_TYPES = new Set(['prayers', 'study', 'quran', 'tasks', 'habits']);

  // ---------- Dangerous-Key Stripper (Prototype Pollution Guard) ----------
  function sanitizeObject(value, depth = 0) {
    if (depth > 16 || value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) {
      return value.map((item) => sanitizeObject(item, depth + 1));
    }
    const clean = {};
    Object.keys(value).forEach((k) => {
      if (DANGEROUS_KEYS.has(k)) return;
      clean[k] = sanitizeObject(value[k], depth + 1);
    });
    return clean;
  }

  // ---------- Strict URL & Image Data-URL Validators ----------
  function isSafeHttpUrl(url) {
    const s = String(url || '').trim();
    if (!s) return false;
    try {
      const u = new URL(s, window.location.href);
      return u.protocol === 'https:' || u.protocol === 'http:';
    } catch {
      return false;
    }
  }

  function safeHttpUrl(url) {
    return isSafeHttpUrl(url) ? String(url).trim() : '#';
  }

  function isSafeRasterDataUrl(url) {
    const s = String(url || '').trim();
    // Explicitly disallow data:image/svg+xml to prevent embedded SVG script XSS
    return /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(s);
  }

  function isSafeAvatarSrc(url) {
    return isSafeRasterDataUrl(url);
  }

  function isSafeWallpaperCssValue(val) {
    const s = String(val || '').trim();
    if (!s) return false;
    if (isSafeRasterDataUrl(s)) return true;
    try {
      const u = new URL(s);
      return u.protocol === 'https:';
    } catch {
      return false;
    }
  }

  // ---------- Safe JSON Parse + Corrupt Data Quarantine ----------
  function quarantineCorruptData(storageKey, rawValue) {
    try {
      const qKey = `stg_corrupt_${storageKey}_${Date.now()}`;
      localStorage.setItem(qKey, String(rawValue || '').slice(0, 500000));
      const logKey = 'stg_corrupt_log';
      const prev = JSON.parse(localStorage.getItem(logKey) || '[]');
      prev.unshift({ key: qKey, sourceKey: storageKey, at: new Date().toISOString() });
      localStorage.setItem(logKey, JSON.stringify(prev.slice(0, 10)));
      return qKey;
    } catch {
      return null;
    }
  }

  function safeReadJSON(storageKey) {
    let raw = null;
    try {
      raw = localStorage.getItem(storageKey);
    } catch {
      return { ok: false, missing: true, error: 'storage_unavailable', data: null };
    }
    if (!raw) return { ok: true, missing: true, data: null };
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        const qKey = quarantineCorruptData(storageKey, raw);
        return { ok: false, corrupt: true, quarantineKey: qKey, data: null };
      }
      return { ok: true, missing: false, data: sanitizeObject(parsed) };
    } catch {
      const qKey = quarantineCorruptData(storageKey, raw);
      return { ok: false, corrupt: true, quarantineKey: qKey, data: null };
    }
  }

  // ---------- Pre-Restore Safety Snapshot ----------
  function createSafetySnapshot(storageKey, stateObj, reason = 'manual') {
    try {
      const snapKey = `stg_safety_snap_${Date.now()}`;
      const payload = {
        reason,
        sourceKey: storageKey,
        createdAt: new Date().toISOString(),
        schemaVersion: SCHEMA_VERSION,
        state: stateObj,
      };
      localStorage.setItem(snapKey, JSON.stringify(payload));
      const idxKey = 'stg_safety_snaps_idx';
      const idx = JSON.parse(localStorage.getItem(idxKey) || '[]');
      idx.unshift({ key: snapKey, reason, createdAt: payload.createdAt });
      // Keep last 3 safety snapshots to protect localStorage quota
      while (idx.length > 3) {
        const old = idx.pop();
        if (old && old.key) localStorage.removeItem(old.key);
      }
      localStorage.setItem(idxKey, JSON.stringify(idx));
      return snapKey;
    } catch {
      return null;
    }
  }

  // ---------- Deep Backup Validation & Sanitization ----------
  function validateBackupObject(rawInput) {
    if (typeof rawInput === 'string') {
      if (rawInput.length > MAX_BACKUP_BYTES) {
        return { ok: false, errorAr: 'حجم الملف أكبر من الحد المسموح (8 MB).', errorEn: 'Backup exceeds 8 MB limit.' };
      }
      try {
        rawInput = JSON.parse(rawInput);
      } catch {
        return { ok: false, errorAr: 'ملف JSON غير صالح أو تالف.', errorEn: 'Invalid or corrupted JSON file.' };
      }
    }
    if (!rawInput || typeof rawInput !== 'object' || Array.isArray(rawInput)) {
      return { ok: false, errorAr: 'هيكل النسخة الاحتياطية غير صحيح.', errorEn: 'Backup root must be a JSON object.' };
    }
    // Reject encrypted envelope passed to plain importer
    if (rawInput._stgEnc === 1) {
      return { ok: false, errorAr: 'هذا الملف مشفّر — استخدم زر استيراد النسخة المشفّرة.', errorEn: 'Encrypted backup — use the encrypted import button.' };
    }
    const clean = sanitizeObject(rawInput);
    const knownKeys = ['settings', 'tasks', 'habits', 'expenses', 'prayerLogs', 'savingsGoals', 'journal', 'subjects', 'academy', 'sky'];
    const hits = knownKeys.filter((k) => k in clean);
    if (hits.length === 0) {
      return { ok: false, errorAr: 'الملف لا يحتوي على بيانات Step to Grow صالحة.', errorEn: 'File does not look like a Step to Grow backup.' };
    }
    // Ensure array fields are actually arrays (never silently crash app)
    const arrayFields = ['tasks', 'timeBlocks', 'personalGoals', 'growthReviews', 'habits', 'expenses', 'savingsGoals', 'recurringBills', 'debts', 'subjects', 'studyLogs', 'forest', 'countdowns', 'challenges', 'brainDump', 'supplements', 'stickyNotes', 'visionBoard'];
    arrayFields.forEach((f) => {
      if (f in clean && !Array.isArray(clean[f])) {
        clean[f] = [];
      }
    });
    if ('schedule' in clean && (!clean.schedule || typeof clean.schedule !== 'object' || Array.isArray(clean.schedule))) {
      clean.schedule = {};
    }
    // Strip unsafe avatar / wallpaper data URLs
    if (clean.profile && clean.profile.avatarDataUrl && !isSafeRasterDataUrl(clean.profile.avatarDataUrl)) {
      clean.profile.avatarDataUrl = '';
    }
    if (clean.settings && clean.settings.wallpaper && clean.settings.wallpaper.type === 'image') {
      if (!isSafeWallpaperCssValue(clean.settings.wallpaper.value)) {
        clean.settings.wallpaper.type = 'none';
        clean.settings.wallpaper.value = '';
      }
    }
    // Deduplicate arrays with ids
    const dedup = (arr) => {
      if (!Array.isArray(arr)) return [];
      const seen = new Set();
      return arr.filter((item) => {
        if (!item || typeof item !== 'object') return false;
        if (!item.id) return true;
        if (seen.has(item.id)) return false;
        seen.add(item.id);
        return true;
      });
    };
    ['tasks', 'timeBlocks', 'personalGoals', 'growthReviews', 'habits', 'expenses', 'savingsGoals', 'recurringBills', 'debts', 'subjects', 'countdowns', 'challenges'].forEach((f) => {
      if (Array.isArray(clean[f])) clean[f] = dedup(clean[f]);
    });
    clean._schemaVersion = Number(clean._schemaVersion) || 1;
    return { ok: true, data: clean, warnings: clean._schemaVersion < SCHEMA_VERSION ? ['older_schema_migrated'] : [] };
  }

  // ---------- Safe Schema Migration ----------
  function migrateState(state) {
    if (!state || typeof state !== 'object') return state;
    const ver = Number(state._schemaVersion) || 1;
    if (ver < 2) {
      state.energyLogs = (state.energyLogs && typeof state.energyLogs === 'object') ? state.energyLogs : {};
      state.dailyFocus = (state.dailyFocus && typeof state.dailyFocus === 'object') ? state.dailyFocus : {};
      state.profile = (state.profile && typeof state.profile === 'object') ? state.profile : {};
    }
    if (ver < 3) {
      state.timeBlocks = Array.isArray(state.timeBlocks) ? state.timeBlocks : [];
    }
    if (ver < 4) {
      // Preserve legacy free-text hourly schedule map non-destructively
      if (!state.schedule || typeof state.schedule !== 'object' || Array.isArray(state.schedule)) {
        state.schedule = {};
      }
      state.timeBlocks = Array.isArray(state.timeBlocks) ? state.timeBlocks : [];
      const validTaskIds = new Set((Array.isArray(state.tasks) ? state.tasks : []).map((t) => t && t.id).filter(Boolean));
      const seenBlkIds = new Set();
      state.timeBlocks = state.timeBlocks.filter((b) => {
        if (!b || typeof b !== 'object') return false;
        if (b.id && seenBlkIds.has(b.id)) return false;
        if (b.id) seenBlkIds.add(b.id);
        return true;
      }).map((b) => {
        const linkedId = (b.taskId && validTaskIds.has(b.taskId)) ? b.taskId : null;
        return {
          ...b,
          id: b.id || ('blk_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)),
          start: b.start || '09:00',
          end: b.end || '10:00',
          title: String(b.title || '').trim(),
          taskId: linkedId,
          done: Boolean(b.done),
        };
      });
      const tOk = state.activeTimer
        && typeof state.activeTimer === 'object'
        && state.activeTimer.taskId
        && validTaskIds.has(state.activeTimer.taskId)
        && ((state.activeTimer.paused && Number(state.activeTimer.elapsedSec) >= 0) || Number(state.activeTimer.startTs) > 0);
      if (!tOk) {
        state.activeTimer = null;
      }
    }
    if (ver < 5) {
      // Phase 4: Personal Growth Engine (non-destructive, preserves ALL legacy habits, logs, savingsGoals, XP!)
      state.personalGoals = Array.isArray(state.personalGoals) ? state.personalGoals : [];
      state.growthReviews = Array.isArray(state.growthReviews) ? state.growthReviews : [];
      state.growthAwards = (state.growthAwards && typeof state.growthAwards === 'object' && !Array.isArray(state.growthAwards)) ? state.growthAwards : {};
      // Upgrade existing habits with optional metadata while strictly keeping h.logs untouched!
      state.habits = (Array.isArray(state.habits) ? state.habits : []).map((h) => {
        if (!h || typeof h !== 'object') return h;
        return {
          ...h,
          logs: (h.logs && typeof h.logs === 'object' && !Array.isArray(h.logs)) ? h.logs : {},
          values: (h.values && typeof h.values === 'object' && !Array.isArray(h.values)) ? h.values : {},
          type: h.type || 'completion',
          frequency: h.frequency || 'daily',
          target: Number(h.target) > 0 ? Number(h.target) : 1,
          unit: h.unit || '',
          category: h.category || 'personal',
          color: h.color || '#35C9A5',
          archived: Boolean(h.archived),
        };
      });
      state._schemaVersion = SCHEMA_VERSION;
    }
    return state;
  }

  // ---------- Conflict-Aware Cloud/Local State Merge (Never Blindly Overwrites!) ----------
  function mergeById(a = [], b = []) {
    const map = new Map();
    (Array.isArray(a) ? a : []).forEach((x) => {
      if (x && typeof x === 'object' && x.id) map.set(x.id, x);
    });
    (Array.isArray(b) ? b : []).forEach((x) => {
      if (!x || typeof x !== 'object' || !x.id) return;
      const existing = map.get(x.id);
      if (!existing) {
        map.set(x.id, x);
      } else {
        const ta = Date.parse(existing.updatedAt || existing.createdAt || 0) || 0;
        const tb = Date.parse(x.updatedAt || x.createdAt || 0) || 0;
        map.set(x.id, tb >= ta ? { ...existing, ...x } : { ...x, ...existing });
      }
    });
    return [...map.values()];
  }

  function mergeObjectsPreferNewer(localObj = {}, remoteObj = {}, preferRemote = true) {
    const l = (localObj && typeof localObj === 'object') ? localObj : {};
    const r = (remoteObj && typeof remoteObj === 'object') ? remoteObj : {};
    return preferRemote ? { ...l, ...r } : { ...r, ...l };
  }

  function mergeStatesSafe(localState, remoteState, remoteUpdatedAt) {
    const local = sanitizeObject(localState || {});
    const remote = sanitizeObject(remoteState || {});
    const lt = Date.parse(local._updatedAt || 0) || 0;
    const rt = Date.parse(remoteUpdatedAt || remote._updatedAt || 0) || 0;
    const preferRemote = rt >= lt;
    const primary = preferRemote ? remote : local;
    const secondary = preferRemote ? local : remote;

    const merged = {
      ...secondary,
      ...primary,
      settings: mergeObjectsPreferNewer(local.settings, remote.settings, preferRemote),
      tasks: mergeById(local.tasks, remote.tasks),
      timeBlocks: mergeById(local.timeBlocks, remote.timeBlocks),
      personalGoals: mergeById(local.personalGoals, remote.personalGoals),
      growthReviews: mergeById(local.growthReviews, remote.growthReviews),
      growthAwards: mergeObjectsPreferNewer(local.growthAwards, remote.growthAwards, preferRemote),
      habits: mergeById(local.habits, remote.habits),
      expenses: mergeById(local.expenses, remote.expenses),
      savingsGoals: mergeById(local.savingsGoals, remote.savingsGoals),
      recurringBills: mergeById(local.recurringBills, remote.recurringBills),
      debts: mergeById(local.debts, remote.debts),
      subjects: mergeById(local.subjects, remote.subjects),
      countdowns: mergeById(local.countdowns, remote.countdowns),
      challenges: mergeById(local.challenges, remote.challenges),
      supplements: mergeById(local.supplements, remote.supplements),
      stickyNotes: mergeById(local.stickyNotes, remote.stickyNotes),
      visionBoard: mergeById(local.visionBoard, remote.visionBoard),
      brainDump: mergeById(local.brainDump, remote.brainDump),
      prayerLogs: mergeObjectsPreferNewer(local.prayerLogs, remote.prayerLogs, preferRemote),
      waterLogs: mergeObjectsPreferNewer(local.waterLogs, remote.waterLogs, preferRemote),
      journal: mergeObjectsPreferNewer(local.journal, remote.journal, preferRemote),
      moveLogs: mergeObjectsPreferNewer(local.moveLogs, remote.moveLogs, preferRemote),
      sleepLogs: mergeObjectsPreferNewer(local.sleepLogs, remote.sleepLogs, preferRemote),
      closedDays: mergeObjectsPreferNewer(local.closedDays, remote.closedDays, preferRemote),
      energyLogs: mergeObjectsPreferNewer(local.energyLogs, remote.energyLogs, preferRemote),
      dailyFocus: mergeObjectsPreferNewer(local.dailyFocus, remote.dailyFocus, preferRemote),
      schedule: (() => {
        const ls = (local.schedule && typeof local.schedule === 'object' && !Array.isArray(local.schedule)) ? local.schedule : {};
        const rs = (remote.schedule && typeof remote.schedule === 'object' && !Array.isArray(remote.schedule)) ? remote.schedule : {};
        const out = {};
        const days = new Set([...Object.keys(ls), ...Object.keys(rs)]);
        days.forEach((d) => {
          out[d] = mergeObjectsPreferNewer(ls[d], rs[d], preferRemote);
        });
        return out;
      })(),
      activeTimer: preferRemote ? (remote.activeTimer || null) : (local.activeTimer || null),
      academy: {
        ...mergeObjectsPreferNewer(local.academy, remote.academy, preferRemote),
        completedSteps: mergeObjectsPreferNewer(local.academy?.completedSteps, remote.academy?.completedSteps, preferRemote),
      },
      _schemaVersion: SCHEMA_VERSION,
      _updatedAt: new Date(Math.max(lt, rt, Date.now())).toISOString(),
    };
    return { merged, conflictDetected: lt > 0 && rt > 0 && lt !== rt };
  }

  // ---------- Hash-Challenge Validator ----------
  function validateSharedChallenge(rawObj) {
    if (!rawObj || typeof rawObj !== 'object') return null;
    const title = String(rawObj.title || '').trim().slice(0, 80);
    const type = String(rawObj.type || '').trim();
    const goal = Math.floor(Number(rawObj.goal));
    if (title.length < 2 || !ALLOWED_CHALLENGE_TYPES.has(type) || !Number.isFinite(goal) || goal < 1 || goal > 100000) {
      return null;
    }
    return { title, type, goal };
  }

  // ---------- Salted PBKDF2-HMAC-SHA256 for PIN / Local Fallback Auth ----------
  function randomHexSalt(bytes = 16) {
    const arr = new Uint8Array(bytes);
    crypto.getRandomValues(arr);
    return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
  }

  async function pbkdf2Hash(secret, saltHex, iterations = 100000) {
    if (window.crypto && crypto.subtle && window.TextEncoder) {
      const enc = new TextEncoder();
      const keyMat = await crypto.subtle.importKey('raw', enc.encode(String(secret)), 'PBKDF2', false, ['deriveBits']);
      const bits = await crypto.subtle.deriveBits(
        { name: 'PBKDF2', salt: enc.encode(String(saltHex)), iterations, hash: 'SHA-256' },
        keyMat,
        256
      );
      return 'pbkdf2_' + iterations + '_' + Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, '0')).join('');
    }
    return null;
  }

  async function hashPin(pin) {
    const salt = randomHexSalt(12);
    const derived = await pbkdf2Hash(`stg_pin::${pin}`, salt, 100000);
    if (derived) return `${salt}$${derived}`;
    return null;
  }

  async function verifyPin(pin, storedHash, legacyHashFn) {
    if (!storedHash) return false;
    if (storedHash.includes('$pbkdf2_')) {
      const [salt, rest] = storedHash.split('$');
      const m = /^pbkdf2_(\d+)_/.exec(rest || '');
      const iters = m ? Number(m[1]) : 100000;
      const calc = await pbkdf2Hash(`stg_pin::${pin}`, salt, iters);
      return Boolean(calc && calc === rest);
    }
    // Legacy fallback verification (will be transparently upgraded on success!)
    if (typeof legacyHashFn === 'function') {
      return legacyHashFn(pin) === storedHash;
    }
    return false;
  }

  // ---------- Safe Export Wrapper with Schema Metadata ----------
  function buildExportPayload(stateObj) {
    const clean = sanitizeObject(stateObj || {});
    return {
      ...clean,
      _exportMeta: {
        app: 'Step to Grow',
        schemaVersion: SCHEMA_VERSION,
        exportedAt: new Date().toISOString(),
      },
    };
  }

  return {
    SCHEMA_VERSION,
    sanitizeObject,
    isSafeHttpUrl,
    safeHttpUrl,
    isSafeRasterDataUrl,
    isSafeAvatarSrc,
    isSafeWallpaperCssValue,
    safeReadJSON,
    createSafetySnapshot,
    validateBackupObject,
    migrateState,
    mergeStatesSafe,
    validateSharedChallenge,
    randomHexSalt,
    pbkdf2Hash,
    hashPin,
    verifyPin,
    buildExportPayload,
  };
})();
