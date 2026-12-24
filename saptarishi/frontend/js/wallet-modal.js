// Copyright © 2018-2026 Raviramamangalam Group Pvt Ltd. All rights reserved.
/** Add money modal: choose amount; on a phone pick a UPI app and Pay opens it, on a computer scan the QR. */

(function walletModalModule(global) {
  const AUTH = global.SaptarishiAuth;
  if (!AUTH) return;

  const AC = typeof SAPTARISHI_CONSTANTS !== "undefined" ? SAPTARISHI_CONSTANTS : null;
  if (!AC) return;

  const OTHER_PLAN_ID = "other";
  const PLANS = Array.isArray(AC.WALLET_TOPUP_DEFAULTS)
    ? AC.WALLET_TOPUP_DEFAULTS.slice()
    : [
        { id: "wallet_51", amount_inr: 51, detail: "1 kundali, new birth" },
        { id: "upi_unlimited", amount_inr: 599, detail: "Unlimited", buy_unlimited: true }
      ];
  const UPI_APPS = Array.isArray(AC.WALLET_UPI_APPS) ? AC.WALLET_UPI_APPS.slice() : [];
  const UPI_MIN = Number(AC.WALLET_UPI_MIN_INR) || 1;
  const UPI_MAX = Number(AC.WALLET_UPI_MAX_INR) || 10000;

  const LOADING = global.SaptarishiLoading;
  const CU = global.SaptarishiCommonUtils || null;

  function tr(key, fallback) {
    const I18N = global.SaptarishiI18n;
    if (key && I18N && I18N.t) {
      const text = I18N.t(key);
      if (text && text !== key) return text;
    }
    return fallback;
  }

  function isIosNativeApp() {
    return (
      document.documentElement.classList.contains("saptarishi-native-ios") ||
      /SaptarishiIosApp/i.test(navigator.userAgent || "") ||
      (/SaptarishiNativeApp/i.test(navigator.userAgent || "") &&
        /iPhone|iPad|iPod/i.test(navigator.userAgent || ""))
    );
  }

  function isAndroidNativeApp() {
    return (
      /SaptarishiNativeApp/i.test(navigator.userAgent || "") &&
      !/iPhone|iPad|iPod/i.test(navigator.userAgent || "")
    );
  }

  function isIosDevice() {
    const ua = navigator.userAgent || "";
    return /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
  }

  /** UPI apps open only on a phone; a computer pays by scanning the QR. */
  function isPhone() {
    const ua = navigator.userAgent || "";
    return /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || isIosDevice();
  }

  function paidPlanNote() {
    if (CU && CU.paidPlanNote) return CU.paidPlanNote();
    const freeBirths = AC.FREE_BIRTHS_PER_USER ?? 1;
    const basicAmount = AC.BIRTH_CHARGE_INR ?? AC.QUERY_CHARGE_INR ?? 51;
    return (
      `Free Plan: ${freeBirths} birth date free, with kundali and remedies\n` +
      `Basic Plan: ₹${basicAmount} for each new birth date after that (pay once; that date and place then open free with any time)\n` +
      `Unlimited Plan: ₹${AC.PREMIUM_UNLIMITED_AMOUNT_INR ?? 599} per month: unlimited kundali, remedy, prediction, Muhurta and Ask Granth\n` +
      `Ask Granth: ₹${AC.ASK_GRANTH_ANSWER_CHARGE_INR ?? 51} for ${AC.ASK_GRANTH_ANSWERS_PER_CHARGE ?? 3} answers found in the books, taken only when found`
    );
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

  function formatInr(amount) {
    return `₹${Number(amount).toLocaleString("en-IN")}`;
  }

  let overlay = null;
  let resolvePending = null;
  let statusEl = null;
  let payBtn = null;
  let otherWrap = null;
  let otherInput = null;
  let leadEl = null;
  let balanceEl = null;
  let successPanel = null;
  let successTextEl = null;
  let reopenBtn = null;
  let paymentPanel = null;
  let summaryPanel = null;
  let planLineEl = null;
  let memberEl = null;
  let addMoneyBtn = null;
  let titleEl = null;
  let planPickerEl = null;
  let appPickerEl = null;
  let plansNoteEl = null;
  let busy = false;
  let selectedPlanId = PLANS[0]?.id || "wallet_51";
  let selectedAppId = UPI_APPS[0]?.id || "upi";
  let lastUpiLink = "";
  let qrToggleBtn = null;
  let qrBoxEl = null;
  let qrCaptionEl = null;
  const onComputer = !isPhone();

  function setQrOpen(open) {
    if (qrBoxEl) qrBoxEl.hidden = !open;
    if (qrToggleBtn) {
      qrToggleBtn.setAttribute("aria-expanded", String(Boolean(open)));
      qrToggleBtn.textContent = open
        ? tr("wallet.hideQr", "Hide QR code")
        : tr("wallet.showQr", "Show QR code");
    }
    if (open && qrBoxEl && !onComputer) {
      global.requestAnimationFrame(() => qrBoxEl.scrollIntoView({ block: "nearest", behavior: "smooth" }));
    }
  }

  function qrImageUrl() {
    const rel = AC.PREMIUM_SCANNER_IMAGE;
    if (/^https?:\/\//i.test(rel) || rel.startsWith("/")) return rel;
    return `/frontend/html/${rel.replace(/^\.\//, "")}`;
  }

  function planById(planId) {
    return PLANS.find((plan) => plan.id === planId) || null;
  }

  /** The amount to pay now, or 0 when Other amount is empty or out of range. */
  function selectedAmount() {
    const plan = planById(selectedPlanId);
    if (plan) return Number(plan.amount_inr) || 0;
    const value = Math.floor(Number(otherInput && otherInput.value));
    return value >= UPI_MIN && value <= UPI_MAX ? value : 0;
  }

  function upiLink(appId, amount) {
    // The UPI ID keeps its "@": some UPI apps do not read "%40".
    const query = [
      `pa=${String(AC.WALLET_UPI_ID || "").replace(/[^A-Za-z0-9.@_-]/g, "")}`,
      `pn=${encodeURIComponent(AC.WALLET_UPI_NAME || "")}`,
      `am=${Number(amount).toFixed(2)}`,
      "cu=INR",
      `tn=${encodeURIComponent(AC.WALLET_UPI_NOTE || "Saptarishi wallet")}`
    ].join("&");
    const base = {
      gpay: isIosDevice() ? "gpay://upi/pay" : "tez://upi/pay",
      phonepe: "phonepe://pay",
      paytm: "paytmmp://pay"
    }[appId] || "upi://pay";
    return `${base}?${query}`;
  }

  /**
   * Open the UPI app. In the Android app a hidden frame is used: the app hands the link
   * to the phone, and when that UPI app is missing the frame fails quietly instead of the page.
   */
  function openUpiApp(link) {
    if (!link) return;
    if (isAndroidNativeApp()) {
      const frame = document.createElement("iframe");
      frame.style.display = "none";
      frame.src = link;
      document.body.appendChild(frame);
      global.setTimeout(() => frame.remove(), 3000);
      return;
    }
    global.location.href = link;
  }

  function renderPlanPicker() {
    if (!planPickerEl) return;
    planPickerEl.replaceChildren();
    const choices = PLANS.concat([{ id: OTHER_PLAN_ID }]);
    for (const plan of choices) {
      const label = document.createElement("label");
      label.className = "premium-modal__plan wallet-pay__row";
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "wallet-plan";
      input.value = plan.id;
      input.checked = plan.id === selectedPlanId;
      input.addEventListener("change", () => {
        if (!input.checked) return;
        selectedPlanId = plan.id;
        updateSelectedPlanDisplay();
        if (plan.id === OTHER_PLAN_ID && otherInput) otherInput.focus();
      });
      const text = document.createElement("span");
      text.className = "premium-modal__plan-text";
      if (plan.id === OTHER_PLAN_ID) {
        text.textContent = tr("wallet.other", "Other amount");
        label.append(input, text);
        if (otherWrap) label.appendChild(otherWrap);
      } else {
        text.textContent = `${formatInr(plan.amount_inr)} `;
        const detail = document.createElement("span");
        detail.className = "wallet-pay__plan-sub";
        detail.textContent = `(${tr(plan.detail_key, plan.detail || "")})`;
        text.appendChild(detail);
        label.append(input, text);
      }
      planPickerEl.appendChild(label);
    }
    updateSelectedPlanDisplay();
  }

  function renderAppPicker() {
    if (!appPickerEl) return;
    appPickerEl.replaceChildren();
    for (const app of UPI_APPS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "wallet-pay__app";
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", String(app.id === selectedAppId));
      const icon = document.createElement("span");
      icon.className = "wallet-pay__icon";
      const img = document.createElement("img");
      img.src = app.icon;
      img.alt = "";
      img.width = 44;
      img.height = 22;
      icon.appendChild(img);
      const name = document.createElement("span");
      name.className = "wallet-pay__app-name";
      name.textContent = tr(app.name_key, app.name);
      const check = document.createElement("span");
      check.className = "wallet-pay__check";
      check.setAttribute("aria-hidden", "true");
      check.textContent = "✓";
      icon.appendChild(check);
      btn.append(icon, name);
      btn.addEventListener("click", () => {
        if (busy) return;
        selectedAppId = app.id;
        appPickerEl.querySelectorAll(".wallet-pay__app").forEach((node) => {
          node.setAttribute("aria-checked", String(node === btn));
        });
      });
      appPickerEl.appendChild(btn);
    }
  }

  function updateSelectedPlanDisplay() {
    if (otherWrap) otherWrap.hidden = selectedPlanId !== OTHER_PLAN_ID;
    const amount = selectedAmount();
    if (payBtn) {
      // A computer pays by scanning the QR, then says so; a phone opens the UPI app.
      const label = onComputer ? tr("wallet.paid", "I have paid") : tr("wallet.pay", "Pay");
      payBtn.textContent = amount ? `${label} ${formatInr(amount)}` : label;
    }
    if (qrCaptionEl) {
      const scan = tr("wallet.scanAny", "Scan with any UPI app and pay");
      qrCaptionEl.textContent = onComputer && amount ? `${scan} ${formatInr(amount)}` : scan;
    }
  }

  function ensureWalletModalMounted() {
    if (overlay) return;

    overlay = document.createElement("div");
    overlay.id = "wallet-modal-overlay";
    overlay.className = "premium-modal-overlay";
    overlay.hidden = true;
    overlay.setAttribute("role", "presentation");
    overlay.innerHTML = `
      <div class="premium-modal premium-modal--wallet" role="dialog" aria-modal="true" aria-labelledby="wallet-modal-title">
        <button type="button" class="premium-modal__close" id="wallet-modal-close" data-i18n-aria="auth.close" aria-label="Close">&times;</button>
        <h2 id="wallet-modal-title" class="premium-modal__title" data-i18n="wallet.title">Wallet</h2>
        <p id="wallet-modal-lead" class="premium-modal__lead" hidden></p>
        <div id="wallet-modal-summary-panel" class="premium-modal__wallet-summary profile-summary__grid">
          <div class="profile-summary__left">
            <p id="wallet-modal-balance" class="profile-summary__wallet"></p>
            <p id="wallet-modal-plan" class="profile-summary__plan"></p>
            <p id="wallet-modal-member" class="profile-summary__meta"></p>
          </div>
          <div class="profile-summary__right">
            <p id="wallet-modal-plans-note" class="paid-plans-note"></p>
            <div class="profile-summary__actions">
              <button type="button" id="wallet-modal-add-btn" class="btn-secondary" data-i18n="profile.addWallet">Add money</button>
              <button type="button" id="wallet-modal-unlimited-btn" class="btn-secondary" data-i18n="profile.buyUnlimited">Buy Unlimited plan</button>
            </div>
          </div>
        </div>
        <div id="wallet-modal-payment-panel" class="premium-modal__panel" hidden>
          <div id="wallet-modal-plan-picker" class="premium-modal__plans wallet-pay__plans" role="radiogroup" data-i18n-aria="wallet.choose" aria-label="Choose amount"></div>
          <span class="wallet-pay__other" id="wallet-modal-other-wrap" hidden>
            <span>₹</span>
            <input
              type="number"
              id="wallet-modal-other"
              min="${UPI_MIN}"
              max="${UPI_MAX}"
              step="1"
              inputmode="numeric"
              data-i18n-placeholder="wallet.otherPlaceholder"
              placeholder="Enter amount"
              aria-label="Other amount"
            />
          </span>
          <p class="wallet-pay__label" data-phone-only data-i18n="wallet.payUsing">Pay using UPI</p>
          <div id="wallet-modal-apps" class="wallet-pay__apps" data-phone-only role="radiogroup" aria-label="UPI app"></div>
          <p class="wallet-pay__hint" data-phone-only data-i18n="wallet.appHint">Actual app selection depends on the phone and installed UPI applications.</p>
          <button type="button" class="wallet-pay__btn" id="wallet-modal-pay">Pay</button>
          <button type="button" class="wallet-pay__qr-toggle" id="wallet-modal-qr-toggle" data-phone-only aria-expanded="false" aria-controls="wallet-modal-qr">Show QR code</button>
          <div class="wallet-pay__qr" id="wallet-modal-qr" hidden>
            <span id="wallet-modal-qr-caption">Scan with any UPI app and pay</span>
            <img src="${qrImageUrl()}" alt="UPI QR code" width="170" height="170" loading="lazy" />
          </div>
        </div>
        <div id="wallet-modal-success-panel" class="premium-modal__panel premium-modal__panel--success" hidden>
          <p class="premium-modal__success" data-i18n="wallet.updated">Wallet updated.</p>
          <button type="button" class="wallet-pay__again" id="wallet-modal-reopen" data-i18n="wallet.openAgain" hidden>Open the UPI app again</button>
          <button type="button" class="premium-modal__done" id="wallet-modal-done" data-i18n="wallet.continue">Continue</button>
        </div>
        <p id="wallet-modal-status" class="status premium-modal__status" role="status" aria-live="polite" hidden></p>
      </div>
    `;
    document.body.appendChild(overlay);
    if (global.SaptarishiI18n && global.SaptarishiI18n.apply) global.SaptarishiI18n.apply(overlay);

    statusEl = overlay.querySelector("#wallet-modal-status");
    leadEl = overlay.querySelector("#wallet-modal-lead");
    titleEl = overlay.querySelector("#wallet-modal-title");
    planLineEl = overlay.querySelector("#wallet-modal-plan");
    balanceEl = overlay.querySelector("#wallet-modal-balance");
    memberEl = overlay.querySelector("#wallet-modal-member");
    summaryPanel = overlay.querySelector("#wallet-modal-summary-panel");
    addMoneyBtn = overlay.querySelector("#wallet-modal-add-btn");
    payBtn = overlay.querySelector("#wallet-modal-pay");
    otherWrap = overlay.querySelector("#wallet-modal-other-wrap");
    otherInput = overlay.querySelector("#wallet-modal-other");
    successPanel = overlay.querySelector("#wallet-modal-success-panel");
    successTextEl = overlay.querySelector("#wallet-modal-success-panel .premium-modal__success");
    reopenBtn = overlay.querySelector("#wallet-modal-reopen");
    paymentPanel = overlay.querySelector("#wallet-modal-payment-panel");
    planPickerEl = overlay.querySelector("#wallet-modal-plan-picker");
    appPickerEl = overlay.querySelector("#wallet-modal-apps");
    plansNoteEl = overlay.querySelector("#wallet-modal-plans-note");
    if (plansNoteEl) plansNoteEl.textContent = paidPlanNote();

    qrToggleBtn = overlay.querySelector("#wallet-modal-qr-toggle");
    qrBoxEl = overlay.querySelector("#wallet-modal-qr");
    if (qrToggleBtn) {
      qrToggleBtn.addEventListener("click", () => setQrOpen(qrBoxEl ? qrBoxEl.hidden : false));
    }
    qrCaptionEl = overlay.querySelector("#wallet-modal-qr-caption");
    if (onComputer) {
      // A computer cannot open UPI apps: no app list, the QR shows above "I have paid".
      overlay.querySelectorAll("[data-phone-only]").forEach((node) => {
        node.hidden = true;
      });
      if (qrBoxEl && payBtn) payBtn.before(qrBoxEl);
    }
    setQrOpen(onComputer);

    overlay.querySelector("#wallet-modal-close").addEventListener("click", () => close(false));
    overlay.querySelector("#wallet-modal-done").addEventListener("click", () => close(true));
    if (addMoneyBtn) {
      addMoneyBtn.addEventListener("click", () => showAddMoneyView());
    }
    const unlimitedBtn = overlay.querySelector("#wallet-modal-unlimited-btn");
    if (unlimitedBtn) {
      unlimitedBtn.addEventListener("click", async () => {
        close(false);
        if (AUTH.openPremiumFlow) await AUTH.openPremiumFlow();
      });
    }
    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) close(false);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && overlay && !overlay.hidden) {
        close(false);
      }
    });

    if (otherInput) {
      otherInput.addEventListener("input", () => {
        showStatus("");
        updateSelectedPlanDisplay();
      });
    }
    if (reopenBtn) {
      reopenBtn.addEventListener("click", () => openUpiApp(lastUpiLink));
    }
    if (payBtn) payBtn.addEventListener("click", onPay);

    renderPlanPicker();
    renderAppPicker();
  }

  async function onPay() {
    if (busy) return;
    if (!AUTH.getToken()) {
      showStatus("Please sign in first, then add money.", true);
      return;
    }
    if (typeof AUTH.upiTopupWallet !== "function") {
      showStatus("Refresh the page, then tap Pay again.", true);
      return;
    }
    const amount = selectedAmount();
    if (!amount) {
      showStatus(`Enter an amount from ${formatInr(UPI_MIN)} to ${formatInr(UPI_MAX)}.`, true);
      if (otherInput && selectedPlanId === OTHER_PLAN_ID) otherInput.focus();
      return;
    }
    const plan = planById(selectedPlanId);
    const buyUnlimited = Boolean(plan && plan.buy_unlimited);
    // On a computer the money was paid by scanning the QR.
    const appId = onComputer ? "qr" : selectedAppId;
    lastUpiLink = onComputer ? "" : upiLink(appId, amount);

    setBusy(true);
    startLoading();
    try {
      const payload = await AUTH.upiTopupWallet({ amountInr: amount, upiApp: appId, buyUnlimited });
      stopLoading();
      setBusy(false);
      const added = payload.message || `${formatInr(amount)} added to your wallet.`;
      showSuccess(onComputer ? added : `${added} Finish the payment in your UPI app.`, {
        showReopen: !onComputer
      });
      renderWalletSummary(payload.user || payload.usage);
      if (!onComputer) openUpiApp(lastUpiLink);
    } catch (err) {
      stopLoading();
      setBusy(false);
      showStatus(err.message || "Could not add money. Try again.", true);
    }
  }

  function formatMemberSince(iso) {
    if (!iso) return "";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  }

  function renderWalletSummary(source) {
    const usage = source || AUTH.getUsage() || AUTH.getUser() || {};
    const user = AUTH.getUser() || {};
    const bal =
      source && source.wallet_balance_inr != null
        ? Math.max(0, Math.floor(Number(source.wallet_balance_inr) || 0))
        : AUTH.getWalletBalance
          ? AUTH.getWalletBalance(usage)
          : Math.max(0, Math.floor(Number(usage.wallet_balance_inr) || 0));
    const freeLimit = AC.FREE_BIRTHS_PER_USER ?? 1;
    const freeLeft = AUTH.getFreeBirthsRemaining
      ? AUTH.getFreeBirthsRemaining(usage)
      : Math.max(0, freeLimit - (Number(usage.free_births_used) || 0));
    const isPaid = Boolean(usage.is_premium || user.is_premium);
    const tier = usage.premium_tier || user.premium_tier;
    const isUnlimited = Boolean(isPaid && tier && tier !== "pack_299");

    if (planLineEl) {
      if (isUnlimited) {
        setCurrentPlanLine(planLineEl, "Unlimited Plan");
      } else if (freeLeft > 0) {
        setCurrentPlanLine(
          planLineEl,
          `Free Plan · ${freeLeft} of ${freeLimit} birth${freeLimit === 1 ? "" : "s"} left`
        );
      } else {
        setCurrentPlanLine(planLineEl, "Basic Plan");
      }
    }

    if (balanceEl) {
      balanceEl.textContent = `Wallet Balance: ₹${bal}`;
    }

    if (plansNoteEl) {
      plansNoteEl.textContent = paidPlanNote();
    }

    if (memberEl) {
      const joined = formatMemberSince(user.created_at || usage.created_at);
      memberEl.textContent = joined ? `Member since ${joined}` : "";
      memberEl.hidden = !joined;
    }
  }

  function wantsAddMoney(options) {
    return Boolean(
      options.addMoney ||
        options.message ||
        options.suggestedAmountInr != null ||
        options.selectedPlanId
    );
  }

  function showSummaryView() {
    if (titleEl) titleEl.textContent = tr("wallet.title", "Wallet");
    if (leadEl) {
      leadEl.textContent = "";
      leadEl.hidden = true;
    }
    if (summaryPanel) summaryPanel.hidden = false;
    if (paymentPanel) paymentPanel.hidden = true;
    if (successPanel) successPanel.hidden = true;
    renderWalletSummary();
  }

  function showAddMoneyView({ message = "" } = {}) {
    if (titleEl) titleEl.textContent = tr("profile.addWallet", "Add money");
    if (leadEl) {
      const text = message || "";
      leadEl.textContent = text;
      leadEl.hidden = !text;
    }
    if (summaryPanel) summaryPanel.hidden = true;
    if (paymentPanel) paymentPanel.hidden = false;
    if (successPanel) successPanel.hidden = true;
    renderPlanPicker();
  }

  async function loadWalletInfo() {
    try {
      const payload = await AUTH.fetchWalletInfo();
      renderWalletSummary({
        ...(AUTH.getUsage() || AUTH.getUser() || {}),
        wallet_balance_inr:
          payload.wallet_balance_inr != null ? payload.wallet_balance_inr : AUTH.getWalletBalance()
      });
    } catch {
      renderWalletSummary();
    }
  }

  function setBusy(value) {
    busy = value;
    if (paymentPanel) {
      paymentPanel.querySelectorAll("input, button").forEach((el) => {
        el.disabled = value;
      });
    }
    const closeBtn = overlay.querySelector("#wallet-modal-close");
    if (closeBtn) closeBtn.disabled = value;
  }

  function startLoading() {
    if (CU && CU.startStatusLoading) {
      CU.startStatusLoading(statusEl, () => showStatus("Adding money…"));
      return;
    }
    if (LOADING && statusEl) {
      LOADING.startStatusLoadingIndicator(statusEl);
      return;
    }
    if (statusEl) {
      statusEl.hidden = false;
      statusEl.classList.remove("error");
      statusEl.textContent = "Adding money…";
    }
  }

  function stopLoading() {
    if (LOADING && statusEl) {
      LOADING.stopStatusLoadingIndicator(statusEl);
    }
  }

  function showStatus(message, isError) {
    if (CU && CU.setStatusMessage) {
      CU.setStatusMessage(statusEl, message, isError, false);
      return;
    }
    if (!statusEl) return;
    if (LOADING) LOADING.stopStatusLoadingIndicator(statusEl);
    statusEl.textContent = message || "";
    statusEl.hidden = !message;
    statusEl.classList.remove("status--loading");
    statusEl.classList.toggle("error", Boolean(isError));
  }

  function showSuccess(message, { showReopen = false } = {}) {
    if (summaryPanel) summaryPanel.hidden = true;
    if (paymentPanel) paymentPanel.hidden = true;
    if (successPanel) {
      successPanel.hidden = false;
      if (successTextEl && message) successTextEl.textContent = message;
    }
    if (reopenBtn) reopenBtn.hidden = !showReopen;
    showStatus("");
    global.dispatchEvent(
      new CustomEvent("saptarishi-auth-changed", {
        detail: { user: AUTH.getUser(), usage: AUTH.getUsage() }
      })
    );
    if (resolvePending) {
      resolvePending(true);
      resolvePending = null;
    }
  }

  function resetPanels() {
    if (successPanel) successPanel.hidden = true;
    if (otherInput) otherInput.value = "";
    showStatus("");
  }

  function hideWalletModal() {
    if (!overlay) return;
    stopLoading();
    setBusy(false);
    overlay.hidden = true;
    document.body.classList.remove("premium-modal-open");
  }

  function close(success) {
    hideWalletModal();
    if (resolvePending) {
      resolvePending(Boolean(success));
      resolvePending = null;
    }
  }

  /** Pick the choice for a suggested amount: an exact match, ₹51 for small sums, else Other amount. */
  function choosePlanForAmount(amountInr) {
    const target = Math.ceil(Number(amountInr) || 0);
    const exact = PLANS.find((plan) => Number(plan.amount_inr) === target && !plan.buy_unlimited);
    if (exact) return exact.id;
    const smallest = PLANS[0];
    if (smallest && target <= Number(smallest.amount_inr)) return smallest.id;
    if (otherInput && target >= UPI_MIN && target <= UPI_MAX) otherInput.value = String(target);
    return OTHER_PLAN_ID;
  }

  function openWalletModal(options = {}) {
    // No wallet inside the iPhone app: Apple allows only its own In-App Purchase there.
    if (isIosNativeApp()) return Promise.resolve(false);
    ensureWalletModalMounted();
    resetPanels();

    if (options.selectedPlanId && planById(options.selectedPlanId)) {
      selectedPlanId = options.selectedPlanId;
    } else if (options.suggestedAmountInr != null) {
      selectedPlanId = choosePlanForAmount(options.suggestedAmountInr);
    }
    renderPlanPicker();
    renderWalletSummary();

    overlay.hidden = false;
    document.body.classList.add("premium-modal-open");
    const dialog = overlay.querySelector(".premium-modal");
    if (dialog) dialog.scrollTop = 0;
    loadWalletInfo();

    if (wantsAddMoney(options)) {
      showAddMoneyView({ message: options.message || "" });
    } else {
      showSummaryView();
    }

    return new Promise((resolve) => {
      resolvePending = resolve;
    });
  }

  global.SaptarishiWalletModal = {
    openWalletModal,
    open: openWalletModal,
    close,
    hide: hideWalletModal,
    hideWalletModal,
    isOpen: () => Boolean(overlay && !overlay.hidden)
  };
})(window);
