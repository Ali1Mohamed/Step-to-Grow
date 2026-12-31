/* Legacy Local Profile & Migration Helper for Step to Grow (Qadam / قَدَم)
 * SECURITY POLICY:
 * - Supabase Auth (cloud.js) is the ONLY password authentication provider.
 * - Local password authentication, password hashing, and custom fallback hashes
 *   have been REMOVED completely.
 * - NO password hashes or salts are ever stored in localStorage.
 * - Existing legacy accounts and ALL their data keys (stg_data_*, yawmi_dashboard_*)
 *   are preserved non-destructively so users can migrate smoothly to Supabase Auth.
 */
window.STG_AUTH = (() => {
  'use strict';

  const USERS_KEY = 'stg_accounts_v1';
  const SESSION_KEY = 'stg_session_v1';
  const LEGACY_V2 = 'yawmi_dashboard_v2';
  const LEGACY_V1 = 'yawmi_dashboard_v1';

  function loadRawProfiles() {
    try {
      const parsed = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  // Non-destructively strips legacy passHash/salt fields while keeping profile metadata & data intact.
  function sanitizeLegacyAccounts() {
    const raw = loadRawProfiles();
    let changed = false;
    const cleaned = raw.map((u) => {
      if (!u || typeof u !== 'object') { changed = true; return null; }
      const hadSecret = ('passHash' in u) || ('salt' in u) || ('password' in u);
      if (hadSecret) changed = true;
      return {
        id: String(u.id || ''),
        username: String(u.username || '').trim().toLowerCase(),
        displayName: String(u.displayName || u.username || '').trim(),
        createdAt: Number(u.createdAt) || Date.now(),
        legacyMigratedAt: u.legacyMigratedAt || (hadSecret ? new Date().toISOString() : undefined),
      };
    }).filter((u) => u && u.id && u.username);

    if (changed) {
      try {
        localStorage.setItem(USERS_KEY, JSON.stringify(cleaned));
      } catch { /* preserve existing state if quota exceeded */ }
    }
    return { cleaned, strippedSecrets: changed };
  }

  // Run non-destructive secret scrub immediately on module load
  sanitizeLegacyAccounts();

  function getSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch { return null; }
  }

  function clearSession() {
    try { localStorage.removeItem(SESSION_KEY); } catch {}
  }

  function storageKeyForUser(userId) {
    return `stg_data_${String(userId || '').replace(/[^a-zA-Z0-9_-]/g, '')}`;
  }

  function getCurrentUser() {
    // Returns legacy metadata only if a prior session existed; never grants password-based access.
    const sess = getSession();
    if (!sess || !sess.id) return null;
    const profiles = sanitizeLegacyAccounts().cleaned;
    return profiles.find((u) => u.id === sess.id) || null;
  }

  function hasAnyUsers() {
    return sanitizeLegacyAccounts().cleaned.length > 0;
  }

  function listLegacyProfiles() {
    return sanitizeLegacyAccounts().cleaned.map((u) => ({
      id: u.id,
      username: u.username,
      displayName: u.displayName,
      hasData: Boolean(localStorage.getItem(storageKeyForUser(u.id))),
    }));
  }

  function listUsernames() {
    return sanitizeLegacyAccounts().cleaned.map((u) => u.username);
  }

  function readLegacyData(userId) {
    const key = userId ? storageKeyForUser(userId) : null;
    const raw = (key && localStorage.getItem(key)) || localStorage.getItem(LEGACY_V2) || localStorage.getItem(LEGACY_V1);
    if (!raw) return null;
    try {
      return window.STG_SEC ? window.STG_SEC.validateBackupObject(raw) : { ok: true, data: JSON.parse(raw) };
    } catch {
      return null;
    }
  }

  // Explicitly disabled — all password authentication MUST go through Supabase Auth (cloud.js).
  async function signUp() {
    return {
      ok: false,
      cloudRequired: true,
      errorAr: 'تم إيقاف إنشاء الحسابات المحلية بكلمة مرور لحماية بياناتك. استخدم الإنترنت لإنشاء حساب سحابي آمن عبر Supabase أو ادخل في وضع الضيف (بدون كلمة مرور).',
      errorEn: 'Local password accounts are disabled for security. Please connect to create a Supabase Auth account, or use password-free Guest Mode.',
    };
  }

  async function login() {
    return {
      ok: false,
      cloudRequired: true,
      errorAr: 'تم إيقاف تسجيل الدخول المحلي بكلمة مرور لحماية بياناتك. سجّل دخولك عبر Supabase Auth (بياناتك المحلية القديمة محفوظة بالكامل ويمكن ترحيلها لحسابك السحابي).',
      errorEn: 'Local password login is disabled for security. Please sign in with Supabase Auth (all legacy local data is preserved safely for migration).',
    };
  }

  function logout() {
    clearSession();
  }

  function getActiveStorageKey() {
    const u = getCurrentUser();
    return u ? storageKeyForUser(u.id) : LEGACY_V2;
  }

  return {
    getCurrentUser,
    hasAnyUsers,
    sanitizeLegacyAccounts,
    listLegacyProfiles,
    readLegacyData,
    signUp,
    login,
    logout,
    listUsernames,
    getActiveStorageKey,
    storageKeyForUser,
  };
})();
