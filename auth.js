/* Local Multi-Account Auth Manager for Step to Grow (Qadam / قَدَم)
 * Note: Stores accounts locally in localStorage with salted SHA-256 hashing.
 * Ready to be swapped/synced with Supabase later for cross-device cloud sync.
 */
window.STG_AUTH = (() => {
  'use strict';

  const USERS_KEY = 'stg_accounts_v1';
  const SESSION_KEY = 'stg_session_v1';
  const LEGACY_V2 = 'yawmi_dashboard_v2';
  const LEGACY_V1 = 'yawmi_dashboard_v1';

  function loadUsers() {
    try { return JSON.parse(localStorage.getItem(USERS_KEY) || '[]'); } catch { return []; }
  }
  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }
  function getSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch { return null; }
  }
  function setSession(user) {
    if (!user) localStorage.removeItem(SESSION_KEY);
    else localStorage.setItem(SESSION_KEY, JSON.stringify({ id: user.id, username: user.username }));
  }
  function makeSalt() {
    try {
      const arr = new Uint8Array(12);
      crypto.getRandomValues(arr);
      return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
    } catch {
      return Math.random().toString(36).slice(2) + Date.now().toString(36);
    }
  }
  function fallbackHash(str) {
    let h1 = 0xdeadbeef ^ str.length, h2 = 0x41c6ce57 ^ str.length;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return 'fb_' + (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
  }
  async function hashPassword(password, salt) {
    const input = `${salt}::${password}::stg_v1`;
    if (window.crypto && crypto.subtle && window.TextEncoder) {
      try {
        const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
        return 'sha_' + Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
      } catch { /* fallback below */ }
    }
    return fallbackHash(input);
  }
  function storageKeyForUser(userId) {
    return `stg_data_${userId}`;
  }
  function getCurrentUser() {
    const sess = getSession();
    if (!sess) return null;
    const users = loadUsers();
    return users.find((u) => u.id === sess.id) || null;
  }
  function hasAnyUsers() {
    return loadUsers().length > 0;
  }

  async function signUp(usernameRaw, password, displayName = '') {
    const username = String(usernameRaw || '').trim().toLowerCase();
    if (username.length < 3) return { ok: false, errorAr: 'اسم المستخدم لازم يكون 3 حروف على الأقل', errorEn: 'Username must be at least 3 characters' };
    if (!/^[a-z0-9_.-]+$/.test(username)) return { ok: false, errorAr: 'استخدم حروف إنجليزية وأرقام فقط في اسم المستخدم', errorEn: 'Use letters, numbers, _ . - only' };
    if (!password || password.length < 4) return { ok: false, errorAr: 'كلمة المرور لازم تكون 4 أحرف على الأقل', errorEn: 'Password must be at least 4 characters' };

    const users = loadUsers();
    if (users.some((u) => u.username === username)) {
      return { ok: false, errorAr: 'اسم المستخدم ده موجود بالفعل — جرب تسجيل الدخول', errorEn: 'Username already exists — try logging in' };
    }

    const salt = makeSalt();
    const passHash = await hashPassword(password, salt);
    const id = 'u_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const user = { id, username, displayName: (displayName || username).trim(), salt, passHash, createdAt: Date.now() };
    users.push(user);
    saveUsers(users);

    // Automatically migrate legacy single-user data into the FIRST created account
    let migrated = false;
    if (users.length === 1) {
      const legacy = localStorage.getItem(LEGACY_V2) || localStorage.getItem(LEGACY_V1);
      if (legacy) {
        localStorage.setItem(storageKeyForUser(id), legacy);
        migrated = true;
      }
    }

    setSession(user);
    return { ok: true, user, migrated };
  }

  async function login(usernameRaw, password) {
    const username = String(usernameRaw || '').trim().toLowerCase();
    const users = loadUsers();
    const user = users.find((u) => u.username === username);
    if (!user) return { ok: false, errorAr: 'اسم المستخدم غير موجود', errorEn: 'Username not found' };
    const hash = await hashPassword(password || '', user.salt);
    if (hash !== user.passHash) return { ok: false, errorAr: 'كلمة المرور غير صحيحة', errorEn: 'Incorrect password' };
    setSession(user);
    return { ok: true, user };
  }

  function logout() {
    setSession(null);
  }

  function listUsernames() {
    return loadUsers().map((u) => u.username);
  }

  function getActiveStorageKey() {
    const u = getCurrentUser();
    return u ? storageKeyForUser(u.id) : LEGACY_V2;
  }

  return {
    getCurrentUser,
    hasAnyUsers,
    signUp,
    login,
    logout,
    listUsernames,
    getActiveStorageKey,
    storageKeyForUser,
  };
})();
