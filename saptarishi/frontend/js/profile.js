// Copyright © 2018-2026 Raviramamangalam Group Pvt Ltd. All rights reserved.
/** Profile view and edit page (admin send-coupon). */

(function profilePage(global) {
  const AUTH = global.SaptarishiAuth;
  const MODAL = global.SaptarishiAuthModal;
  const LOADING = global.SaptarishiLoading;
  const C = typeof SAPTARISHI_CONSTANTS !== "undefined" ? SAPTARISHI_CONSTANTS : null;
  if (!AUTH) return;

  function formUtils() {
    return global.SaptarishiCommonUtils || {};
  }

  const form = document.getElementById("profile-form");
  const securityEl = document.getElementById("profile-security");
  const passwordForm = document.getElementById("password-form");
  const passwordStatusEl = document.getElementById("password-status");
  const deleteForm = document.getElementById("delete-account-form");
  const deleteStartBtn = document.getElementById("profile-delete-start-btn");
  const profileLogoutBtn = document.getElementById("profile-logout-btn");
  const deleteStatusEl = document.getElementById("delete-status");
  const summaryEl = document.getElementById("profile-summary");
  const statusEl = document.getElementById("profile-status");
  const planEl = document.getElementById("profile-plan");
  const plansNoteEl = document.getElementById("profile-plans-note");
  const walletEl = document.getElementById("profile-wallet");
  const usageEl = document.getElementById("profile-usage");
  const memberEl = document.getElementById("profile-member-since");
  const addWalletBtn = document.getElementById("profile-add-wallet-btn");
  const buyUnlimitedBtn = document.getElementById("profile-buy-unlimited-btn");
  const sendCouponBtn = document.getElementById("profile-send-coupon-btn");
  const userNotesBtn = document.getElementById("profile-user-notes-btn");
  const whatsappBtn = document.getElementById("profile-whatsapp-btn");
  let lastProfileSummary = null;

  function pt(key) {
    const I18N = global.SaptarishiI18n;
    return I18N && I18N.t ? I18N.t(key) : key;
  }

  function ptf(key, vars) {
    const I18N = global.SaptarishiI18n;
    return I18N && I18N.tf ? I18N.tf(key, vars) : key;
  }
  const couponOverlay = document.getElementById("send-coupon-overlay");
  const couponForm = document.getElementById("send-coupon-form");
  const couponClose = document.getElementById("send-coupon-close");
  const couponStatus = document.getElementById("send-coupon-status");
  const nameSelect = document.getElementById("send-coupon-name");
  const emailSelect = document.getElementById("send-coupon-email");
  const amountSelect = document.getElementById("send-coupon-amount");
  const codeSelect = document.getElementById("send-coupon-code");
  const notesOverlay = document.getElementById("user-notes-overlay");
  const notesClose = document.getElementById("user-notes-close");
  const notesStatus = document.getElementById("user-notes-status");
  const notesNameSelect = document.getElementById("user-notes-name");
  const notesEmailSelect = document.getElementById("user-notes-email");
  const notesDetail = document.getElementById("user-notes-detail");
  const notesLifeEvents = document.getElementById("user-notes-life-events");
  const notesQuestions = document.getElementById("user-notes-questions");
  const waOverlay = document.getElementById("whatsapp-overlay");
  const waClose = document.getElementById("whatsapp-close");
  const waStatus = document.getElementById("whatsapp-status");
  const waConnection = document.getElementById("whatsapp-connection");
  const waRefreshBtn = document.getElementById("whatsapp-refresh");
  const waPairBtn = document.getElementById("whatsapp-pair");
  const waUnlinkBtn = document.getElementById("whatsapp-unlink");
  const waPairForm = document.getElementById("whatsapp-pair-form");
  const waPairNumber = document.getElementById("whatsapp-pair-number");
  const waPairCode = document.getElementById("whatsapp-pair-code");
  const waTestForm = document.getElementById("whatsapp-test-form");
  const waTestNumber = document.getElementById("whatsapp-test-number");
  const waTestText = document.getElementById("whatsapp-test-text");
  const waCounts = document.getElementById("whatsapp-counts");
  const waLog = document.getElementById("whatsapp-log");
  let waPollTimer = null;

  let couponUsers = [];
  let notesUsers = [];
  let couponPlans = [];
  let unavailableCouponKeys = new Set();

  function normalizeCouponKey(value) {
    return String(value || "")
      .trim()
      .toUpperCase()
      .replace(/[\s\-]+/g, "");
  }

  function applyWalletCouponPayload(walletPayload) {
    couponPlans = walletPayload?.wallet?.topup_plans || [];
    const used = new Set();
    for (const raw of walletPayload?.unavailable_coupon_codes || []) {
      const key = normalizeCouponKey(raw);
      if (key) used.add(key);
    }
    // Plans from API should already exclude used codes; keep a local set anyway.
    unavailableCouponKeys = used;
  }

  function unusedCouponCodes(plan) {
    const prefix = expectedCouponPrefix(plan?.amount_inr);
    let codes = Array.isArray(plan?.coupon_codes) ? plan.coupon_codes.slice() : [];
    codes = codes.filter((c) => {
      const display = String(c || "").trim().toUpperCase();
      if (!display) return false;
      if (unavailableCouponKeys.has(normalizeCouponKey(display))) return false;
      if (prefix && !display.startsWith(prefix)) return false;
      return true;
    });
    return codes;
  }

  function setCurrentPlanLine(el, detail) {
    if (!el) return;
    el.replaceChildren();
    el.append("Your current Plan: ");
    const value = document.createElement("span");
    value.className = "profile-summary__plan-value";
    value.textContent = detail;
    el.appendChild(value);
  }

  function showStatus(message, isError) {
    if (!statusEl) return;
    if (LOADING) LOADING.stopStatusLoadingIndicator(statusEl);
    statusEl.textContent = message || "";
    statusEl.hidden = !message;
    statusEl.classList.remove("status--loading");
    statusEl.classList.toggle("error", Boolean(isError));
  }

  function showFieldStatus(el, message, isError) {
    if (!el) return;
    if (LOADING) LOADING.stopStatusLoadingIndicator(el);
    el.textContent = message || "";
    el.hidden = !message;
    el.classList.remove("status--loading");
    el.classList.toggle("error", Boolean(isError));
  }

  function showCouponStatus(message, isError) {
    if (!couponStatus) return;
    couponStatus.textContent = message || "";
    couponStatus.hidden = !message;
    couponStatus.classList.toggle("error", Boolean(isError));
  }

  function formatDate(iso) {
    if (!iso) return "";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  }

  function fillSelect(select, placeholder, options) {
    if (!select) return;
    select.innerHTML = "";
    const first = document.createElement("option");
    first.value = "";
    first.textContent = placeholder;
    select.appendChild(first);
    options.forEach((opt) => {
      const el = document.createElement("option");
      el.value = opt.value;
      el.textContent = opt.label;
      if (opt.disabled) el.disabled = true;
      select.appendChild(el);
    });
  }

  function uniqueNames(users) {
    const seen = new Set();
    const names = [];
    users.forEach((u) => {
      const name = String(u.name || "").trim();
      if (!name) return;
      const key = name.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      names.push(name);
    });
    names.sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
    return names;
  }

  function emailsForName(name) {
    return emailsForUsers(couponUsers, name);
  }

  function emailsForUsers(users, name) {
    const wanted = String(name || "").trim().toLowerCase();
    return (users || [])
      .filter((u) => String(u.name || "").trim().toLowerCase() === wanted)
      .map((u) => ({
        value: String(u.id || ""),
        label: String(u.email || ""),
        email: String(u.email || "")
      }));
  }

  function renderProfileSummary(profile, usage) {
    if (!summaryEl) return;
    lastProfileSummary = { profile, usage };
    summaryEl.hidden = false;

    const C = typeof SAPTARISHI_CONSTANTS !== "undefined" ? SAPTARISHI_CONSTANTS : null;
    const queryCharge = C?.BIRTH_CHARGE_INR ?? C?.QUERY_CHARGE_INR ?? 51;
    const freeLimit = C?.FREE_BIRTHS_PER_USER ?? 1;
    const bal =
      AUTH.getWalletBalance
        ? AUTH.getWalletBalance(usage || profile)
        : Number(profile.wallet_balance_inr || usage?.wallet_balance_inr) || 0;
    const freeLeft = AUTH.getFreeBirthsRemaining
      ? AUTH.getFreeBirthsRemaining(usage || profile)
      : Math.max(
          0,
          freeLimit - (Number(usage?.free_births_used ?? profile.free_births_used) || 0)
        );
    const tier = profile.premium_tier || usage?.premium_tier;
    const isPaid = profile.is_premium || usage?.is_premium;
    const isUnlimited = Boolean(isPaid && tier && tier !== "pack_299");
    const isAdvance = isUnlimited;
    const remediesUnlocked = Boolean(
      usage?.remedy_unlocked ||
        profile?.remedy_unlocked ||
        isAdvance ||
        freeLeft > 0 ||
        bal >= queryCharge
    );

    if (planEl) {
      if (isAdvance) {
        const expires = formatDate(profile.premium_expires_at || usage?.premium_expires_at);
        setCurrentPlanLine(
          planEl,
          expires ? ptf("profile.advanceUntil", { date: expires }) : pt("profile.advance")
        );
      } else if (freeLeft > 0) {
        setCurrentPlanLine(
          planEl,
          ptf("profile.freeLeft", { left: freeLeft, limit: freeLimit })
        );
      } else {
        setCurrentPlanLine(planEl, pt("profile.basic"));
      }
      planEl.classList.toggle(
        "profile-summary__plan--premium",
        Boolean(isAdvance || remediesUnlocked || freeLeft > 0)
      );
    }

    if (plansNoteEl) {
      const CU = global.SaptarishiCommonUtils;
      if (CU && CU.paidPlanNote) {
        plansNoteEl.textContent = CU.paidPlanNote();
      } else {
        plansNoteEl.textContent =
          `Free Plan: ${freeLimit} birth date free, with kundali and remedies\n` +
          `Basic Plan: ₹${queryCharge} for each new birth date after that (pay once; that date and place then open free with any time)\n` +
          `Unlimited Plan: ₹${C?.PREMIUM_UNLIMITED_AMOUNT_INR ?? 599} per month: unlimited kundali, remedy, prediction, Muhurta and Ask Granth\n` +
          `Ask Granth: ₹${C?.ASK_GRANTH_ANSWER_CHARGE_INR ?? 51} for ${C?.ASK_GRANTH_ANSWERS_PER_CHARGE ?? 3} answers found in the books, taken only when found`;
      }
    }

    if (walletEl) {
      walletEl.textContent = ptf("profile.wallet", { amount: bal });
      walletEl.hidden = false;
    }

    if (usageEl && usage && !usage.is_premium && !remediesUnlocked) {
      if (usage.is_guest === false || usage.query_limit == null) {
        usageEl.hidden = true;
      } else {
        const used =
          usage.queries_used != null
            ? Number(usage.queries_used)
            : (Number(usage.kundali_used) || 0) + (Number(usage.auspicious_used) || 0);
        const limit = usage.query_limit ?? C?.MAX_FREE_QUERIES_PER_GUEST ?? 2;
        usageEl.textContent = ptf("profile.usage", { used, limit });
        usageEl.hidden = false;
      }
    } else if (usageEl) {
      usageEl.hidden = true;
    }

    if (memberEl) {
      const joined = formatDate(profile.created_at);
      memberEl.textContent = joined ? ptf("profile.member", { date: joined }) : "";
      memberEl.hidden = !joined;
    }

    if (sendCouponBtn) {
      sendCouponBtn.hidden = !AUTH.isAdmin(profile || usage);
    }
    if (userNotesBtn) {
      userNotesBtn.hidden = !AUTH.isAdmin(profile || usage);
    }
    if (whatsappBtn) {
      whatsappBtn.hidden = !AUTH.isAdmin(profile || usage);
    }
  }

  function populateProfileForm(profile) {
    if (!form) return;
    document.getElementById("profile-name").value = profile.name || "";
    const mobileInput = document.getElementById("profile-mobile");
    if (formUtils().writePhoneField) formUtils().writePhoneField(mobileInput, profile.mobile || "");
    else mobileInput.value = profile.mobile || "";
    document.getElementById("profile-email").value = profile.email || "";
    savedContact.mobile = readMobileEntry().stored;
    savedContact.email = String(profile.email || "").trim().toLowerCase();
    resetContactCodes();
    const lifeEl = document.getElementById("profile-life-events");
    const lifeKey = C?.LIFE_EVENTS_FIELD_KEY || "Give 3 major life events with dates";
    if (lifeEl) lifeEl.value = profile[lifeKey] || profile.life_events || "";
    form.hidden = false;
    if (securityEl) securityEl.hidden = false;
  }

  function kundaliHref(query = "") {
    const file = "kundali.html";
    const prefix = C?.DEPLOY_PREFIX || "";
    const qs = query;
    const hash = document.documentElement.classList.contains("saptarishi-native-app")
      ? "#app=kundali"
      : "";
    if (/\/frontend\/html\//i.test(window.location.pathname)) {
      return `${prefix}/frontend/html/${file}${qs}${hash}`;
    }
    if (C?.PAGE_FILE_TO_PATH?.[file]) return `${C.PAGE_FILE_TO_PATH[file]}${qs}${hash}`;
    return `${file}${qs}${hash}`;
  }

  function showProfileLoadingStatus() {
    const utils = global.SaptarishiCommonUtils;
    if (utils && utils.startStatusLoading) {
      utils.startStatusLoading(statusEl, (message) => showStatus(message, false));
      return;
    }
    if (LOADING) {
      LOADING.startStatusLoadingIndicator(statusEl);
      return;
    }
    showStatus("Loading…", false);
  }

  async function ensureLoggedIn() {
    if (AUTH.getToken()) return true;
    if (MODAL) {
      await MODAL.open({ tab: "login", required: true, message: "Sign in to view your profile." });
    }
    return Boolean(AUTH.getToken());
  }

  async function loadProfileData() {
    showProfileLoadingStatus();
    try {
      const payload = await AUTH.fetchProfile();
      renderProfileSummary(payload.profile || {}, payload.usage || payload.user || {});
      populateProfileForm(payload.profile || {});
      showStatus("");
    } catch (err) {
      if (err.status === 401) {
        AUTH.clearSession();
        window.location.href = kundaliHref("?auth=login");
        return;
      }
      showStatus(err.message || "Could not load profile", true);
    }
  }

  function resetCouponForm() {
    fillSelect(nameSelect, "Select name…", []);
    fillSelect(emailSelect, "Select email…", []);
    fillSelect(amountSelect, "Select amount…", []);
    fillSelect(codeSelect, "Select coupon…", []);
    if (emailSelect) emailSelect.disabled = true;
    if (amountSelect) amountSelect.disabled = true;
    if (codeSelect) codeSelect.disabled = true;
    showCouponStatus("");
  }

  function expectedCouponPrefix(amountInr) {
    const amount = Number(amountInr) || 0;
    const map = C?.WALLET_COUPON_PREFIX_BY_AMOUNT || {};
    return String(map[amount] || map[String(amount)] || "").trim();
  }

  function populateAmountOptions() {
    const plansWithCodes = (couponPlans || [])
      .map((p) => ({ ...p, coupon_codes: unusedCouponCodes(p) }))
      .filter((p) => Array.isArray(p.coupon_codes) && p.coupon_codes.length > 0);
    fillSelect(
      amountSelect,
      "Select amount…",
      plansWithCodes.map((p) => ({
        value: String(p.amount_inr),
        label: `₹${p.amount_inr} (${p.coupon_codes.length} unused)`
      }))
    );
    amountSelect.disabled = plansWithCodes.length === 0;
    fillSelect(codeSelect, "Select coupon…", []);
    codeSelect.disabled = true;
  }

  function populateCouponCodes() {
    const amount = Number(amountSelect?.value || 0);
    const plan = (couponPlans || []).find((p) => Number(p.amount_inr) === amount);
    const codes = unusedCouponCodes(plan);
    fillSelect(
      codeSelect,
      amount ? `Select ₹${amount} coupon…` : "Select coupon…",
      codes.map((c) => ({ value: c, label: c }))
    );
    codeSelect.disabled = !amount || codes.length === 0;
    if (!codes.length && amount) {
      showCouponStatus(`No unused coupons left for ₹${amount}.`, true);
    } else if (amount) {
      showCouponStatus("");
    }
  }

  async function openSendCouponModal() {
    if (!couponOverlay) return;
    resetCouponForm();
    couponOverlay.hidden = false;
    document.body.classList.add("send-coupon-open");
    showCouponStatus("Loading users and coupons…", false);
    try {
      const [usersPayload, walletPayload] = await Promise.all([
        AUTH.fetchDbUsers(),
        AUTH.fetchDbWallet()
      ]);
      couponUsers = usersPayload.users || [];
      applyWalletCouponPayload(walletPayload);
      fillSelect(
        nameSelect,
        "Select name…",
        uniqueNames(couponUsers).map((n) => ({ value: n, label: n }))
      );
      populateAmountOptions();
      showCouponStatus(
        couponUsers.length
          ? ""
          : "No users with email found.",
        !couponUsers.length
      );
    } catch (err) {
      showCouponStatus(err.message || "Could not load coupon data", true);
    }
  }

  function closeSendCouponModal() {
    if (!couponOverlay) return;
    couponOverlay.hidden = true;
    document.body.classList.remove("send-coupon-open");
    showCouponStatus("");
  }

  function showNotesStatus(message, isError) {
    if (!notesStatus) return;
    notesStatus.textContent = message || "";
    notesStatus.hidden = !message;
    notesStatus.classList.toggle("error", Boolean(isError));
  }

  function resetNotesForm() {
    fillSelect(notesNameSelect, "Select name…", []);
    fillSelect(notesEmailSelect, "Select email…", []);
    if (notesEmailSelect) notesEmailSelect.disabled = true;
    if (notesDetail) notesDetail.hidden = true;
    if (notesLifeEvents) notesLifeEvents.textContent = "";
    if (notesQuestions) notesQuestions.replaceChildren();
    showNotesStatus("");
  }

  function formatDateTime(iso) {
    if (!iso) return "";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return String(iso);
    return date.toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit"
    });
  }

  function renderUserNotes(payload) {
    const lifeKey = C?.LIFE_EVENTS_FIELD_KEY || "Give 3 major life events with dates";
    const lifeText = String(payload?.[lifeKey] || payload?.life_events || "").trim();
    if (notesLifeEvents) {
      notesLifeEvents.textContent = lifeText || "—";
    }
    const questions = Array.isArray(payload?.question_with_ai) ? payload.question_with_ai : [];
    if (notesQuestions) {
      notesQuestions.replaceChildren();
      if (!questions.length) {
        const empty = document.createElement("p");
        empty.className = "user-notes-empty";
        empty.textContent = "—";
        notesQuestions.appendChild(empty);
      } else {
        const list = document.createElement("ol");
        list.className = "user-notes-questions";
        questions.forEach((item) => {
          const li = document.createElement("li");
          const question = typeof item === "string" ? item : String(item?.question || "").trim();
          li.append(question || "—");
          const askedAt = formatDateTime(item?.asked_at);
          if (askedAt) {
            const meta = document.createElement("span");
            meta.className = "user-notes-questions__meta";
            meta.textContent = askedAt;
            li.appendChild(meta);
          }
          list.appendChild(li);
        });
        notesQuestions.appendChild(list);
      }
    }
    if (notesDetail) notesDetail.hidden = false;
  }

  async function loadSelectedUserNotes() {
    const userId = notesEmailSelect?.value || "";
    if (!userId) {
      if (notesDetail) notesDetail.hidden = true;
      showNotesStatus("");
      return;
    }
    showNotesStatus("Loading…", false);
    if (notesDetail) notesDetail.hidden = true;
    try {
      const payload = await AUTH.fetchDbUserNotes(userId);
      renderUserNotes(payload);
      showNotesStatus("");
    } catch (err) {
      showNotesStatus(err.message || "Could not load user notes", true);
    }
  }

  async function openUserNotesModal() {
    if (!notesOverlay) return;
    resetNotesForm();
    notesOverlay.hidden = false;
    document.body.classList.add("user-notes-open");
    showNotesStatus("Loading users…", false);
    try {
      const usersPayload = await AUTH.fetchDbUsers();
      notesUsers = usersPayload.users || [];
      fillSelect(
        notesNameSelect,
        "Select name…",
        uniqueNames(notesUsers).map((n) => ({ value: n, label: n }))
      );
      showNotesStatus(notesUsers.length ? "" : "No users with email found.", !notesUsers.length);
    } catch (err) {
      showNotesStatus(err.message || "Could not load users", true);
    }
  }

  function closeUserNotesModal() {
    if (!notesOverlay) return;
    notesOverlay.hidden = true;
    document.body.classList.remove("user-notes-open");
    showNotesStatus("");
  }

  function whatsappPath(sub = "") {
    return `${C?.API_DB_WHATSAPP_PATH || "/api/db/whatsapp"}${sub}`;
  }

  function showWaStatus(message, isError) {
    if (!waStatus) return;
    waStatus.textContent = message || "";
    waStatus.hidden = !message;
    waStatus.classList.toggle("error", Boolean(isError));
  }

  function waBadge(text, tone) {
    const el = document.createElement("span");
    el.className = `whatsapp-badge whatsapp-badge--${tone}`;
    el.textContent = text;
    return el;
  }

  function waParagraph(...parts) {
    const p = document.createElement("p");
    p.className = "whatsapp-line";
    p.append(...parts);
    return p;
  }

  function renderWaConnection(payload) {
    const s = payload.status || {};
    const linkNumber = String(payload.link_number || "");
    waConnection.replaceChildren();
    if (s.connected) {
      waConnection.append(
        waParagraph(waBadge(s.state_label, "ok"), ` Linked to +${s.number}${s.name ? ` (${s.name})` : ""}`)
      );
    } else if (s.state === "offline") {
      waConnection.append(
        waParagraph(waBadge(s.state_label, "bad"), " The WhatsApp service is not running."),
        waParagraph(s.error || "")
      );
    } else {
      waConnection.append(
        waParagraph(waBadge(s.state_label, "warn"), ` Link the WhatsApp number ${linkNumber}:`),
        waParagraph(
          "Open WhatsApp on that phone > Settings > Linked devices > Link a device, then scan this QR code (it refreshes every ~20 seconds)."
        )
      );
      if (s.qr) {
        const img = document.createElement("img");
        img.className = "whatsapp-qr";
        img.src = s.qr;
        img.alt = "WhatsApp QR code";
        waConnection.append(img);
      } else {
        waConnection.append(waParagraph("QR code is loading… click Refresh."));
      }
    }
    waPairBtn.hidden = Boolean(s.connected) || s.state === "offline";
    waUnlinkBtn.hidden = !s.connected;
    if (s.connected) {
      waPairForm.hidden = true;
      waPairCode.hidden = true;
    }
    if (!waPairNumber.value) waPairNumber.value = linkNumber;
    if (!waTestNumber.value) waTestNumber.value = linkNumber;
    if (!waTestText.value) waTestText.value = payload.test_text || "";
  }

  function renderWaLog(payload) {
    const counts = Object.entries(payload.counts || {}).map(([k, v]) => `${k} ${v}`);
    waCounts.textContent = `Messages: ${counts.join(" · ") || "none yet"}`;
    const messages = Array.isArray(payload.messages) ? payload.messages : [];
    waLog.replaceChildren();
    if (!messages.length) {
      const empty = document.createElement("p");
      empty.className = "user-notes-empty";
      empty.textContent = "No WhatsApp messages yet.";
      waLog.appendChild(empty);
      return;
    }
    messages.forEach((m) => {
      const row = document.createElement("div");
      row.className = "whatsapp-log__row";
      const tone = m.status === "sent" ? "ok" : m.status === "failed" ? "bad" : "warn";
      const head = document.createElement("div");
      head.className = "whatsapp-log__head";
      head.append(
        waBadge(m.status, tone),
        waBadge(m.purpose, "neutral"),
        ` ${m.to_label || ""} +${m.to} · ${formatDateTime(m.created_at)}`
      );
      const text = document.createElement("pre");
      text.className = "whatsapp-log__text";
      text.textContent = m.text || "";
      row.append(head, text);
      if (m.error) {
        const err = document.createElement("p");
        err.className = "whatsapp-log__error";
        err.textContent = m.error;
        row.appendChild(err);
      }
      if (m.status === "failed") {
        const retryBtn = document.createElement("button");
        retryBtn.type = "button";
        retryBtn.className = "btn-secondary whatsapp-log__retry";
        retryBtn.dataset.retry = m.id;
        retryBtn.textContent = "Retry";
        row.appendChild(retryBtn);
      }
      waLog.appendChild(row);
    });
  }

  async function loadWhatsapp() {
    clearTimeout(waPollTimer);
    if (!waOverlay || waOverlay.hidden) return;
    try {
      const payload = await AUTH.apiFetch(whatsappPath());
      if (waOverlay.hidden) return;
      renderWaConnection(payload);
      renderWaLog(payload);
      if (waStatus && waStatus.dataset.loading) {
        delete waStatus.dataset.loading;
        showWaStatus("");
      }
      const s = payload.status || {};
      const queued = (payload.messages || []).some((m) => m.status === "queued");
      if (queued || (!s.connected && s.state !== "offline")) {
        waPollTimer = setTimeout(loadWhatsapp, queued ? 3000 : 10000);
      }
    } catch (err) {
      showWaStatus(err.message || "Could not load WhatsApp status", true);
    }
  }

  async function waAction(sub, body, busyMessage) {
    showWaStatus(busyMessage, false);
    try {
      const result = await AUTH.apiFetch(whatsappPath(sub), {
        method: "POST",
        body: JSON.stringify(body || {})
      });
      showWaStatus(result.message || "", false);
      return result;
    } catch (err) {
      showWaStatus(err.message || "WhatsApp request failed", true);
      return null;
    } finally {
      loadWhatsapp();
    }
  }

  function openWhatsappModal() {
    if (!waOverlay) return;
    waOverlay.hidden = false;
    document.body.classList.add("send-coupon-open");
    if (waStatus) waStatus.dataset.loading = "1";
    showWaStatus("Loading WhatsApp status…", false);
    loadWhatsapp();
  }

  function closeWhatsappModal() {
    if (!waOverlay) return;
    clearTimeout(waPollTimer);
    waOverlay.hidden = true;
    document.body.classList.remove("send-coupon-open");
    showWaStatus("");
  }

  async function initializeProfilePage() {
    const authed = await ensureLoggedIn();
    if (!authed) {
      window.location.href = kundaliHref("?auth=login");
      return;
    }
    await loadProfileData();
  }

  // --- Changing the mobile or the email needs a code sent to the new one ---
  // Save sends the codes, the user verifies each one, and the profile is saved once all are verified.

  const CONTACT_CHANNELS = ["mobile", "email"];
  const savedContact = { mobile: "", email: "" };
  const contactCodes = { mobile: newContactCode(), email: newContactCode() };
  let profileBusy = false;

  function newContactCode() {
    return { target: "", sent: false, proof: "", busy: false, waitUntil: 0, timer: null };
  }

  function readMobileEntry() {
    const input = document.getElementById("profile-mobile");
    return formUtils().readPhoneField
      ? formUtils().readPhoneField(input)
      : { dial: "91", local: input.value, stored: input.value };
  }

  function readProfileValues() {
    const lifeEl = document.getElementById("profile-life-events");
    return {
      name: document.getElementById("profile-name").value,
      mobile: readMobileEntry(),
      email: String(document.getElementById("profile-email").value || "").trim(),
      lifeEvents: lifeEl ? lifeEl.value : ""
    };
  }

  /** The new mobile or email, or "" when it is unchanged (or the email is removed, which needs no code). */
  function changedTarget(channel, values) {
    if (channel === "mobile") {
      return values.mobile.stored && values.mobile.stored !== savedContact.mobile ? values.mobile.stored : "";
    }
    const email = values.email.toLowerCase();
    return email && email !== savedContact.email ? values.email : "";
  }

  function contactEls(channel) {
    const q = (sel) => form.querySelector(sel);
    return {
      note: q(`[data-profile-otp-note="${channel}"]`),
      row: q(`[data-profile-otp-row="${channel}"]`),
      code: q(`#profile-${channel}-otp`),
      verify: q(`[data-profile-otp-verify="${channel}"]`),
      resend: q(`[data-profile-otp-resend="${channel}"]`)
    };
  }

  function showContactNote(channel, message, isError) {
    const note = contactEls(channel).note;
    if (!note) return;
    note.textContent = message || "";
    note.hidden = !message;
    note.classList.toggle("otp-note--error", Boolean(isError));
  }

  function contactWait(state) {
    return Math.max(0, Math.ceil((state.waitUntil - Date.now()) / 1000));
  }

  function syncContactCode(channel) {
    const state = contactCodes[channel];
    const els = contactEls(channel);
    if (els.row) els.row.hidden = !state.sent || Boolean(state.proof);
    if (els.verify) els.verify.disabled = profileBusy || state.busy;
    if (els.code) els.code.disabled = profileBusy;
    if (els.resend) {
      const wait = contactWait(state);
      els.resend.textContent = wait > 0 ? ptf("auth.otpResendIn", { s: wait }) : pt("auth.otpResendNow");
      els.resend.disabled = profileBusy || state.busy || wait > 0;
    }
  }

  function startContactWait(channel, seconds) {
    const state = contactCodes[channel];
    state.waitUntil = Date.now() + Math.max(0, Number(seconds) || 0) * 1000;
    if (state.timer) clearInterval(state.timer);
    state.timer = setInterval(() => {
      if (contactWait(state) <= 0) {
        clearInterval(state.timer);
        state.timer = null;
      }
      syncContactCode(channel);
    }, 1000);
    syncContactCode(channel);
  }

  function resetContactCode(channel) {
    const state = contactCodes[channel];
    if (state.timer) clearInterval(state.timer);
    contactCodes[channel] = newContactCode();
    const els = contactEls(channel);
    if (els.code) els.code.value = "";
    showContactNote(channel, "");
    syncContactCode(channel);
  }

  function resetContactCodes() {
    if (!form) return;
    CONTACT_CHANNELS.forEach(resetContactCode);
  }

  function setProfileBusy(busy) {
    profileBusy = busy;
    form.querySelectorAll("input, textarea, button").forEach((el) => {
      el.disabled = busy;
    });
    if (!busy) CONTACT_CHANNELS.forEach(syncContactCode);
  }

  /** Channels whose new value is not verified yet. */
  function unverifiedChannels(values) {
    return CONTACT_CHANNELS.filter((channel) => {
      const target = changedTarget(channel, values);
      const state = contactCodes[channel];
      return target && !(state.proof && state.target === target);
    });
  }

  async function sendContactCode(channel, target) {
    const state = contactCodes[channel];
    state.busy = true;
    syncContactCode(channel);
    try {
      const payload = await AUTH.sendProfileCode(channel, target);
      state.target = target;
      state.sent = true;
      state.proof = "";
      let message = payload.message || pt("auth.otpSentShort");
      if (payload.dev_otp) message = `${message} ${payload.dev_otp}`;
      showContactNote(channel, message, false);
      startContactWait(channel, payload.resend_after);
      const code = contactEls(channel).code;
      if (code) code.value = "";
      return true;
    } catch (err) {
      const retry = err && err.payload && err.payload.retry_after;
      if (retry) startContactWait(channel, retry);
      showContactNote(channel, (err && err.message) || "Could not send the code", true);
      return false;
    } finally {
      state.busy = false;
      syncContactCode(channel);
    }
  }

  async function saveProfile(values) {
    setProfileBusy(true);
    if (LOADING) {
      LOADING.startStatusLoadingIndicator(statusEl);
    } else {
      showStatus("Saving…", false);
    }
    try {
      const payload = await AUTH.updateProfile(values.name, values.mobile.stored, values.email, values.lifeEvents, {
        mobile: contactCodes.mobile.proof,
        email: contactCodes.email.proof
      });
      renderProfileSummary(payload.profile || {}, payload.usage || payload.user || {});
      populateProfileForm(payload.profile || {});
      showStatus(payload.message || "Profile updated.", false);
    } catch (err) {
      showStatus(err.message || "Could not update profile", true);
    } finally {
      setProfileBusy(false);
    }
  }

  async function verifyContactCode(channel) {
    const state = contactCodes[channel];
    if (profileBusy || state.busy || !state.sent || state.proof) return;
    const codeInput = contactEls(channel).code;
    const otp = String((codeInput && codeInput.value) || "").replace(/\D/g, "");
    if (otp.length !== 6) {
      showContactNote(channel, pt("auth.otpEnterSix"), true);
      return;
    }
    state.busy = true;
    syncContactCode(channel);
    try {
      const payload = await AUTH.verifySignupCode(channel, state.target, otp);
      state.proof = payload.proof || "";
      if (state.timer) clearInterval(state.timer);
      state.timer = null;
      showContactNote(channel, pt("auth.verified"), false);
    } catch (err) {
      showContactNote(channel, (err && err.message) || "Could not verify the code", true);
      return;
    } finally {
      state.busy = false;
      syncContactCode(channel);
    }
    const values = readProfileValues();
    const left = unverifiedChannels(values);
    if (left.length) {
      showStatus(pt(left[0] === "mobile" ? "profile.verifyMobileToSave" : "profile.verifyEmailToSave"), false);
      return;
    }
    await saveProfile(values);
  }

  if (form) {
    CONTACT_CHANNELS.forEach((channel) => {
      const els = contactEls(channel);
      if (els.verify) els.verify.addEventListener("click", () => verifyContactCode(channel));
      if (els.code) {
        els.code.addEventListener("keydown", (event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            verifyContactCode(channel);
          }
        });
      }
      if (els.resend) {
        els.resend.addEventListener("click", () => {
          const state = contactCodes[channel];
          if (!profileBusy && !state.busy && state.target && contactWait(state) <= 0) {
            sendContactCode(channel, state.target);
          }
        });
      }
      // Editing the field again drops a code sent to the old value.
      const input = document.getElementById(`profile-${channel}`);
      if (input) {
        input.addEventListener("input", () => {
          const state = contactCodes[channel];
          if (state.target && changedTarget(channel, readProfileValues()) !== state.target) {
            resetContactCode(channel);
          }
        });
      }
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (profileBusy) return;
      const values = readProfileValues();
      const profileError = formUtils().validateProfileInput
        ? formUtils().validateProfileInput(values.name, values.mobile.local, values.email, values.lifeEvents, values.mobile.dial)
        : null;
      if (profileError) {
        showStatus(profileError, true);
        return;
      }
      const pending = unverifiedChannels(values);
      if (!pending.length) {
        await saveProfile(values);
        return;
      }
      setProfileBusy(true);
      showStatus("");
      let anySent = false;
      try {
        for (const channel of pending) {
          const target = changedTarget(channel, values);
          const state = contactCodes[channel];
          // A code already sent to this value can still be used; send again only when allowed.
          if (state.sent && state.target === target && contactWait(state) > 0) {
            anySent = true;
            continue;
          }
          if (await sendContactCode(channel, target)) anySent = true;
        }
      } finally {
        setProfileBusy(false);
      }
      if (anySent) {
        const both = pending.length > 1;
        showStatus(
          pt(both ? "profile.verifyBothToSave" : pending[0] === "mobile" ? "profile.verifyMobileToSave" : "profile.verifyEmailToSave"),
          false
        );
        const first = contactEls(pending[0]).code;
        if (first) window.requestAnimationFrame(() => first.focus());
      }
    });
  }

  if (passwordForm) {
    passwordForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const currentPassword = document.getElementById("profile-current-password").value;
      const newPassword = document.getElementById("profile-new-password").value;
      const confirmPassword = document.getElementById("profile-confirm-password").value;
      const passwordError = formUtils().validatePasswordChangeInput
        ? formUtils().validatePasswordChangeInput(currentPassword, newPassword, confirmPassword)
        : newPassword !== confirmPassword
          ? "New passwords do not match."
          : null;
      if (passwordError) {
        showFieldStatus(passwordStatusEl, passwordError, true);
        return;
      }
      passwordForm.querySelectorAll("input, button").forEach((el) => {
        el.disabled = true;
      });
      showFieldStatus(passwordStatusEl, "Updating password…", false);
      try {
        const payload = await AUTH.updatePassword(currentPassword, newPassword, confirmPassword);
        AUTH.clearSession();
        showFieldStatus(
          passwordStatusEl,
          payload.message || "Password updated. Please sign in again.",
          false
        );
        passwordForm.reset();
        window.setTimeout(() => {
          window.location.href = kundaliHref("?auth=login");
        }, 1200);
      } catch (err) {
        showFieldStatus(passwordStatusEl, err.message || "Could not update password", true);
      } finally {
        passwordForm.querySelectorAll("input, button").forEach((el) => {
          el.disabled = false;
        });
      }
    });
  }

  if (profileLogoutBtn) {
    profileLogoutBtn.addEventListener("click", () => {
      const headerLogout = document.getElementById("site-logout-btn");
      if (headerLogout) {
        headerLogout.click();
        return;
      }
      AUTH.logout().finally(() => {
        window.location.replace(kundaliHref());
      });
    });
  }

  if (deleteStartBtn && deleteForm) {
    deleteStartBtn.addEventListener("click", () => {
      deleteForm.hidden = false;
      const passwordInput = document.getElementById("profile-delete-password");
      if (passwordInput) passwordInput.focus();
    });
  }

  if (deleteForm) {
    deleteForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const password = document.getElementById("profile-delete-password").value;
      const deleteError = formUtils().validatePasswordValue
        ? formUtils().validatePasswordValue(password)
        : !String(password || "")
          ? "Enter Password."
          : null;
      if (deleteError) {
        showFieldStatus(deleteStatusEl, deleteError, true);
        return;
      }
      deleteForm.querySelectorAll("input, button").forEach((el) => {
        el.disabled = true;
      });
      showFieldStatus(deleteStatusEl, "Deleting account…", false);
      try {
        const payload = await AUTH.deleteAccount(password);
        showFieldStatus(deleteStatusEl, payload.message || "Account deleted.", false);
        window.setTimeout(() => {
          window.location.href = kundaliHref();
        }, 1000);
      } catch (err) {
        showFieldStatus(deleteStatusEl, err.message || "Could not delete account", true);
        deleteForm.querySelectorAll("input, button").forEach((el) => {
          el.disabled = false;
        });
      }
    });
  }

  if (addWalletBtn) {
    addWalletBtn.addEventListener("click", async () => {
      if (AUTH.openWalletFlow) {
        const ok = await AUTH.openWalletFlow({ addMoney: true });
        if (ok) await loadProfileData();
      }
    });
  }

  if (buyUnlimitedBtn) {
    buyUnlimitedBtn.addEventListener("click", async () => {
      if (AUTH.openPremiumFlow) {
        await AUTH.openPremiumFlow();
        await loadProfileData();
      }
    });
  }

  if (sendCouponBtn) {
    sendCouponBtn.addEventListener("click", () => openSendCouponModal());
  }
  if (userNotesBtn) {
    userNotesBtn.addEventListener("click", () => openUserNotesModal());
  }
  if (couponClose) {
    couponClose.addEventListener("click", () => closeSendCouponModal());
  }
  if (notesClose) {
    notesClose.addEventListener("click", () => closeUserNotesModal());
  }
  if (couponOverlay) {
    couponOverlay.addEventListener("click", (event) => {
      if (event.target === couponOverlay) closeSendCouponModal();
    });
  }
  if (notesOverlay) {
    notesOverlay.addEventListener("click", (event) => {
      if (event.target === notesOverlay) closeUserNotesModal();
    });
  }
  if (whatsappBtn) {
    whatsappBtn.addEventListener("click", () => openWhatsappModal());
  }
  if (waOverlay) {
    waOverlay.addEventListener("click", (event) => {
      if (event.target === waOverlay) closeWhatsappModal();
    });
    waClose.addEventListener("click", () => closeWhatsappModal());
    waRefreshBtn.addEventListener("click", () => loadWhatsapp());
    waPairBtn.addEventListener("click", () => {
      waPairForm.hidden = false;
      waPairNumber.focus();
    });
    waUnlinkBtn.addEventListener("click", () => {
      if (global.confirm("Unlink WhatsApp from Saptarishi?")) {
        waAction("/logout", {}, "Unlinking…");
      }
    });
    waPairForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const result = await waAction("/pair", { number: waPairNumber.value }, "Getting pairing code…");
      if (result && result.code) {
        waPairCode.textContent = `On that phone: WhatsApp > Settings > Linked devices > Link a device > Link with phone number instead, then enter ${result.code}`;
        waPairCode.hidden = false;
        showWaStatus("");
      }
    });
    waTestForm.addEventListener("submit", (event) => {
      event.preventDefault();
      waAction("/test", { number: waTestNumber.value, text: waTestText.value }, "Sending…");
    });
    waLog.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-retry]");
      if (btn) waAction("/retry", { id: btn.dataset.retry }, "Queuing again…");
    });
  }

  if (nameSelect) {
    nameSelect.addEventListener("change", () => {
      const emails = emailsForName(nameSelect.value);
      fillSelect(
        emailSelect,
        "Select email…",
        emails.map((e) => ({ value: e.value, label: e.label }))
      );
      emailSelect.disabled = emails.length === 0;
      if (emails.length === 1) {
        emailSelect.value = emails[0].value;
      }
    });
  }

  if (notesNameSelect) {
    notesNameSelect.addEventListener("change", () => {
      const emails = emailsForUsers(notesUsers, notesNameSelect.value);
      fillSelect(
        notesEmailSelect,
        "Select email…",
        emails.map((e) => ({ value: e.value, label: e.label }))
      );
      notesEmailSelect.disabled = emails.length === 0;
      if (notesDetail) notesDetail.hidden = true;
      if (emails.length === 1) {
        notesEmailSelect.value = emails[0].value;
        loadSelectedUserNotes();
      } else {
        showNotesStatus("");
      }
    });
  }

  if (notesEmailSelect) {
    notesEmailSelect.addEventListener("change", () => {
      loadSelectedUserNotes();
    });
  }

  if (amountSelect) {
    amountSelect.addEventListener("change", () => {
      populateCouponCodes();
    });
  }

  if (couponForm) {
    couponForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const userId = emailSelect?.value || "";
      const amountInr = Number(amountSelect?.value || 0);
      const coupon = codeSelect?.value || "";
      const prefix = expectedCouponPrefix(amountInr);
      if (!userId || !amountInr || !coupon) {
        showCouponStatus("Select name, email, amount, and coupon.", true);
        return;
      }
      if (prefix && !String(coupon).toUpperCase().startsWith(prefix)) {
        showCouponStatus(
          `Coupon ${coupon} does not belong to ₹${amountInr} (expected ${prefix}-…).`,
          true
        );
        return;
      }
      const submitBtn = document.getElementById("send-coupon-submit");
      if (submitBtn) submitBtn.disabled = true;
      couponForm.querySelectorAll("select, button").forEach((el) => {
        el.disabled = true;
      });
      showCouponStatus("Sending coupon email…", false);
      try {
        const result = await AUTH.sendDbCoupon({
          id: userId,
          amount_inr: amountInr,
          coupon_code: coupon
        });
        showCouponStatus(
          result.message || `Sent ${result.coupon_code} to ${result.email}.`,
          Boolean(result.error && !result.sent)
        );
        // Refresh unused coupon list after send.
        const walletPayload = await AUTH.fetchDbWallet();
        applyWalletCouponPayload(walletPayload);
        populateAmountOptions();
        if (amountSelect) {
          amountSelect.value = String(amountInr);
          populateCouponCodes();
        }
      } catch (err) {
        showCouponStatus(err.message || "Could not send coupon", true);
      } finally {
        couponForm.querySelectorAll("select, button").forEach((el) => {
          el.disabled = false;
        });
        if (emailSelect && !emailSelect.value) emailSelect.disabled = !nameSelect?.value;
        if (amountSelect) amountSelect.disabled = false;
        if (codeSelect) codeSelect.disabled = !amountSelect?.value;
      }
    });
  }

  global.addEventListener("saptarishi-auth-changed", () => {
    const user = AUTH.getUser();
    if (user) renderProfileSummary(user, AUTH.getUsage() || user);
  });

  document.addEventListener("saptarishi-lang-change", () => {
    if (!lastProfileSummary) return;
    renderProfileSummary(lastProfileSummary.profile, lastProfileSummary.usage);
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => initializeProfilePage());
  } else {
    initializeProfilePage();
  }
})(window);
