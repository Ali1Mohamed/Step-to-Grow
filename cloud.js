/* Supabase Cloud Sync Module for Step to Grow (Qadam / قَدَم)
 * Uses the public Publishable key + Row Level Security (RLS) so each user
 * can ONLY read and write their own row in public.user_states.
 */
window.STG_CLOUD = (() => {
  'use strict';

  const SUPABASE_URL = 'https://nuwfpuloxtygxhhccrkn.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_vhjEcHCKbOXJUarXz-u8jQ_ZjheiaYp';
  const TABLE = 'user_states';

  let client = null;
  let pushTimer = null;
  let retryTimer = null;
  let realtimeChan = null;
  let pendingGetState = null;
  let pendingUserId = null;
  let retryCount = 0;
  let statusCb = null;
  let lastError = '';
  let pushInFlight = false;
  let authListenerBound = false;

  const DIRTY_PREFIX = 'stg_pending_sync_';
  function dirtyKey(userId) { return `${DIRTY_PREFIX}${String(userId || '').replace(/[^a-zA-Z0-9_-]/g, '')}`; }
  function markDirty(userId, reason = 'edit') {
    if (!userId) return;
    try { localStorage.setItem(dirtyKey(userId), JSON.stringify({ at: new Date().toISOString(), reason })); } catch {}
  }
  function clearDirty(userId) {
    if (!userId) return;
    try { localStorage.removeItem(dirtyKey(userId)); } catch {}
  }
  function hasPendingFor(userId) {
    if (!userId) return Boolean(pendingUserId && pendingGetState);
    if (pendingUserId === userId && pendingGetState) return true;
    try { return Boolean(localStorage.getItem(dirtyKey(userId))); } catch { return false; }
  }

  function setStatus(status, label) {
    if (typeof statusCb === 'function') statusCb(status, label);
  }
  function getLastError() { return lastError; }

  function onStatus(cb) {
    statusCb = cb;
  }

  function getClient() {
    if (client) return client;
    if (!window.supabase || typeof window.supabase.createClient !== 'function') return null;
    try {
      client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      });
      return client;
    } catch {
      return null;
    }
  }

  function isAvailable() {
    return Boolean(getClient());
  }

  function toAuthEmail(usernameOrEmail) {
    const raw = String(usernameOrEmail || '').trim().toLowerCase();
    if (raw.includes('@')) return raw;
    return `${raw.replace(/[^a-z0-9_.-]/g, '')}@steptogrow.app`;
  }

  function formatDisplayUser(user) {
    if (!user) return null;
    const email = user.email || '';
    const isPseudo = email.endsWith('@steptogrow.app');
    const username = (user.user_metadata && user.user_metadata.username)
      || (isPseudo ? email.replace('@steptogrow.app', '') : email.split('@')[0]);
    const displayName = (user.user_metadata && user.user_metadata.display_name) || username;
    return { id: user.id, username, displayName, email, isCloud: true };
  }

  async function getSessionUser(verifyWithServer = false) {
    const sb = getClient();
    if (!sb) return null;
    try {
      const { data, error } = await sb.auth.getSession();
      if (error || !data || !data.session || !data.session.user) return null;
      if (verifyWithServer && navigator.onLine) {
        const check = await sb.auth.getUser();
        if (check.error || !check.data || !check.data.user) {
          return null;
        }
        return formatDisplayUser(check.data.user);
      }
      return formatDisplayUser(data.session.user);
    } catch {
      return null;
    }
  }

  async function signUp(usernameOrEmail, password, displayName = '') {
    const sb = getClient();
    if (!sb) return { ok: false, offline: true, errorAr: 'لا يوجد اتصال بالسحابة حالياً', errorEn: 'Cloud unavailable' };
    const cleanInput = String(usernameOrEmail || '').trim().toLowerCase();
    if (cleanInput.length < 3) return { ok: false, errorAr: 'اسم المستخدم لازم يكون 3 حروف على الأقل', errorEn: 'Username must be at least 3 characters' };
    if (!password || password.length < 6) return { ok: false, errorAr: 'كلمة المرور في السحابة لازم تكون 6 أحرف على الأقل', errorEn: 'Cloud password must be at least 6 characters' };

    if (!cleanInput.includes('@') && !/^[a-z0-9_.-]+$/.test(cleanInput)) {
      return { ok: false, errorAr: 'اسم المستخدم لازم يكون حروف إنجليزي أو أرقام بس (من غير مسافات)، أو اكتب إيميلك', errorEn: 'Username can only use English letters and numbers (no spaces), or use your email' };
    }
    const email = toAuthEmail(cleanInput);
    const username = cleanInput.includes('@') ? cleanInput.split('@')[0] : cleanInput;
    try {
      const { data, error } = await sb.auth.signUp({
        email,
        password,
        options: { data: { username, display_name: (displayName || username).trim() } },
      });
      if (error) {
        return { ok: false, errorAr: error.message, errorEn: error.message };
      }
      if (!data.session && data.user) {
        return {
          ok: false,
          needsConfirm: true,
          errorAr: 'تم إنشاء الحساب! من لوحة Supabase اذهب إلى Authentication → Email وأغلق Confirm email (أو أكّد بريدك الإلكتروني).',
          errorEn: 'Account created! Disable "Confirm email" in Supabase Auth settings (or confirm your email) to log in immediately.',
        };
      }
      return { ok: true, user: formatDisplayUser(data.user) };
    } catch (e) {
      return { ok: false, offline: true, errorAr: 'تعذّر الاتصال بـ Supabase — تأكد من الإنترنت', errorEn: 'Could not reach Supabase' };
    }
  }

  async function login(usernameOrEmail, password) {
    const sb = getClient();
    if (!sb) return { ok: false, offline: true, errorAr: 'لا يوجد اتصال بالسحابة حالياً', errorEn: 'Cloud unavailable' };
    const email = toAuthEmail(usernameOrEmail);
    try {
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error) {
        return { ok: false, errorAr: error.message, errorEn: error.message };
      }
      return { ok: true, user: formatDisplayUser(data.user) };
    } catch {
      return { ok: false, offline: true, errorAr: 'تعذّر الاتصال بـ Supabase', errorEn: 'Could not reach Supabase' };
    }
  }

  function subscribeRealtime(userId, onRemoteUpdate) {
    unsubscribeRealtime();
    const sb = getClient();
    if (!sb || !userId) return;
    try {
      realtimeChan = sb
        .channel(`stg-sync-${userId}`)
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: TABLE,
          filter: `user_id=eq.${userId}`,
        }, (payload) => {
          if (payload && payload.new && payload.new.data && !hasPending()) {
            setStatus('synced', 'Synced');
            if (typeof onRemoteUpdate === 'function') {
              onRemoteUpdate(payload.new.data, payload.new.updated_at);
            }
          }
        })
        .subscribe();
    } catch { /* ignore if Realtime disabled */ }
  }

  function unsubscribeRealtime() {
    if (realtimeChan) {
      try {
        const sb = getClient();
        if (sb) sb.removeChannel(realtimeChan);
      } catch {}
      realtimeChan = null;
    }
  }

  async function removeLeaderboard(userId) {
    const sb = getClient();
    if (!sb || !userId) return { ok: false };
    try {
      const { error } = await sb.from('leaderboard').delete().eq('user_id', userId);
      return { ok: !error };
    } catch { return { ok: false }; }
  }

  async function logout() {
    clearTimeout(pushTimer);
    clearTimeout(retryTimer);
    unsubscribeRealtime();
    const sb = getClient();
    if (sb) {
      try { await sb.auth.signOut(); } catch { /* ignore */ }
    }
  }

  async function pullState(userId) {
    const sb = getClient();
    if (!sb || !userId) return { ok: false };
    setStatus('syncing', 'Syncing...');
    try {
      const { data, error } = await sb
        .from(TABLE)
        .select('data, updated_at')
        .eq('user_id', userId)
        .maybeSingle();
      if (error) {
        lastError = error.message || 'Sync error';
        const isAuthErr = /jwt|expired|unauthoriz|row-level security|permission/i.test(lastError);
        setStatus('error', isAuthErr ? 'Permission/Session error' : lastError);
        return { ok: false, error: lastError, authError: isAuthErr };
      }
      const cleanState = (data && data.data && window.STG_SEC) ? window.STG_SEC.sanitizeObject(data.data) : (data ? data.data : null);
      setStatus('synced', 'Synced');
      return { ok: true, state: cleanState, updatedAt: data ? data.updated_at : null };
    } catch {
      setStatus('offline', 'Offline');
      return { ok: false, offline: true };
    }
  }

  async function pushStateNow(userId, stateObj) {
    const sb = getClient();
    if (!sb || !userId || !stateObj || typeof stateObj !== 'object' || Array.isArray(stateObj)) return { ok: false };
    if (pushInFlight) return { ok: false, busy: true };
    if (!navigator.onLine) {
      markDirty(userId, 'offline_push');
      setStatus('offline', 'Offline');
      return { ok: false, offline: true };
    }
    pushInFlight = true;
    setStatus('syncing', 'Syncing...');
    try {
      const safePayload = window.STG_SEC ? window.STG_SEC.sanitizeObject(stateObj) : stateObj;
      const { error } = await sb
        .from(TABLE)
        .upsert(
          { user_id: userId, data: safePayload, updated_at: new Date().toISOString() },
          { onConflict: 'user_id' }
        );
      if (error) {
        lastError = error.message || 'Sync error';
        markDirty(userId, 'push_error');
        const isAuthErr = /jwt|expired|unauthoriz|row-level security|permission/i.test(lastError);
        setStatus('error', isAuthErr ? 'Permission/Session error' : lastError);
        return { ok: false, error: lastError, authError: isAuthErr };
      }
      lastError = '';
      retryCount = 0;
      clearDirty(userId);
      clearTimeout(retryTimer);
      setStatus('synced', 'Synced');
      return { ok: true };
    } catch {
      lastError = 'Offline';
      markDirty(userId, 'network_exc');
      setStatus('offline', 'Offline');
      return { ok: false, offline: true };
    } finally {
      pushInFlight = false;
    }
  }

  function schedulePush(userId, getStateFn) {
    if (!userId || !isAvailable()) return;
    pendingUserId = userId;
    pendingGetState = getStateFn;
    markDirty(userId, 'scheduled');
    pendingGetState = getStateFn;
    clearTimeout(pushTimer);
    clearTimeout(retryTimer);
    if (!navigator.onLine) {
      setStatus('offline', 'Offline');
      return;
    }
    setStatus('syncing', 'Pending...');
    pushTimer = setTimeout(async () => {
      const res = await pushStateNow(userId, getStateFn());
      if (res.ok) {
        pendingUserId = null;
        pendingGetState = null;
      } else if (res.offline) {
        setStatus('offline', 'Offline');
      } else if (retryCount < 3) {
        retryCount++;
        setStatus('error', res.error || 'Sync failed — retrying');
        const delay = retryCount * 4000;
        retryTimer = setTimeout(() => {
          if (pendingUserId && pendingGetState) schedulePush(pendingUserId, pendingGetState);
        }, delay);
      } else {
        setStatus('error', res.error || 'Sync failed');
      }
    }, 900);
  }

  function flushPending() {
    if (pendingUserId && pendingGetState) {
      clearTimeout(pushTimer);
      pushStateNow(pendingUserId, pendingGetState());
      pendingUserId = null;
      pendingGetState = null;
    }
  }

  function hasPending() {
    return Boolean(pendingUserId && pendingGetState);
  }

  async function publishLeaderboard(userId, profile) {
    const sb = getClient();
    if (!sb || !userId || !profile) return { ok: false };
    try {
      const { error } = await sb.from('leaderboard').upsert({
        user_id: userId,
        display_name: String(profile.displayName || 'Achiever').slice(0, 40),
        level: Number(profile.level) || 1,
        xp: Number(profile.xp) || 0,
        streak: Number(profile.streak) || 0,
        trees: Number(profile.trees) || 0,
        prayers: Number(profile.prayers) || 0,
        is_public: true,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id' });
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    } catch { return { ok: false }; }
  }

  async function fetchLeaderboard(limit = 20) {
    const sb = getClient();
    if (!sb) return { ok: false, offline: true };
    try {
      const { data, error } = await sb
        .from('leaderboard')
        .select('user_id, display_name, level, xp, streak, trees, prayers')
        .order('xp', { ascending: false })
        .limit(limit);
      if (error) return { ok: false, error: error.message };
      return { ok: true, rows: data || [] };
    } catch { return { ok: false, offline: true }; }
  }

  function getRedirectUrl() {
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
      return window.location.origin + window.location.pathname;
    }
    return 'https://ali1mohamed.github.io/Step-to-Grow/';
  }

  async function signInWithGoogle() {
    const sb = getClient();
    if (!sb) return { ok: false, offline: true };
    try {
      const { error } = await sb.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: getRedirectUrl() },
      });
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    } catch { return { ok: false, offline: true }; }
  }

  async function resetPassword(emailOrUser) {
    const raw = String(emailOrUser || '').trim().toLowerCase();
    const isRealEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw) && !raw.endsWith('@steptogrow.app');
    if (!isRealEmail) {
      return {
        ok: false,
        errorAr: 'لازم تكتب بريد إلكتروني حقيقي (مثل Gmail) مش اسم مستخدم فقط، عشان يوصل عليه رابط الاستعادة.',
        errorEn: 'Please enter a real email address (e.g. Gmail) so we can send the reset link.',
      };
    }
    const sb = getClient();
    if (!sb) return { ok: false, offline: true, errorAr: 'لا يوجد اتصال بـ Supabase حالياً — تأكد من الإنترنت.', errorEn: 'Cloud unavailable — check your internet connection.' };
    try {
      const { error } = await sb.auth.resetPasswordForEmail(raw, {
        redirectTo: getRedirectUrl(),
      });
      if (error) {
        const msg = String(error.message || '');
        const ar = /rate limit/i.test(msg)
          ? 'تم إرسال طلبات كثيرة — انتظر دقيقة وجرّب تاني.'
          : (msg || 'تعذّر إرسال الرابط — تأكد من الإيميل وإعدادات البريد في Supabase.');
        return { ok: false, error: msg, errorAr: ar, errorEn: msg };
      }
      return { ok: true };
    } catch {
      return { ok: false, offline: true, errorAr: 'تعذّر الاتصال بالسحابة — تأكد من الإنترنت.', errorEn: 'Could not reach Supabase.' };
    }
  }

  function onPasswordRecovery(cb) {
    const sb = getClient();
    if (!sb || typeof cb !== 'function') return;
    try {
      sb.auth.onAuthStateChange((event) => {
        if (event === 'PASSWORD_RECOVERY') cb();
      });
    } catch {}
    if (/type=recovery/i.test(window.location.hash || '')) {
      setTimeout(() => cb(), 300);
    }
  }

  async function updateUserPassword(newPassword) {
    const sb = getClient();
    if (!sb) return { ok: false, offline: true };
    try {
      const { error } = await sb.auth.updateUser({ password: newPassword });
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    } catch { return { ok: false, offline: true }; }
  }

  function onSessionExpired(cb) {
    const sb = getClient();
    if (!sb || typeof cb !== 'function' || authListenerBound) return;
    authListenerBound = true;
    try {
      sb.auth.onAuthStateChange((event, session) => {
        if (event === 'SIGNED_OUT' || (event === 'TOKEN_REFRESHED' && !session)) {
          unsubscribeRealtime();
          cb(event);
        }
      });
    } catch {}
  }

  return {
    SUPABASE_URL,
    isAvailable,
    onStatus,
    getLastError,
    hasPending,
    hasPendingFor,
    markDirty,
    clearDirty,
    getSessionUser,
    signUp,
    login,
    signInWithGoogle,
    resetPassword,
    onPasswordRecovery,
    onSessionExpired,
    updateUserPassword,
    logout,
    pullState,
    pushStateNow,
    schedulePush,
    flushPending,
    publishLeaderboard,
    fetchLeaderboard,
    removeLeaderboard,
    subscribeRealtime,
    unsubscribeRealtime,
  };
})();
