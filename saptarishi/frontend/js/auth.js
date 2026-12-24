// Copyright © 2018-2026 Raviramamangalam Group Pvt Ltd. All rights reserved.
/** Login, registration, guest id, and API fetch for Saptarishi. */

(function authModule(global) {
  const STORAGE_TOKEN = "saptarishi_auth_token";
  const STORAGE_USER = "saptarishi_user";
  const STORAGE_USAGE = "saptarishi_usage";
  const STORAGE_GUEST = "saptarishi_guest_id";
  const STORAGE_VIEW_COUNT = "saptarishi_view_count";
  const STORAGE_KUNDALI_CACHE = "saptarishi_kundali_cache_v2";
  const STORAGE_AUSPICIOUS_CACHE = "saptarishi_auspicious_cache";
  const STORAGE_VIEW_RECORDED = "saptarishi_view_recorded_session";
  const SCAN_CACHE_MAX_ENTRIES = 5;
  let cachedDbBirthViews = null;
  let cachedDbAccounts = null;
  let dbBirthViewsPromise = null;

  const AC = typeof SAPTARISHI_CONSTANTS !== "undefined" ? SAPTARISHI_CONSTANTS : null;
  if (!AC) return;

  function normalizeUsage(usage) {
    if (!usage || typeof usage !== "object") return usage;
    if (usage.is_premium) {
      const tier = usage.premium_tier || "unlimited";
      if (tier === "pack_299") {
        const limit = Number(AC.PREMIUM_PACK_QUERY_LIMIT) || 6;
        const used = Number(usage.queries_used) || 0;
        const remaining = Math.max(0, limit - used);
        return {
          ...usage,
          is_premium: true,
          premium_tier: "pack_299",
          // Unlock is per paid birth; do not treat pack remaining as global unlock.
          remedy_unlocked: Boolean(usage.remedy_unlocked),
          query_limit: limit,
          queries_used: used,
          queries_remaining: remaining,
          kundali_limit: limit,
          auspicious_limit: limit,
          kundali_remaining: remaining,
          auspicious_remaining: remaining
        };
      }
      return {
        ...usage,
        is_premium: true,
        premium_tier: "unlimited",
        remedy_unlocked: true,
        premium_expires_at: usage.premium_expires_at || null,
        kundali_limit: null,
        auspicious_limit: null,
        kundali_remaining: null,
        auspicious_remaining: null,
        query_limit: null,
        queries_used: null,
        queries_remaining: null
      };
    }
    // Only treat explicit logged-in sessions as unlimited (API sets is_guest: false).
    if (usage.is_guest === false) {
      // Logged-in non-premium: unlimited scans; remedies unlock with Premium.
      return {
        ...usage,
        is_guest: false,
        is_premium: false,
        remedy_unlocked: Boolean(usage.remedy_unlocked),
        queries_used: null,
        query_limit: null,
        queries_remaining: null,
        kundali_limit: null,
        auspicious_limit: null,
        kundali_remaining: null,
        auspicious_remaining: null,
        kundali_used: Number(usage.kundali_used) || 0,
        auspicious_used: Number(usage.auspicious_used) || 0
      };
    }
    const limit = AC.MAX_FREE_QUERIES_PER_GUEST;
    const kUsed = Number(usage.kundali_used) || 0;
    const aUsed = Number(usage.auspicious_used) || 0;
    const totalUsed =
      usage.queries_used != null ? Number(usage.queries_used) : kUsed + aUsed;
    const remaining = Math.max(
      0,
      usage.queries_remaining != null
        ? Number(usage.queries_remaining)
        : limit - totalUsed
    );
    return {
      ...usage,
      is_guest: true,
      remedy_unlocked: false,
      queries_used: totalUsed,
      query_limit: usage.query_limit ?? limit,
      queries_remaining: remaining,
      kundali_limit: limit,
      auspicious_limit: limit,
      kundali_remaining: remaining,
      auspicious_remaining: remaining
    };
  }

  function isLocalDevUi() {
    if (
      document.documentElement.classList.contains("saptarishi-native-app") ||
      /SaptarishiNativeApp/i.test(navigator.userAgent || "")
    ) {
      return false;
    }
    const host = window.location.hostname;
    return (
      window.location.protocol === "file:" ||
      host === "localhost" ||
      host === "127.0.0.1"
    );
  }

  function apiOrigin() {
    if (isLocalDevUi()) {
      return `http://localhost:${AC.FLASK_PORT}`;
    }
    return String(AC.PRODUCTION_API_ORIGIN).replace(/\/$/, "");
  }

  function getGuestId() {
    let id = localStorage.getItem(STORAGE_GUEST);
    if (!id) {
      id =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? `g_${crypto.randomUUID()}`
          : `g_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
      localStorage.setItem(STORAGE_GUEST, id);
    }
    return id;
  }

  /** Persist login like a native app (survives app restart / WebView recycle). */
  function migrateLegacySessionStorage() {
    try {
      const token = sessionStorage.getItem(STORAGE_TOKEN);
      if (token && !localStorage.getItem(STORAGE_TOKEN)) {
        localStorage.setItem(STORAGE_TOKEN, token);
      }
      const user = sessionStorage.getItem(STORAGE_USER);
      if (user && !localStorage.getItem(STORAGE_USER)) {
        localStorage.setItem(STORAGE_USER, user);
      }
      const usage = sessionStorage.getItem(STORAGE_USAGE);
      if (usage && !localStorage.getItem(STORAGE_USAGE)) {
        localStorage.setItem(STORAGE_USAGE, usage);
      }
      sessionStorage.removeItem(STORAGE_TOKEN);
      sessionStorage.removeItem(STORAGE_USER);
      sessionStorage.removeItem(STORAGE_USAGE);
    } catch {
      /* ignore quota / private mode */
    }
  }

  migrateLegacySessionStorage();

  function getToken() {
    return localStorage.getItem(STORAGE_TOKEN) || sessionStorage.getItem(STORAGE_TOKEN) || "";
  }

  function getUser() {
    try {
      const raw =
        localStorage.getItem(STORAGE_USER) || sessionStorage.getItem(STORAGE_USER);
      return raw ? normalizeUsage(JSON.parse(raw)) : null;
    } catch {
      return null;
    }
  }

  function getUsage() {
    const user = getUser();
    if (user) return user;
    try {
      const raw =
        localStorage.getItem(STORAGE_USAGE) || sessionStorage.getItem(STORAGE_USAGE);
      return raw ? normalizeUsage(JSON.parse(raw)) : null;
    } catch {
      return null;
    }
  }

  function setUsage(usage) {
    if (!usage) return;
    const normalized = normalizeUsage(usage);
    if (normalized.is_guest) {
      localStorage.setItem(STORAGE_USAGE, JSON.stringify(normalized));
      sessionStorage.removeItem(STORAGE_USAGE);
    } else {
      localStorage.removeItem(STORAGE_USAGE);
      sessionStorage.removeItem(STORAGE_USAGE);
      setSession(getToken(), normalized);
    }
  }

  function setSession(token, user) {
    if (token) {
      localStorage.setItem(STORAGE_TOKEN, token);
      sessionStorage.removeItem(STORAGE_TOKEN);
    }
    if (user) {
      localStorage.setItem(STORAGE_USER, JSON.stringify(normalizeUsage(user)));
      sessionStorage.removeItem(STORAGE_USER);
    }
  }

  function clearSession() {
    localStorage.removeItem(STORAGE_TOKEN);
    localStorage.removeItem(STORAGE_USER);
    localStorage.removeItem(STORAGE_USAGE);
    sessionStorage.removeItem(STORAGE_TOKEN);
    sessionStorage.removeItem(STORAGE_USER);
    sessionStorage.removeItem(STORAGE_USAGE);
    clearDbBirthViewsCache();
  }

  async function parseJsonResponse(response) {
    const text = await response.text();
    try {
      return JSON.parse(text);
    } catch {
      if (response.status === 404) {
        throw new Error(
          `API route not found (HTTP 404). Deploy the latest Saptarishi API — ${response.url || "premium endpoint missing"}.`
        );
      }
      throw new Error(
        `API returned HTML (HTTP ${response.status}). Restart Flask on port ${AC.FLASK_PORT}.`
      );
    }
  }

  async function apiFetch(path, options = {}) {
    const headers = { ...(options.headers || {}) };
    headers[AC.GUEST_ID_HEADER] = getGuestId();
    const token = getToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    if (options.body && !headers["Content-Type"]) {
      headers["Content-Type"] = "application/json";
    }
    let response;
    try {
      response = await fetch(`${apiOrigin()}${path}`, {
        ...options,
        headers
      });
    } catch (err) {
      const origin = apiOrigin();
      const hint = isLocalDevUi()
        ? `Cannot reach API at ${origin}. Start Flask on port ${AC.FLASK_PORT}.`
        : `Cannot reach API at ${origin}. Check your connection, or wait if the API was just updated.`;
      throw new Error(err?.message === "Failed to fetch" ? hint : err.message || hint);
    }
    const payload = await parseJsonResponse(response);
    if (!response.ok) {
      const err = new Error(payload.error || `HTTP ${response.status}`);
      err.status = response.status;
      err.payload = payload;
      err.premiumRequired = Boolean(payload.premium_required);
      err.loginRequired = Boolean(payload.login_required) || response.status === 401;
      throw err;
    }
    return payload;
  }

  function loginPagePath() {
    const C =
      typeof SAPTARISHI_CONSTANTS !== "undefined"
        ? SAPTARISHI_CONSTANTS
        : global.SAPTARISHI_CONSTANTS;
    const map = C && C.PAGE_FILE_TO_PATH;
    const base = (map && map["kundali.html"]) || "/kundali";
    return `${base}?auth=login`;
  }

  function requireAuth() {
    return Boolean(getToken());
  }

  async function ensureAuth(options = {}) {
    if (getToken()) return true;
    if (global.SaptarishiAuthModal) {
      await global.SaptarishiAuthModal.open({
        tab: options.tab || "login",
        required: Boolean(options.required),
        reason: options.reason || "",
        message: options.message || "Sign in to continue."
      });
      return Boolean(getToken());
    }
    return false;
  }

  async function requireLoginForCharts(options = {}) {
    const message =
      options.message ||
      AC.LOGIN_REQUIRED_FOR_CHART_MESSAGE ||
      "Register or sign in to generate a kundali.";
    if (getToken()) return true;
    return ensureAuth({
      tab: options.tab || "register",
      required: true,
      message
    });
  }

  async function refreshMe() {
    const tokenAtStart = getToken();
    if (!tokenAtStart) {
      return fetchUsage();
    }
    const payload = await apiFetch(AC.API_AUTH_ME_PATH);
    if (getToken() !== tokenAtStart) {
      return { user: getUser(), usage: getUsage() };
    }
    if (payload.user) setSession(getToken(), payload.user);
    if (payload.usage) setUsage(payload.usage);
    return payload;
  }

  async function fetchUsage() {
    if (!getToken()) {
      const cached = getUsage();
      if (cached && cached.query_limit != null) {
        return { usage: cached };
      }
    }
    try {
      const payload = await apiFetch(AC.API_USAGE_PATH);
      if (payload.usage) setUsage(payload.usage);
      return payload;
    } catch {
      return { usage: getUsage() };
    }
  }

  async function login(mobile, password) {
    const payload = await apiFetch(AC.API_AUTH_LOGIN_PATH, {
      method: "POST",
      body: JSON.stringify({ mobile, password })
    });
    setSession(payload.token, payload.user);
    if (payload.user) setUsage(payload.user);
    return payload;
  }

  async function register(name, mobile, email, password, confirmPassword) {
    const payload = await apiFetch(AC.API_AUTH_REGISTER_PATH, {
      method: "POST",
      body: JSON.stringify({
        name,
        mobile,
        email,
        password,
        confirm_password: confirmPassword
      })
    });
    return payload;
  }

  /** Send OTP next to Mobile or Email on the Register form. */
  async function sendSignupCode(channel, target, name) {
    return apiFetch(AC.API_AUTH_SIGNUP_CODE_PATH || "/api/auth/signup/code", {
      method: "POST",
      body: JSON.stringify({ channel, target, name: name || "" })
    });
  }

  /** Login tab, OTP option: send a code on WhatsApp to a registered mobile. */
  async function sendLoginCode(mobile) {
    return apiFetch(AC.API_AUTH_LOGIN_CODE_PATH || "/api/auth/login/code", {
      method: "POST",
      body: JSON.stringify({ mobile })
    });
  }

  /** Login tab, OTP option: sign in with the code. */
  async function loginWithCode(mobile, otp) {
    const payload = await apiFetch(AC.API_AUTH_LOGIN_VERIFY_PATH || "/api/auth/login/verify", {
      method: "POST",
      body: JSON.stringify({ mobile, otp })
    });
    setSession(payload.token, payload.user);
    if (payload.user) setUsage(payload.user);
    return payload;
  }

  /** Verify a Register-form code; the reply carries the proof for the Set Password step. */
  async function verifySignupCode(channel, target, otp) {
    return apiFetch(AC.API_AUTH_SIGNUP_VERIFY_PATH || "/api/auth/signup/verify", {
      method: "POST",
      body: JSON.stringify({ channel, target, otp })
    });
  }

  /** Set Password step: creates the account once the mobile or the email is verified. */
  async function registerVerified({ name, mobile, email, password, confirmPassword, mobileProof, emailProof }) {
    return apiFetch(AC.API_AUTH_REGISTER_PATH, {
      method: "POST",
      body: JSON.stringify({
        name,
        mobile,
        email,
        password,
        confirm_password: confirmPassword,
        mobile_proof: mobileProof || "",
        email_proof: emailProof || ""
      })
    });
  }

  async function resendEmailVerification(mobile, password) {
    return apiFetch(AC.API_AUTH_EMAIL_RESEND_PATH, {
      method: "POST",
      body: JSON.stringify({ mobile, password })
    });
  }

  async function verifyEmail(mobile, otp) {
    return apiFetch(AC.API_AUTH_EMAIL_VERIFY_PATH, {
      method: "POST",
      body: JSON.stringify({ mobile, otp })
    });
  }

  async function fetchProfile() {
    return apiFetch(AC.API_AUTH_PROFILE_PATH);
  }

  /** Profile page: send a code to the new mobile (WhatsApp) or the new email. Check it with verifySignupCode. */
  async function sendProfileCode(channel, target) {
    return apiFetch(AC.API_AUTH_PROFILE_CODE_PATH || "/api/auth/profile/code", {
      method: "POST",
      body: JSON.stringify({ channel, target })
    });
  }

  /** Save the profile. A changed mobile or email needs the proof from its verified code. */
  async function updateProfile(name, mobile, email, lifeEvents, proofs) {
    const payload = await apiFetch(AC.API_AUTH_PROFILE_UPDATE_PATH, {
      method: "POST",
      body: JSON.stringify({
        name,
        mobile,
        email,
        [AC.LIFE_EVENTS_FIELD_KEY || "Give 3 major life events with dates"]: lifeEvents,
        mobile_proof: (proofs && proofs.mobile) || "",
        email_proof: (proofs && proofs.email) || ""
      })
    });
    if (payload.user) setSession(getToken(), payload.user);
    if (payload.usage) setUsage(payload.usage);
    global.dispatchEvent(
      new CustomEvent("saptarishi-auth-changed", {
        detail: { user: getUser(), usage: getUsage() }
      })
    );
    return payload;
  }

  async function updatePassword(currentPassword, newPassword, confirmPassword) {
    return apiFetch(AC.API_AUTH_PASSWORD_UPDATE_PATH, {
      method: "POST",
      body: JSON.stringify({
        current_password: currentPassword,
        new_password: newPassword,
        confirm_password: confirmPassword
      })
    });
  }

  async function forgotPassword(mobile, email) {
    return apiFetch(AC.API_AUTH_PASSWORD_FORGOT_PATH, {
      method: "POST",
      body: JSON.stringify({ mobile, email })
    });
  }

  function clearNativeChartCacheForName(name) {
    const key = String(name || "").trim().toLowerCase();
    if (!key) return;
    const dropIfName = (storageKey) => {
      try {
        const raw = localStorage.getItem(storageKey);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        const storedName = String(parsed?.name || parsed?.birth?.name || "")
          .trim()
          .toLowerCase();
        if (storedName === key) localStorage.removeItem(storageKey);
      } catch {
        /* ignore */
      }
    };
    dropIfName("saptarishi.native.activeChart");
    dropIfName("saptarishi.native.lastChart");
  }

  async function fetchBirthViews() {
    const payload = await apiFetch(AC.API_AUTH_BIRTH_VIEWS_PATH);
    updateUserFromApiPayload(payload);
    return payload;
  }

  async function deleteBirthView(name) {
    const payload = await apiFetch(AC.API_AUTH_BIRTH_VIEWS_DELETE_PATH, {
      method: "POST",
      body: JSON.stringify({ name })
    });
    updateUserFromApiPayload(payload);
    clearNativeChartCacheForName(name);
    return payload;
  }

  async function deleteAccount(password) {
    const payload = await apiFetch(AC.API_AUTH_ACCOUNT_DELETE_PATH, {
      method: "POST",
      body: JSON.stringify({ password })
    });
    clearSession();
    global.dispatchEvent(
      new CustomEvent("saptarishi-auth-changed", {
        detail: { user: null, usage: null }
      })
    );
    return payload;
  }

  function isAdmin(userOrUsage) {
    const src = userOrUsage || getUsage() || getUser() || {};
    const type = String(src.user_type || "").trim().toLowerCase();
    return type === (AC.USER_TYPE_ADMIN || "admin");
  }

  async function fetchDbUsers() {
    return apiFetch(AC.API_DB_USERS_PATH);
  }

  async function fetchDbUserNotes(userId) {
    const id = encodeURIComponent(String(userId || "").trim());
    return apiFetch(`${AC.API_DB_USER_NOTES_PATH}?id=${id}`);
  }

  async function fetchDbBirthViews() {
    return apiFetch(AC.API_DB_BIRTH_VIEWS_PATH);
  }

  async function fetchDbWallet() {
    return apiFetch(AC.API_DB_WALLET_PATH);
  }

  async function sendDbCoupon({ id, name, amount_inr, coupon_code }) {
    return apiFetch(AC.API_DB_SEND_COUPON_PATH, {
      method: "POST",
      body: JSON.stringify({
        id: id || "",
        name: name || "",
        amount_inr,
        coupon_code: coupon_code || ""
      })
    });
  }

  async function logout() {
    const token = getToken();
    clearSession();
    try {
      localStorage.removeItem("saptarishi.native.activeChart");
      localStorage.removeItem("saptarishi.native.lastChart");
    } catch {
      /* storage may be blocked */
    }
    global.dispatchEvent(
      new CustomEvent("saptarishi-auth-changed", {
        detail: { user: null, usage: null }
      })
    );
    if (!token) return;
    try {
      await fetch(`${apiOrigin()}${AC.API_AUTH_LOGOUT_PATH}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch {
      /* session already cleared locally */
    }
  }

  function getCachedViewCount() {
    const raw = localStorage.getItem(STORAGE_VIEW_COUNT);
    if (raw == null || raw === "") return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  }

  function cacheViewCount(count) {
    if (count != null && Number.isFinite(Number(count))) {
      localStorage.setItem(STORAGE_VIEW_COUNT, String(count));
    }
  }

  /** Fetch current total from API (GET). */
  async function fetchSiteViewCount() {
    const path = AC.API_SITE_VIEW_PATH;
    const url = `${apiOrigin()}${path}`;
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer =
      controller && window.setTimeout(() => controller.abort(), 25000);
    try {
      const response = await fetch(url, {
        method: "GET",
        signal: controller ? controller.signal : undefined
      });
      const payload = await parseJsonResponse(response);
      if (response.ok && payload.view_count != null) {
        cacheViewCount(payload.view_count);
        return payload;
      }
    } catch {
      /* fall through */
    } finally {
      if (timer) window.clearTimeout(timer);
    }
    return { view_count: getCachedViewCount() };
  }

  /** Count once per browser session; always refresh display from GET. */
  async function recordSiteView() {
    if (sessionStorage.getItem(STORAGE_VIEW_RECORDED)) {
      return fetchSiteViewCount();
    }
    const path = AC.API_SITE_VIEW_PATH;
    const url = `${apiOrigin()}${path}`;
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer =
      controller && window.setTimeout(() => controller.abort(), 25000);
    try {
      const response = await fetch(url, {
        method: "POST",
        signal: controller ? controller.signal : undefined
      });
      const payload = await parseJsonResponse(response);
      if (response.ok && payload.view_count != null) {
        sessionStorage.setItem(STORAGE_VIEW_RECORDED, "1");
        cacheViewCount(payload.view_count);
        return payload;
      }
    } catch {
      /* fall through to GET */
    } finally {
      if (timer) window.clearTimeout(timer);
    }
    return fetchSiteViewCount();
  }

  function hasUnlimitedPremium() {
    const usage = normalizeUsage(getUsage());
    if (!usage?.is_premium || usage.premium_tier === "pack_299") return false;
    if (usage.premium_expires_at) {
      const expires = new Date(usage.premium_expires_at);
      if (!Number.isNaN(expires.getTime()) && expires.getTime() <= Date.now()) {
        return false;
      }
    }
    return true;
  }

  function isPremiumActive() {
    const usage = normalizeUsage(getUsage());
    if (!usage?.is_premium) return false;
    if (usage.premium_tier === "pack_299") {
      return (Number(usage.queries_remaining) || 0) > 0;
    }
    return hasUnlimitedPremium();
  }

  function isGuestScanLimitReached(_scanType) {
    // Guest free-scan cap only. Logged-in users unlock births via wallet / plans.
    if (requireAuth()) return false;
    const usage = normalizeUsage(getUsage());
    if (!usage) return false;
    const remaining = usage.queries_remaining;
    return remaining != null && Number(remaining) <= 0;
  }

  function buildScanCacheKey(parts) {
    return parts.map((part) => String(part || "").trim().toLowerCase()).join("|");
  }

  function readScanCache(storageKey) {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function getCachedScanResult(storageKey, cacheKey) {
    const cache = readScanCache(storageKey);
    return cache[cacheKey] || null;
  }

  function setCachedScanResult(storageKey, cacheKey, payload) {
    try {
      const cache = readScanCache(storageKey);
      delete cache[cacheKey];
      const next = { [cacheKey]: payload, ...cache };
      const keys = Object.keys(next);
      while (keys.length > SCAN_CACHE_MAX_ENTRIES) {
        delete next[keys.pop()];
      }
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      /* ignore quota errors */
    }
  }

  function createLimitError() {
    const freeBirths = Number(AC.FREE_BIRTHS_PER_USER) || 1;
    const limit = AC.MAX_FREE_QUERIES_PER_GUEST || AC.MAX_FREE_QUERIES_PER_USER || 2;
    const message =
      `Free query limit reached (${limit} queries per device). ` +
      `Sign in for Free plan (${freeBirths === 1 ? "1 birth date" : `${freeBirths} birth dates`} included).`;
    const err = new Error(message);
    err.premiumRequired = true;
    err.status = 403;
    err.guestLimit = true;
    return err;
  }

  async function fetchKundali(path, date, time, place, name) {
    const ok = await requireLoginForCharts();
    if (!ok) {
      const err = new Error(
        AC.LOGIN_REQUIRED_FOR_CHART_MESSAGE || "Register or sign in to generate a kundali."
      );
      err.status = 401;
      err.loginRequired = true;
      throw err;
    }
    const payload = await apiFetch(path);
    updateUserFromApiPayload(payload);
    return payload;
  }

  async function fetchAuspicious(path, dateFrom, dateTo, place) {
    const ok = await requireLoginForCharts({
      message: "Register or sign in to run an auspicious scan."
    });
    if (!ok) {
      const err = new Error("Register or sign in to run an auspicious scan.");
      err.status = 401;
      err.loginRequired = true;
      throw err;
    }
    const payload = await apiFetch(path);
    updateUserFromApiPayload(payload);
    return payload;
  }

  async function fetchFuture(path) {
    const ok = await requireLoginForCharts({
      message: "Register or sign in to see predictions."
    });
    if (!ok) {
      const err = new Error("Register or sign in to see predictions.");
      err.status = 401;
      err.loginRequired = true;
      throw err;
    }
    const payload = await apiFetch(path);
    updateUserFromApiPayload(payload);
    return payload;
  }

  function updateUserFromApiPayload(payload) {
    if (payload && payload.user) {
      setSession(getToken(), payload.user);
      setUsage(payload.user);
    } else if (payload && payload.usage) {
      setUsage(payload.usage);
    }
    global.dispatchEvent(
      new CustomEvent("saptarishi-auth-changed", {
        detail: { user: getUser(), usage: getUsage() }
      })
    );
  }

  async function activatePremium(couponCode) {
    const payload = await apiFetch(AC.API_PREMIUM_ACTIVATE_PATH, {
      method: "POST",
      body: JSON.stringify({ coupon_code: couponCode })
    });
    if (payload.user) setSession(getToken(), payload.user);
    if (payload.usage) setUsage(payload.usage);
    global.dispatchEvent(
      new CustomEvent("saptarishi-auth-changed", {
        detail: { user: getUser(), usage: getUsage() }
      })
    );
    return payload;
  }

  async function fetchWalletInfo() {
    return apiFetch(AC.API_WALLET_PATH);
  }

  async function activateWalletTopup(couponCode) {
    const payload = await apiFetch(AC.API_WALLET_PATH, {
      method: "POST",
      body: JSON.stringify({
        action: "topup",
        coupon_code: String(couponCode || "").trim()
      })
    });
    updateUserFromApiPayload(payload);
    return payload;
  }

  /** Add money paid by UPI. The Pay tap is taken as the payment until a gateway is in. */
  async function upiTopupWallet({ amountInr, upiApp, buyUnlimited } = {}) {
    const payload = await apiFetch(AC.API_WALLET_PATH, {
      method: "POST",
      body: JSON.stringify({
        action: "upi_topup",
        amount_inr: Number(amountInr) || 0,
        upi_app: String(upiApp || ""),
        buy_unlimited: Boolean(buyUnlimited)
      })
    });
    updateUserFromApiPayload(payload);
    return payload;
  }

  async function requestWalletCoupon({ transactionLast4, amountInr } = {}) {
    return apiFetch(AC.API_WALLET_PATH, {
      method: "POST",
      body: JSON.stringify({
        action: "request_coupon",
        transaction_last4: String(transactionLast4 || "").trim(),
        amount_inr: Number(amountInr) || 0
      })
    });
  }

  async function buyPremiumWithWallet(planId) {
    const payload = await apiFetch(AC.API_WALLET_PATH, {
      method: "POST",
      body: JSON.stringify({
        action: "buy_premium",
        plan_id: String(planId || "").trim()
      })
    });
    updateUserFromApiPayload(payload);
    return payload;
  }

  async function chargeWalletForService(service, minutes) {
    const payload = await apiFetch(AC.API_WALLET_PATH, {
      method: "POST",
      body: JSON.stringify({
        action: "charge",
        service: String(service || "").trim(),
        minutes: minutes == null ? 1 : minutes
      })
    });
    updateUserFromApiPayload(payload);
    return payload;
  }

  async function openWalletFlow(options = {}) {
    if (isIosApp()) return false;
    if (!getToken()) {
      const ok = await ensureAuth({
        tab: options.tab || "login",
        required: true,
        message: options.message || "Sign in to manage your wallet."
      });
      if (!ok) return false;
    }
    const modal = global.SaptarishiWalletModal;
    if (!modal || !modal.open) {
      throw new Error("Wallet modal is not available.");
    }
    return modal.open(options);
  }

  async function openPremiumFlow(options = {}) {
    if (isIosApp()) return false;
    if (!getToken()) {
      const authed = await ensureAuth({
        tab: options.tab || "login",
        required: options.required !== false,
        reason: "premium",
        message:
          options.loginMessage ||
          "Sign in or register, then buy Premium from your wallet balance."
      });
      if (!authed) return false;
    }
    if (global.SaptarishiPremiumModal) {
      await global.SaptarishiPremiumModal.open({
        message: options.message,
        selectedPlanId: "unlimited"
      });
      return hasUnlimitedPremium();
    }
    return false;
  }

  function getDefaultBirth(usage) {
    const u = usage || getUsage() || getUser();
    if (!u || typeof u !== "object") return null;
    const views = u.birth_views;
    const latestFromViews =
      Array.isArray(views) && views.length ? parseBirthViewLabel(views[0]) : null;
    const direct = u.default_birth;
    if (direct && direct.date) {
      return {
        name:
          String(direct.name || "").trim() || String(latestFromViews?.name || "").trim(),
        date: String(direct.date || "").trim(),
        time: String(direct.time || "").trim() || String(latestFromViews?.time || "").trim(),
        place:
          String(direct.place || "").trim() || String(latestFromViews?.place || "").trim()
      };
    }
    return latestFromViews;
  }

  function getBirthViews(usage) {
    const u = usage || getUsage() || getUser();
    if (!u || typeof u !== "object" || !Array.isArray(u.birth_views)) return [];
    const seen = new Set();
    const out = [];
    u.birth_views
      .map((entry) => parseBirthViewLabel(entry))
      .filter((entry) => entry && entry.date && entry.name)
      .forEach((entry) => {
        const key = String(entry.name || "")
          .trim()
          .toLowerCase();
        if (!key || seen.has(key)) return;
        seen.add(key);
        out.push(entry);
      });
    return out;
  }

  /** Stable select value for a saved birth: name is the unique identifier. */
  function birthViewKey(view) {
    if (!view || typeof view !== "object") return "";
    return String(view.name || "")
      .trim()
      .toLowerCase();
  }

  /** Select key that stays unique when admin lists births from every account. */
  function openBirthViewKey(view) {
    const nameKey = birthViewKey(view);
    if (!nameKey) return "";
    const ownerId = String(view?.owner_id || "").trim();
    const key = ownerId ? `${ownerId}:${nameKey}` : nameKey;
    // A draft may share its name with a saved birth: its date and place keep it apart.
    if (view?.draft) return `${key}:draft:${String(view.date || "").trim()}:${String(view.place || "").trim().toLowerCase()}`;
    return key;
  }

  function currentUserId() {
    const src = getUser() || getUsage() || {};
    return String(src.id || "").trim();
  }

  function canDeleteOpenBirthView(view) {
    if (!view || typeof view !== "object") return false;
    const flag = view.can_delete;
    if (flag === true || flag === 1 || flag === "1" || flag === "true") return true;
    if (flag === false || flag === 0 || flag === "0" || flag === "false") return false;
    const ownerId = String(view.owner_id || "").trim();
    if (!ownerId) return true;
    return ownerId === currentUserId();
  }

  function clearDbBirthViewsCache() {
    cachedDbBirthViews = null;
    cachedDbAccounts = null;
    dbBirthViewsPromise = null;
  }

  /**
   * Admin: every account (also one with no birth yet), to group Open birth details by account.
   * Newest account (latest to join) first.
   */
  function normalizeDbAccounts(payload) {
    const raw = payload && Array.isArray(payload.accounts) ? payload.accounts : [];
    const joinedMs = (acc) => {
      const ms = Date.parse(acc.created_at);
      return Number.isFinite(ms) ? ms : -Infinity;
    };
    return raw
      .map((acc, index) => ({
        id: String(acc?.id || "").trim(),
        name: String(acc?.name || "").trim(),
        email: String(acc?.email || "").trim(),
        birth_count: Number(acc?.birth_count) || 0,
        draft_count: Number(acc?.draft_count) || 0,
        created_at: String(acc?.created_at || "").trim(),
        index
      }))
      .filter((acc) => acc.id)
      .sort((a, b) => joinedMs(b) - joinedMs(a) || a.index - b.index);
  }

  function getOpenBirthAccounts() {
    if (isAdmin() && Array.isArray(cachedDbAccounts) && cachedDbAccounts.length) {
      return cachedDbAccounts.slice();
    }
    return null;
  }

  function normalizeAllBirthViews(payload) {
    const raw = payload && Array.isArray(payload.birth_views) ? payload.birth_views : [];
    const out = [];
    const seen = new Set();
    raw.forEach((entry) => {
      const parsed = parseBirthViewLabel(entry);
      if (!parsed || !parsed.date || !parsed.name) return;
      const ownerId = String(entry.owner_id || "").trim();
      const ownerName = String(entry.owner_name || "").trim();
      const ownerEmail = String(entry.owner_email || "").trim();
      if (ownerId) parsed.owner_id = ownerId;
      if (ownerName) parsed.owner_name = ownerName;
      if (ownerEmail) parsed.owner_email = ownerEmail;
      // Refused for want of money and not paid since: the admin sees it marked Draft.
      if (entry.draft === true) {
        parsed.draft = true;
        parsed.tried_at = String(entry.tried_at || "").trim();
        parsed.can_delete = false;
        const key = openBirthViewKey(parsed);
        if (!key || seen.has(key)) return;
        seen.add(key);
        out.push(parsed);
        return;
      }
      if (entry.can_delete === true || entry.can_delete === 1 || entry.can_delete === "1" || entry.can_delete === "true") {
        parsed.can_delete = true;
      } else if (ownerId && ownerId !== currentUserId()) {
        parsed.can_delete = false;
      } else {
        parsed.can_delete = true;
      }
      const key = openBirthViewKey(parsed);
      if (!key || seen.has(key)) return;
      seen.add(key);
      out.push(parsed);
    });
    return out;
  }

  function getOpenBirthViews() {
    if (isAdmin() && Array.isArray(cachedDbBirthViews)) {
      return cachedDbBirthViews.slice();
    }
    return getBirthViews();
  }

  async function ensureOpenBirthViews(options = {}) {
    if (!isAdmin() || !getToken()) {
      clearDbBirthViewsCache();
      return getBirthViews();
    }
    const refresh = Boolean(options.refresh);
    if (!refresh && Array.isArray(cachedDbBirthViews)) {
      return cachedDbBirthViews.slice();
    }
    if (!refresh && dbBirthViewsPromise) {
      return dbBirthViewsPromise;
    }
    const pending = fetchDbBirthViews()
      .then((payload) => {
        cachedDbBirthViews = normalizeAllBirthViews(payload);
        cachedDbAccounts = normalizeDbAccounts(payload);
        return cachedDbBirthViews.slice();
      })
      .catch((err) => {
        if (!Array.isArray(cachedDbBirthViews)) {
          throw err;
        }
        return cachedDbBirthViews.slice();
      })
      .finally(() => {
        if (dbBirthViewsPromise === pending) dbBirthViewsPromise = null;
      });
    dbBirthViewsPromise = pending;
    return pending;
  }

  function getWalletBalance(usage) {
    const u = usage || getUsage() || getUser();
    if (!u || typeof u !== "object") return 0;
    const value = Number(u.wallet_balance_inr);
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  }

  function getFreeBirthsRemaining(usage) {
    const u = usage || getUsage() || getUser();
    if (!u || typeof u !== "object") {
      return Number(AC.FREE_BIRTHS_PER_USER) || 1;
    }
    if (u.free_births_remaining != null) {
      return Math.max(0, Math.floor(Number(u.free_births_remaining) || 0));
    }
    const limit =
      u.free_births_limit != null
        ? Math.max(0, Math.floor(Number(u.free_births_limit) || 0))
        : Number(AC.FREE_BIRTHS_PER_USER) || 1;
    const used = Math.max(0, Math.floor(Number(u.free_births_used) || 0));
    return Math.max(0, limit - used);
  }

  /**
   * Inside the iPhone app everything is free: Apple allows no payment there except its own
   * In-App Purchase (guideline 3.1.1), so the app has no wallet, plans or paid calls.
   * The server checks the same app marker before it skips charges.
   */
  function isIosApp() {
    return (
      document.documentElement.classList.contains("saptarishi-native-ios") ||
      /SaptarishiIosApp/i.test(navigator.userAgent || "")
    );
  }

  /** Active Unlimited plan bought from the wallet; admins are never charged. */
  function hasAdvancePlan(usage) {
    return isIosApp() || hasUnlimitedPremium() || isAdmin(usage);
  }

  function canUnlockBirthWithoutWallet(usage) {
    if (hasAdvancePlan(usage)) return true;
    if (getFreeBirthsRemaining(usage) > 0) return true;
    const charge = Number(AC.BIRTH_CHARGE_INR || AC.QUERY_CHARGE_INR) || 51;
    return getWalletBalance(usage) >= charge;
  }

  function getWalletCreditedTotal(usage) {
    const u = usage || getUsage() || getUser();
    if (!u || typeof u !== "object") return 0;
    const value = Number(u.wallet_credited_total_inr);
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  }

  function parseBirthViewLabel(label) {
    if (label && typeof label === "object" && !Array.isArray(label)) {
      const date = String(label.date || "").trim();
      if (!date) return null;
      const entry = {
        name: String(label.name || "").trim(),
        date,
        time: String(label.time || "").trim(),
        place: String(label.place || "").trim()
      };
      if (
        label.paid === true ||
        label.paid === 1 ||
        label.paid === "1" ||
        label.paid === "true" ||
        label.paid === "True" ||
        label.paid === "yes"
      ) {
        entry.paid = true;
      }
      return entry;
    }
    const text = String(label || "").trim();
    if (!text) return null;
    let name = "";
    let rest = text;
    const dot = text.indexOf(" · ");
    if (dot >= 0) {
      name = text.slice(0, dot).trim();
      rest = text.slice(dot + 3).trim();
    }
    let place = "";
    let dtPart = rest;
    const pipe = rest.lastIndexOf(" | ");
    if (pipe >= 0) {
      dtPart = rest.slice(0, pipe).trim();
      place = rest.slice(pipe + 3).trim();
    }
    const chunks = dtPart.split(/\s+/);
    if (!chunks.length) return null;
    const date = chunks[0];
    const time = chunks.length > 1 ? chunks.slice(1).join(" ") : "";
    return { name, date, time, place };
  }

  /** Prefill birth form from latest saved birth (logged-in users). */
  function applyDefaultBirthToForm(elements, defaultBirth) {
    if (!defaultBirth || !defaultBirth.date) return false;
    const {
      placePreset,
      placeCustom,
      customWrap,
      birthDate,
      birthTime,
      birthName,
      placeCustomValue
    } = elements || {};
    const customVal = placeCustomValue || AC.PLACE_CUSTOM_VALUE;
    let applied = false;

    if (birthName && defaultBirth.name != null) {
      birthName.value = String(defaultBirth.name || "").trim();
      applied = true;
    }
    if (birthDate && defaultBirth.date) {
      birthDate.value = defaultBirth.date;
      applied = true;
    }
    if (birthTime && defaultBirth.time) {
      birthTime.value = defaultBirth.time;
      applied = true;
    }
    if (placePreset && defaultBirth.place) {
      const place = String(defaultBirth.place).trim();
      let matched = false;
      for (const opt of placePreset.options) {
        if (opt.value && opt.value === place) {
          placePreset.value = place;
          matched = true;
          break;
        }
      }
      if (!matched) {
        placePreset.value = customVal;
        if (placeCustom) placeCustom.value = place;
      }
      if (customWrap) {
        customWrap.hidden = placePreset.value !== customVal;
      }
      applied = true;
    }
    return applied;
  }

  async function refreshDefaultBirthForm(elements) {
    if (!getToken() || !elements) return null;
    try {
      await refreshMe();
    } catch {
      /* use cached session */
    }
    const def = getDefaultBirth(getUsage());
    if (def) applyDefaultBirthToForm(elements, def);
    return def;
  }

  async function handlePremiumRequired(err, options = {}) {
    if (!err || (!err.premiumRequired && err.status !== 403)) return false;

    const charge = Number(AC.BIRTH_CHARGE_INR || AC.QUERY_CHARGE_INR) || 51;
    const wasLoggedIn = Boolean(getToken());

    if (!wasLoggedIn) {
      const ok = await ensureAuth({
        tab: options.tab || "login",
        message: options.loginMessage || "Sign in to continue."
      });
      if (!ok) return false;
      try {
        await refreshMe();
      } catch {
        /* use session from login */
      }
    } else if (err.premiumRequired) {
      // The server refused: decide on its numbers, not on a stale copy, so the payment popup shows.
      try {
        await refreshMe();
      } catch {
        /* keep the cached usage */
      }
    }

    if (hasUnlimitedPremium()) return true;

    if (err.payload?.unlimited_required) {
      if (!wasLoggedIn) return false;
      return openPremiumFlow({ message: err.message });
    }

    // Free plan births or wallet credit — caller should retry the scan.
    if (canUnlockBirthWithoutWallet()) return true;

    // Just signed in: do not open add-money straight away.
    if (!wasLoggedIn) return false;

    await openWalletFlow({
      required: true,
      addMoney: true,
      suggestedAmountInr:
        options.suggestedAmountInr != null
          ? options.suggestedAmountInr
          : Math.max(charge, Number(AC.WALLET_TOPUP_DEFAULTS?.[0]?.amount_inr) || 51),
      message:
        options.message ||
        (err.premiumRequired && err.message) ||
        `Your free birth date is used. Add at least ₹${charge} to open this new birth date (charged once; that date and place then open free with any time).`
    });
    return canUnlockBirthWithoutWallet();
  }

  global.SaptarishiAuth = {
    apiOrigin,
    apiFetch,
    getGuestId,
    getToken,
    getUser,
    getUsage,
    setSession,
    setUsage,
    clearSession,
    requireAuth,
    ensureAuth,
    requireLoginForCharts,
    refreshMe,
    fetchUsage,
    login,
    register,
    resendEmailVerification,
    verifyEmail,
    sendSignupCode,
    verifySignupCode,
    registerVerified,
    sendLoginCode,
    loginWithCode,
    fetchProfile,
    updateProfile,
    sendProfileCode,
    updatePassword,
    forgotPassword,
    fetchBirthViews,
    deleteBirthView,
    deleteAccount,
    isAdmin,
    fetchDbUsers,
    fetchDbUserNotes,
    fetchDbBirthViews,
    fetchDbWallet,
    sendDbCoupon,
    logout,
    recordSiteView,
    getCachedViewCount,
    cacheViewCount,
    isGuestScanLimitReached,
    fetchKundali,
    fetchAuspicious,
    fetchFuture,
    updateUserFromApiPayload,
    normalizeUsage,
    hasUnlimitedPremium,
    hasAdvancePlan,
    isPremiumActive,
    activatePremium,
    fetchWalletInfo,
    activateWalletTopup,
    requestWalletCoupon,
    upiTopupWallet,
    buyPremiumWithWallet,
    chargeWalletForService,
    openWalletFlow,
    openPremiumFlow,
    handlePremiumRequired,
    getDefaultBirth,
    getBirthViews,
    getOpenBirthViews,
    getOpenBirthAccounts,
    ensureOpenBirthViews,
    birthViewKey,
    openBirthViewKey,
    canDeleteOpenBirthView,
    getWalletBalance,
    getFreeBirthsRemaining,
    canUnlockBirthWithoutWallet,
    getWalletCreditedTotal,
    parseBirthViewLabel,
    applyDefaultBirthToForm,
    refreshDefaultBirthForm,
    loginPagePath,
    isLocalDevUi
  };
})(window);
