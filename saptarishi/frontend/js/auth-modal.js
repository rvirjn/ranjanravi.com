// Copyright © 2018-2026 Raviramamangalam Group Pvt Ltd. All rights reserved.
/** Login / register popup modal. */

(function authModalModule(global) {
  const AUTH = global.SaptarishiAuth;
  if (!AUTH) return;

  const LOADING = global.SaptarishiLoading;
  function at(key) {
    const I18N = global.SaptarishiI18n;
    return I18N && I18N.t ? I18N.t(key) : key;
  }

  function tf(key, vars) {
    const I18N = global.SaptarishiI18n;
    return I18N && I18N.tf ? I18N.tf(key, vars) : at(key);
  }

  function formUtils() {
    return global.SaptarishiCommonUtils || {};
  }

  function mobileEntry(input) {
    const utils = formUtils();
    if (input && utils.readPhoneField) return utils.readPhoneField(input);
    const local = String((input && input.value) || "");
    return { dial: "91", local, stored: local };
  }

  let overlay = null;
  let resolvePending = null;
  let statusEl = null;
  let loginForm = null;
  let registerForm = null;
  let forgotForm = null;
  let verifyForm = null;
  let passwordForm = null;
  let leadEl = null;
  let authBusy = false;
  let activePanel = "login";
  let pendingVerify = null;

  function ensureAuthModalMounted() {
    if (overlay) return;

    overlay = document.createElement("div");
    overlay.id = "auth-modal-overlay";
    overlay.className = "auth-modal-overlay";
    overlay.hidden = true;
    overlay.setAttribute("role", "presentation");
    overlay.innerHTML = `
      <div class="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-modal-title">
        <div class="lang-switch lang-switch--compact auth-modal__lang" role="group" aria-label="Language"><button type="button" class="lang-switch__opt" data-lang-set="hi" lang="hi">हिंदी</button><button type="button" class="lang-switch__opt" data-lang-set="en" lang="en">EN</button></div>
        <button type="button" class="auth-modal__close" id="auth-modal-close" data-i18n-aria="auth.close" aria-label="Close">&times;</button>
        <h2 id="auth-modal-title" class="auth-modal__title">Saptarishi</h2>
        <p id="auth-modal-lead" class="auth-modal__lead" hidden></p>
        <div class="auth-tabs" role="tablist">
          <button type="button" class="auth-tabs__btn auth-tabs__btn--active" data-tab="login" role="tab" aria-selected="true" data-i18n="auth.login">Login</button>
          <button type="button" class="auth-tabs__btn" data-tab="register" role="tab" aria-selected="false" data-i18n="auth.register">Register</button>
        </div>
        <div id="auth-modal-panel-login" class="auth-modal__panel">
          <form id="auth-modal-login-form" class="auth-form" autocomplete="on" novalidate>
            <div class="auth-login-mode" role="group">
              <button type="button" class="auth-login-mode__btn is-active" data-login-mode="password" data-i18n="auth.withPassword">Password</button>
              <button type="button" class="auth-login-mode__btn" data-login-mode="otp" data-i18n="auth.withOtp">OTP</button>
            </div>
            <div class="form-field">
              <label for="auth-modal-login-mobile" data-i18n="profile.mobile">Mobile number</label>
              <input type="tel" id="auth-modal-login-mobile" name="mobile" inputmode="numeric" autocomplete="tel" required placeholder="e.g. 9876543210" data-i18n-placeholder="profile.mobilePh" />
              <p class="otp-note" data-otp-note="login" hidden></p>
            </div>
            <div class="form-field otp-code-field" data-otp-row="login" hidden>
              <label for="auth-modal-login-otp" data-i18n="auth.whatsappOtp">WhatsApp OTP</label>
              <div class="inline-action-field">
                <input type="text" id="auth-modal-login-otp" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="Enter 6-digit OTP" data-i18n-placeholder="auth.otpInputPh" />
                <button type="button" class="inline-action" data-otp-verify="login" data-i18n="auth.verify">Verify</button>
              </div>
              <p class="otp-resend-hint"><span data-i18n="auth.otpNoCode">Didn't receive OTP?</span> <button type="button" class="otp-resend-link" data-otp-resend="login" data-i18n="auth.otpResendNow">Resend</button></p>
            </div>
            <div class="form-field" data-login-password>
              <label for="auth-modal-login-password" data-i18n="auth.password">Password</label>
              <input type="password" id="auth-modal-login-password" name="password" autocomplete="current-password" required minlength="4" placeholder="Enter your password" data-i18n-placeholder="auth.passwordPh" />
            </div>
            <p class="auth-modal__forgot-wrap" data-login-password>
              <button type="button" class="auth-modal__forgot-link" id="auth-modal-forgot-link" data-i18n="auth.forgot">Forgot password?</button>
            </p>
            <div class="form-field form-field--submit">
              <button type="submit" data-i18n="auth.signIn">Sign in</button>
            </div>
          </form>
        </div>
        <div id="auth-modal-panel-forgot" class="auth-modal__panel auth-modal__panel--hidden" hidden>
          <form id="auth-modal-forgot-form" class="auth-form" autocomplete="on" novalidate>
            <div class="form-field">
              <label for="auth-modal-forgot-mobile" data-i18n="profile.mobile">Mobile number</label>
              <input type="tel" id="auth-modal-forgot-mobile" name="mobile" inputmode="numeric" autocomplete="tel" required placeholder="e.g. 9876543210" data-i18n-placeholder="profile.mobilePh" />
            </div>
            <div class="form-field">
              <label for="auth-modal-forgot-email" data-i18n="profile.email">Email</label>
              <input type="email" id="auth-modal-forgot-email" name="email" autocomplete="email" required maxlength="240" placeholder="you@example.com" data-i18n-placeholder="profile.emailPh" />
            </div>
            <div class="form-field form-field--submit">
              <button type="submit" data-i18n="auth.sendTemp">Send temporary password</button>
            </div>
            <p class="auth-modal__forgot-wrap">
              <button type="button" class="auth-modal__forgot-link" id="auth-modal-forgot-back" data-i18n="auth.backSignIn">Back to sign in</button>
            </p>
          </form>
        </div>
        <div id="auth-modal-panel-register" class="auth-modal__panel auth-modal__panel--hidden" hidden>
          <form id="auth-modal-register-form" class="auth-form" autocomplete="on" novalidate>
            <div class="form-field">
              <label for="auth-modal-reg-name" data-i18n="profile.fullName">Full name</label>
              <input type="text" id="auth-modal-reg-name" name="name" autocomplete="name" required maxlength="120" placeholder="Your full name" data-i18n-placeholder="auth.namePh" />
            </div>
            <div class="form-field">
              <label for="auth-modal-reg-mobile" data-i18n="profile.mobile">Mobile number</label>
              <input type="tel" id="auth-modal-reg-mobile" name="mobile" inputmode="numeric" autocomplete="tel" required placeholder="e.g. 9876543210" data-i18n-placeholder="profile.mobilePh" />
              <p class="otp-note" data-otp-note="mobile" hidden></p>
            </div>
            <div class="form-field otp-code-field" data-otp-row="mobile" hidden>
              <label for="auth-modal-reg-mobile-otp" data-i18n="auth.mobileOtp">Mobile OTP</label>
              <div class="inline-action-field">
                <input type="text" id="auth-modal-reg-mobile-otp" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="Enter 6-digit OTP" data-i18n-placeholder="auth.otpInputPh" />
                <button type="button" class="inline-action" data-otp-verify="mobile" data-i18n="auth.verify">Verify</button>
              </div>
              <p class="otp-resend-hint"><span data-i18n="auth.otpNoCode">Didn't receive OTP?</span> <button type="button" class="otp-resend-link" data-otp-resend="mobile" data-i18n="auth.otpResendNow">Resend</button></p>
            </div>
            <div class="form-field">
              <label for="auth-modal-reg-email" data-i18n="auth.emailOptional">Email (optional)</label>
              <div class="inline-action-field" data-otp-wrap="email">
                <input type="email" id="auth-modal-reg-email" name="email" autocomplete="email" maxlength="240" placeholder="you@example.com" data-i18n-placeholder="profile.emailPh" />
                <button type="button" class="inline-action" data-otp-send="email"><span class="inline-action__text" data-i18n="auth.sendOtp">Send OTP</span></button>
              </div>
              <p class="otp-note" data-otp-note="email" hidden></p>
            </div>
            <div class="form-field otp-code-field" data-otp-row="email" hidden>
              <label for="auth-modal-reg-email-otp" data-i18n="auth.emailOtp">Email OTP</label>
              <div class="inline-action-field">
                <input type="text" id="auth-modal-reg-email-otp" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="Enter 6-digit OTP" data-i18n-placeholder="auth.otpInputPh" />
                <button type="button" class="inline-action" data-otp-verify="email" data-i18n="auth.verify">Verify</button>
              </div>
              <p class="otp-resend-hint"><span data-i18n="auth.otpNoCode">Didn't receive OTP?</span> <button type="button" class="otp-resend-link" data-otp-resend="email" data-i18n="auth.otpResendNow">Resend</button></p>
            </div>
            <label class="auth-terms">
              <input type="checkbox" id="auth-modal-reg-terms" />
              <span><span data-i18n="auth.termsBefore">I agree to the </span><a class="auth-terms__link" target="_blank" rel="noopener" data-i18n="auth.privacy">Privacy Policy</a><span data-i18n="auth.termsAfter">.</span></span>
            </label>
            <div class="form-field form-field--submit">
              <button type="submit" id="auth-modal-reg-create" data-i18n="auth.create">Create account</button>
            </div>
          </form>
        </div>
        <div id="auth-modal-panel-password" class="auth-modal__panel auth-modal__panel--hidden" hidden>
          <form id="auth-modal-password-form" class="auth-form" autocomplete="on" novalidate>
            <h3 class="auth-modal__step-title" data-i18n="auth.setPasswordTitle">Set Password</h3>
            <div class="form-field">
              <label for="auth-modal-reg-password" data-i18n="auth.newPassword">New password</label>
              <input type="password" id="auth-modal-reg-password" name="new-password" autocomplete="new-password" required minlength="4" placeholder="At least 4 characters" data-i18n-placeholder="profile.newPasswordPh" />
            </div>
            <div class="form-field">
              <label for="auth-modal-reg-password-confirm" data-i18n="auth.confirmPassword">Confirm password</label>
              <input type="password" id="auth-modal-reg-password-confirm" name="confirm-password" autocomplete="new-password" required minlength="4" placeholder="Re-enter password" data-i18n-placeholder="auth.confirmPh" />
            </div>
            <div class="form-field form-field--submit">
              <button type="submit" data-i18n="auth.create">Create account</button>
            </div>
            <p class="auth-modal__forgot-wrap">
              <button type="button" class="auth-modal__forgot-link" id="auth-modal-password-back" data-i18n="auth.back">Back</button>
            </p>
          </form>
        </div>
        <div id="auth-modal-panel-verify" class="auth-modal__panel auth-modal__panel--hidden" hidden>
          <form id="auth-modal-verify-form" class="auth-form" autocomplete="off" novalidate>
            <div class="form-field">
              <label for="auth-modal-otp" data-i18n="auth.otpLabel">Code from email or WhatsApp</label>
              <input type="text" id="auth-modal-otp" name="one-time-code" inputmode="numeric" autocomplete="one-time-code" required maxlength="6" pattern="[0-9]{6}" placeholder="6-digit code" data-i18n-placeholder="auth.otpPh" />
            </div>
            <div class="form-field form-field--submit">
              <button type="submit" data-i18n="auth.otpConfirm">Confirm code</button>
            </div>
            <p class="auth-modal__forgot-wrap">
              <button type="button" class="auth-modal__forgot-link" id="auth-modal-otp-resend" data-i18n="auth.otpResend">Send a new code</button>
            </p>
            <p class="auth-modal__forgot-wrap">
              <button type="button" class="auth-modal__forgot-link" id="auth-modal-otp-edit" data-i18n="auth.otpEdit">Wrong email or mobile? Edit details</button>
            </p>
            <p class="auth-modal__forgot-wrap">
              <button type="button" class="auth-modal__forgot-link" id="auth-modal-otp-back" data-i18n="auth.backSignIn">Back to sign in</button>
            </p>
          </form>
        </div>
        <p id="auth-modal-status" class="status auth-modal__status" role="status" aria-live="polite" hidden></p>
      </div>
    `;
    document.body.appendChild(overlay);
    if (global.SaptarishiI18n && global.SaptarishiI18n.apply) global.SaptarishiI18n.apply(overlay);
    if (global.SaptarishiI18n && global.SaptarishiI18n.syncLangButtons) global.SaptarishiI18n.syncLangButtons(overlay);
    const utils = global.SaptarishiCommonUtils;
    if (utils && utils.applyFormFieldLimits) utils.applyFormFieldLimits(overlay);

    statusEl = overlay.querySelector("#auth-modal-status");
    leadEl = overlay.querySelector("#auth-modal-lead");
    loginForm = overlay.querySelector("#auth-modal-login-form");
    registerForm = overlay.querySelector("#auth-modal-register-form");
    forgotForm = overlay.querySelector("#auth-modal-forgot-form");
    verifyForm = overlay.querySelector("#auth-modal-verify-form");
    passwordForm = overlay.querySelector("#auth-modal-password-form");
    setupSignupCodes();

    overlay.querySelector("#auth-modal-close").addEventListener("click", () => close(false));
    overlay.addEventListener("click", (event) => {
      if (event.target === overlay && !authBusy) {
        close(false);
      }
    });

    overlay.querySelectorAll(".auth-tabs__btn").forEach((btn) => {
      btn.addEventListener("click", () => setActiveTab(btn.dataset.tab));
    });

    overlay.querySelector("#auth-modal-forgot-link").addEventListener("click", () => {
      if (authBusy) return;
      setActiveTab("forgot");
    });
    overlay.querySelector("#auth-modal-forgot-back").addEventListener("click", () => {
      if (authBusy) return;
      setActiveTab("login");
    });
    overlay.querySelector("#auth-modal-otp-back").addEventListener("click", () => {
      if (authBusy) return;
      setActiveTab("login");
    });
    overlay.querySelector("#auth-modal-otp-edit").addEventListener("click", () => {
      if (authBusy) return;
      // Register form keeps what the user typed; resubmitting replaces the pending sign-up.
      setActiveTab("register");
    });
    overlay.querySelector("#auth-modal-otp-resend").addEventListener("click", async () => {
      if (authBusy || !pendingVerify) return;
      startAuthLoading();
      try {
        const payload = await AUTH.resendEmailVerification(pendingVerify.mobile, pendingVerify.password);
        stopAuthLoading();
        if (payload.already_verified) {
          setActiveTab("login");
          showStatus(tf("auth.alreadyVerified"), false);
          return;
        }
        showOtpNotice(payload);
      } catch (err) {
        stopAuthLoading();
        showStatus(otpLimitMessage(err, "Could not send a new code"), true);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !overlay || overlay.hidden || authBusy) return;
      if (overlay.querySelector(".phone-field.is-open")) return;
      close(false);
    });

    overlay.querySelectorAll("[data-login-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (authBusy) return;
        setLoginMode(btn.getAttribute("data-login-mode"));
      });
    });

    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (loginMode === "otp") {
        // Sign in: send the code first, then check it.
        if (signupCodes.login.sent) verifySignupCode("login");
        else sendSignupCode("login");
        return;
      }
      const mobile = mobileEntry(overlay.querySelector("#auth-modal-login-mobile"));
      const password = overlay.querySelector("#auth-modal-login-password").value;
      const loginError = formUtils().validateLoginInput
        ? formUtils().validateLoginInput(mobile.local, password, mobile.dial)
        : null;
      if (loginError) {
        showStatus(loginError, true);
        return;
      }
      startAuthLoading();
      try {
        await AUTH.login(mobile.stored, password);
        stopAuthLoading();
        completeAuthSuccessFlow();
      } catch (err) {
        stopAuthLoading();
        if (err.payload && err.payload.email_verification_required) {
          pendingVerify = { mobile: mobile.stored, password, email: "" };
          showOtpPanel(err.payload);
          return;
        }
        showStatus(err.message || "Login failed", true);
      }
    });

    registerForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const details = signupDetails();
      if (details.error) {
        showStatus(details.error, true);
        return;
      }
      setActiveTab("password");
      const first = overlay.querySelector("#auth-modal-reg-password");
      if (first) window.requestAnimationFrame(() => first.focus());
    });

    overlay.querySelector("#auth-modal-password-back").addEventListener("click", () => {
      if (authBusy) return;
      setActiveTab("register");
    });

    passwordForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const details = signupDetails();
      if (details.error) {
        setActiveTab("register");
        showStatus(details.error, true);
        return;
      }
      const password = overlay.querySelector("#auth-modal-reg-password").value;
      const confirmPassword = overlay.querySelector("#auth-modal-reg-password-confirm").value;
      const passwordError = formUtils().validatePasswordValue
        ? formUtils().validatePasswordValue(password)
        : null;
      if (passwordError || password !== confirmPassword) {
        showStatus(passwordError || at("auth.passwordsDiffer"), true);
        return;
      }
      startAuthLoading();
      try {
        await AUTH.registerVerified({ ...details, password, confirmPassword });
        await AUTH.login(details.mobile, password);
        stopAuthLoading();
        resetSignupCodes();
        completeAuthSuccessFlow();
      } catch (err) {
        stopAuthLoading();
        showStatus((err && err.message) || "Registration failed", true);
      }
    });

    verifyForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!pendingVerify) {
        showStatus(tf("auth.otpEnter"), true);
        return;
      }
      const otp = overlay.querySelector("#auth-modal-otp").value;
      startAuthLoading();
      try {
        await AUTH.verifyEmail(pendingVerify.mobile, otp);
        await AUTH.login(pendingVerify.mobile, pendingVerify.password);
        stopAuthLoading();
        completeAuthSuccessFlow();
      } catch (err) {
        stopAuthLoading();
        showStatus(otpLimitMessage(err, "Could not confirm the code"), true);
      }
    });

    forgotForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const mobile = mobileEntry(overlay.querySelector("#auth-modal-forgot-mobile"));
      const email = overlay.querySelector("#auth-modal-forgot-email").value;
      const forgotError = formUtils().validateForgotPasswordInput
        ? formUtils().validateForgotPasswordInput(mobile.local, email, mobile.dial)
        : null;
      if (forgotError) {
        showStatus(forgotError, true);
        return;
      }
      startAuthLoading();
      try {
        const payload = await AUTH.forgotPassword(mobile.stored, email);
        stopAuthLoading();
        showStatus(
          payload.message ||
            "Email and mobile number matched. A temporary password has been sent to your email.",
          payload.email_sent === false
        );
      } catch (err) {
        stopAuthLoading();
        showStatus(err.message || "Could not reset password", true);
      }
    });
  }

  function setAuthBusy(busy) {
    authBusy = busy;
    if (!overlay) return;
    [loginForm, registerForm, forgotForm, verifyForm, passwordForm].forEach((form) => {
      if (!form) return;
      form.querySelectorAll("input, textarea, button[type='submit'], .password-field__toggle, .phone-field__code").forEach((el) => {
        el.disabled = busy;
      });
    });
    overlay.querySelectorAll(".auth-tabs__btn").forEach((btn) => {
      btn.disabled = busy;
    });
    const forgotLink = overlay.querySelector("#auth-modal-forgot-link");
    const forgotBack = overlay.querySelector("#auth-modal-forgot-back");
    const otpResend = overlay.querySelector("#auth-modal-otp-resend");
    const otpBack = overlay.querySelector("#auth-modal-otp-back");
    const otpEdit = overlay.querySelector("#auth-modal-otp-edit");
    if (forgotLink) forgotLink.disabled = busy;
    if (forgotBack) forgotBack.disabled = busy;
    if (otpResend) otpResend.disabled = busy;
    if (otpBack) otpBack.disabled = busy;
    if (otpEdit) otpEdit.disabled = busy;
    const passwordBack = overlay.querySelector("#auth-modal-password-back");
    if (passwordBack) passwordBack.disabled = busy;
    const closeBtn = overlay.querySelector("#auth-modal-close");
    if (closeBtn) closeBtn.disabled = busy;
    syncSignupControls();
  }

  // --- Register form: Send OTP / Verify inside the Mobile and Email fields ---

  // Register: "mobile" and "email". Login tab with OTP: "login" (a code to the account's mobile).
  const SIGNUP_CHANNELS = ["mobile", "email", "login"];
  const MOBILE_KEYS = ["mobile", "login"];
  const signupCodes = { mobile: newCodeState(), email: newCodeState(), login: newCodeState() };
  let loginMode = "password";

  function setLoginMode(mode) {
    loginMode = mode === "otp" ? "otp" : "password";
    if (!overlay) return;
    overlay.querySelectorAll("[data-login-mode]").forEach((btn) => {
      const on = btn.getAttribute("data-login-mode") === loginMode;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
    overlay.querySelectorAll("[data-login-password]").forEach((el) => {
      el.classList.toggle("is-hidden", loginMode === "otp");
    });
    const send = overlay.querySelector('[data-otp-send="login"]');
    if (send) send.hidden = loginMode !== "otp";
    const row = overlay.querySelector('[data-otp-row="login"]');
    if (row && loginMode !== "otp") row.hidden = true;
    if (loginMode !== "otp") showCodeNote("login", "");
    syncCodeChannel("login");
    showStatus("");
  }

  function newCodeState() {
    return { target: "", sent: false, verified: false, proof: "", busy: false, waitUntil: 0, timer: null };
  }

  function codeEls(channel) {
    const q = (sel) => overlay.querySelector(sel);
    const inputs = { mobile: "#auth-modal-reg-mobile", email: "#auth-modal-reg-email", login: "#auth-modal-login-mobile" };
    return {
      input: q(inputs[channel]),
      wrap: q(`[data-otp-wrap="${channel}"]`),
      send: q(`[data-otp-send="${channel}"]`),
      note: q(`[data-otp-note="${channel}"]`),
      row: q(`[data-otp-row="${channel}"]`),
      code: q(channel === "login" ? "#auth-modal-login-otp" : `#auth-modal-reg-${channel}-otp`),
      verify: q(`[data-otp-verify="${channel}"]`),
      resend: q(`[data-otp-resend="${channel}"]`)
    };
  }

  function setI18nText(el, key, vars) {
    if (!el) return;
    el.setAttribute("data-i18n", key);
    if (vars) el.setAttribute("data-i18n-vars", JSON.stringify(vars));
    else el.removeAttribute("data-i18n-vars");
    el.textContent = vars ? tf(key, vars) : at(key);
  }

  /** The mobile or email as typed, with a format error when it is not usable. */
  function readCodeTarget(channel) {
    const utils = formUtils();
    const els = codeEls(channel);
    if (MOBILE_KEYS.includes(channel)) {
      const entry = mobileEntry(els.input);
      const error = utils.validateMobileNumber ? utils.validateMobileNumber(entry.local, entry.dial) : null;
      return { target: entry.stored, error };
    }
    const value = String((els.input && els.input.value) || "").trim();
    const error = utils.validateEmailAddress ? utils.validateEmailAddress(value) : null;
    return { target: value, error };
  }

  function showCodeNote(channel, message, isError) {
    const note = codeEls(channel).note;
    if (!note) return;
    note.textContent = message || "";
    note.hidden = !message;
    note.classList.toggle("otp-note--error", Boolean(isError));
  }

  function waitSeconds(state) {
    return Math.max(0, Math.ceil((state.waitUntil - Date.now()) / 1000));
  }

  function syncCodeChannel(channel) {
    const state = signupCodes[channel];
    const els = codeEls(channel);
    if (!els.input) return;
    const field = MOBILE_KEYS.includes(channel) ? els.input.closest(".phone-field") : els.wrap;
    if (field) field.classList.toggle("is-verified", state.verified);
    els.input.readOnly = state.verified;
    if (MOBILE_KEYS.includes(channel) && field) {
      const codeBtn = field.querySelector(".phone-field__code");
      if (codeBtn) codeBtn.disabled = authBusy || state.verified;
    }
    if (els.row) els.row.hidden = !state.sent || state.verified || (channel === "login" && loginMode !== "otp");
    const wait = waitSeconds(state);
    if (els.send) {
      els.send.classList.toggle("inline-action--verified", state.verified);
      const label = els.send.querySelector(".inline-action__text") || els.send;
      const via = els.send.querySelector(".inline-action__via");
      if (via) via.hidden = state.verified;
      if (state.verified) setI18nText(label, "auth.verified");
      else if (state.busy && !state.sent) setI18nText(label, "auth.sending");
      else setI18nText(label, state.sent ? "auth.resendOtp" : "auth.sendOtp");
      els.send.disabled = authBusy || state.verified || state.busy || wait > 0;
    }
    if (els.verify) els.verify.disabled = authBusy || state.busy;
    if (els.code) els.code.disabled = authBusy;
    if (els.resend) {
      if (wait > 0) setI18nText(els.resend, "auth.otpResendIn", { s: wait });
      else setI18nText(els.resend, "auth.otpResendNow");
      els.resend.disabled = authBusy || state.busy || wait > 0;
    }
  }

  function syncSignupControls() {
    if (!overlay) return;
    SIGNUP_CHANNELS.forEach(syncCodeChannel);
    const create = overlay.querySelector("#auth-modal-reg-create");
    if (create) create.disabled = authBusy || !(signupCodes.mobile.verified || signupCodes.email.verified);
  }

  function startResendWait(channel, seconds) {
    const state = signupCodes[channel];
    state.waitUntil = Date.now() + Math.max(0, Number(seconds) || 0) * 1000;
    if (state.timer) clearInterval(state.timer);
    state.timer = setInterval(() => {
      if (waitSeconds(state) <= 0) {
        clearInterval(state.timer);
        state.timer = null;
      }
      syncCodeChannel(channel);
    }, 1000);
    syncCodeChannel(channel);
  }

  function resetCodeChannel(channel) {
    const state = signupCodes[channel];
    if (state.timer) clearInterval(state.timer);
    signupCodes[channel] = newCodeState();
    const els = codeEls(channel);
    if (els.code) els.code.value = "";
    showCodeNote(channel, "");
  }

  function resetSignupCodes() {
    if (!overlay) return;
    SIGNUP_CHANNELS.forEach(resetCodeChannel);
    const terms = overlay.querySelector("#auth-modal-reg-terms");
    if (terms) terms.checked = false;
    syncSignupControls();
  }

  async function sendSignupCode(channel) {
    const state = signupCodes[channel];
    if (authBusy || state.busy || state.verified || waitSeconds(state) > 0) return;
    const { target, error } = readCodeTarget(channel);
    if (error) {
      showCodeNote(channel, error, true);
      return;
    }
    const name = String(overlay.querySelector("#auth-modal-reg-name").value || "").trim();
    state.busy = true;
    syncCodeChannel(channel);
    try {
      const payload =
        channel === "login" ? await AUTH.sendLoginCode(target) : await AUTH.sendSignupCode(channel, target, name);
      state.target = target;
      state.sent = true;
      let message = payload.message || at("auth.otpSentShort");
      if (payload.dev_otp) message = `${message} ${payload.dev_otp}`;
      showCodeNote(channel, message, false);
      startResendWait(channel, payload.resend_after);
      const code = codeEls(channel).code;
      if (code) {
        code.value = "";
        window.requestAnimationFrame(() => code.focus());
      }
    } catch (err) {
      const retry = err && err.payload && err.payload.retry_after;
      if (retry) startResendWait(channel, retry);
      showCodeNote(channel, (err && err.message) || "Could not send the code", true);
    } finally {
      state.busy = false;
      syncCodeChannel(channel);
    }
  }

  async function verifySignupCode(channel) {
    const state = signupCodes[channel];
    if (authBusy || state.busy || state.verified || !state.sent) return;
    const codeInput = codeEls(channel).code;
    const otp = String((codeInput && codeInput.value) || "").replace(/\D/g, "");
    if (otp.length !== 6) {
      showCodeNote(channel, at("auth.otpEnterSix"), true);
      return;
    }
    state.busy = true;
    syncCodeChannel(channel);
    if (channel === "login") {
      try {
        await AUTH.loginWithCode(state.target, otp);
        resetCodeChannel("login");
        completeAuthSuccessFlow();
      } catch (err) {
        showCodeNote("login", (err && err.message) || "Could not sign in", true);
      } finally {
        state.busy = false;
        syncCodeChannel("login");
      }
      return;
    }
    try {
      const payload = await AUTH.verifySignupCode(channel, state.target, otp);
      state.verified = true;
      state.proof = payload.proof || "";
      if (state.timer) clearInterval(state.timer);
      state.timer = null;
      state.waitUntil = 0;
      showCodeNote(channel, "");
      showStatus("");
    } catch (err) {
      showCodeNote(channel, (err && err.message) || "Could not verify the code", true);
    } finally {
      state.busy = false;
      syncSignupControls();
    }
  }

  /** First screen of Register: name, mobile, email, one of them verified. The policy tick is optional. */
  function signupDetails() {
    const utils = formUtils();
    const name = String(overlay.querySelector("#auth-modal-reg-name").value || "").trim();
    const nameError = utils.validatePersonName ? utils.validatePersonName(name) : null;
    if (nameError) return { error: nameError };
    const mobileState = signupCodes.mobile;
    const emailState = signupCodes.email;
    const mobile = mobileState.verified ? { target: mobileState.target } : readCodeTarget("mobile");
    if (mobile.error) return { error: mobile.error };
    // Email is optional; when typed it must be a real address.
    const emailTyped = String(codeEls("email").input.value || "").trim();
    const email = emailState.verified
      ? { target: emailState.target }
      : emailTyped
        ? readCodeTarget("email")
        : { target: "" };
    if (email.error) return { error: email.error };
    if (!mobileState.verified && !emailState.verified) return { error: at("auth.verifyOne") };
    return {
      name,
      mobile: mobile.target,
      email: email.target,
      mobileProof: mobileState.verified ? mobileState.proof : "",
      emailProof: emailState.verified ? emailState.proof : ""
    };
  }

  function setupSignupCodes() {
    MOBILE_KEYS.forEach((key) => {
      const input = codeEls(key).input;
      const phoneField = input && input.closest(".phone-field");
      if (!phoneField || phoneField.querySelector(`[data-otp-send="${key}"]`)) return;
      const send = document.createElement("button");
      send.type = "button";
      send.className = "inline-action inline-action--whatsapp";
      send.setAttribute("data-otp-send", key);
      send.innerHTML = '<span class="inline-action__text"></span><small class="inline-action__via">WhatsApp</small>';
      if (key === "login") send.hidden = loginMode !== "otp";
      phoneField.insertBefore(send, phoneField.querySelector(".phone-field__menu"));
    });
    const privacy = formUtils().privacyPolicyHref ? formUtils().privacyPolicyHref() : "privacy.html";
    overlay.querySelectorAll(".auth-terms__link").forEach((link) => {
      link.href = privacy;
    });
    SIGNUP_CHANNELS.forEach((channel) => {
      const els = codeEls(channel);
      if (els.send) els.send.addEventListener("click", () => sendSignupCode(channel));
      if (els.resend) els.resend.addEventListener("click", () => sendSignupCode(channel));
      if (els.verify) els.verify.addEventListener("click", () => verifySignupCode(channel));
      if (els.code) {
        els.code.addEventListener("input", () => {
          const digits = els.code.value.replace(/\D/g, "").slice(0, 6);
          if (els.code.value !== digits) els.code.value = digits;
          if (digits.length === 6) verifySignupCode(channel);
        });
        els.code.addEventListener("keydown", (event) => {
          if (event.key !== "Enter") return;
          event.preventDefault();
          verifySignupCode(channel);
        });
      }
      if (els.input) {
        // A changed number or email needs a new code (verified fields are read-only).
        els.input.addEventListener("input", () => {
          const state = signupCodes[channel];
          if (!state.sent || state.verified) return;
          if (readCodeTarget(channel).target === state.target) return;
          resetCodeChannel(channel);
          syncCodeChannel(channel);
        });
      }
    });
    syncSignupControls();
  }

  function startAuthLoading() {
    setAuthBusy(true);
    if (LOADING && statusEl) {
      LOADING.startStatusLoadingIndicator(statusEl);
      return;
    }
    if (statusEl) {
      statusEl.hidden = false;
      statusEl.classList.remove("error");
      statusEl.textContent = "Please wait…";
    }
  }

  function stopAuthLoading() {
    setAuthBusy(false);
    if (LOADING && statusEl) {
      LOADING.stopStatusLoadingIndicator(statusEl);
    }
  }

  function showStatus(message, isError) {
    const utils = formUtils();
    if (utils.setStatusMessage) {
      utils.setStatusMessage(statusEl, message, isError, false);
      return;
    }
    if (!statusEl) return;
    if (LOADING) LOADING.stopStatusLoadingIndicator(statusEl);
    statusEl.textContent = message || "";
    statusEl.hidden = !message;
    statusEl.classList.remove("status--loading");
    statusEl.classList.toggle("error", Boolean(isError));
  }

  function otpLimitMessage(err, fallback) {
    if (err && err.payload && err.payload.otp_daily) return tf("auth.otpDaily");
    if (err && err.payload && err.payload.otp_locked) return tf("auth.otpLocked");
    return (err && err.message) || fallback;
  }

  function otpNotice(payload) {
    const email = (pendingVerify && pendingVerify.email) || "";
    const sent = !payload || payload.email_sent !== false;
    const onWhatsApp = Boolean(payload && payload.whatsapp_queued);
    const key = sent
      ? onWhatsApp ? "auth.otpSentBoth" : "auth.otpSent"
      : onWhatsApp ? "auth.otpWaOnly" : "auth.otpNoMail";
    let message = email
      ? tf(key, { email })
      : payload && payload.message
        ? payload.message
        : tf("auth.otpEnter");
    if (payload && payload.dev_otp) message = `${message} ${payload.dev_otp}`;
    return { message, isError: Boolean(payload) && !sent && !onWhatsApp };
  }

  function showOtpNotice(payload) {
    const notice = otpNotice(payload);
    showStatus(notice.message, notice.isError);
  }

  function showOtpPanel(payload) {
    setActiveTab("verify");
    const email = (pendingVerify && pendingVerify.email) || "";
    setLeadText(email ? tf("auth.otpLead", { email }) : tf("auth.otpEnter"));
    showOtpNotice(payload);
    const input = overlay.querySelector("#auth-modal-otp");
    if (input) {
      input.value = "";
      window.requestAnimationFrame(() => input.focus());
    }
  }

  function setActiveTab(tab) {
    if (authBusy) return;
    activePanel = ["register", "forgot", "verify", "password"].includes(tab) ? tab : "login";
    const isForgot = activePanel === "forgot";
    const isVerify = activePanel === "verify";
    const isLogin = activePanel === "login";
    const isRegister = activePanel === "register";
    const isPassword = activePanel === "password";

    overlay.classList.toggle("auth-modal-overlay--tall", isRegister);

    const tabsEl = overlay.querySelector(".auth-tabs");
    if (tabsEl) tabsEl.hidden = isForgot || isVerify || isPassword;

    overlay.querySelectorAll(".auth-tabs__btn").forEach((btn) => {
      const active =
        (btn.dataset.tab === "login" && isLogin) || (btn.dataset.tab === "register" && isRegister);
      btn.classList.toggle("auth-tabs__btn--active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
      btn.hidden = false;
    });

    const loginPanel = overlay.querySelector("#auth-modal-panel-login");
    const registerPanel = overlay.querySelector("#auth-modal-panel-register");
    const forgotPanel = overlay.querySelector("#auth-modal-panel-forgot");
    const verifyPanel = overlay.querySelector("#auth-modal-panel-verify");
    if (loginPanel) {
      loginPanel.hidden = !isLogin;
      loginPanel.classList.toggle("auth-modal__panel--hidden", !isLogin);
    }
    if (registerPanel) {
      registerPanel.hidden = !isRegister;
      registerPanel.classList.toggle("auth-modal__panel--hidden", !isRegister);
    }
    if (forgotPanel) {
      forgotPanel.hidden = !isForgot;
      forgotPanel.classList.toggle("auth-modal__panel--hidden", !isForgot);
    }
    if (verifyPanel) {
      verifyPanel.hidden = !isVerify;
      verifyPanel.classList.toggle("auth-modal__panel--hidden", !isVerify);
    }
    const passwordPanel = overlay.querySelector("#auth-modal-panel-password");
    if (passwordPanel) {
      passwordPanel.hidden = !isPassword;
      passwordPanel.classList.toggle("auth-modal__panel--hidden", !isPassword);
    }

    if (isForgot) overlay.dataset.leadKey = "auth.forgotLead";
    if (isPassword) {
      setLeadText(at("auth.setPasswordLead"));
    } else if (!isVerify) {
      setLeadText(isForgot ? at("auth.forgotLead") : overlay.dataset.lead || "");
    }
    showStatus("");
    if (formUtils().closePhoneMenus) formUtils().closePhoneMenus(overlay);
  }

  function setLeadText(text) {
    if (!leadEl) return;
    const value = text || "";
    leadEl.textContent = value;
    leadEl.hidden = !value;
  }

  function completeAuthSuccessFlow() {
    hideAuthModal();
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

  function hideAuthModal() {
    if (!overlay) return;
    stopAuthLoading();
    overlay.hidden = true;
    document.body.classList.remove("auth-modal-open");
    overlay.classList.remove("auth-modal-overlay--tall");
    pendingVerify = null;
    resetSignupCodes();
    setLoginMode("password");
    ["#auth-modal-reg-password", "#auth-modal-reg-password-confirm"].forEach((sel) => {
      const input = overlay.querySelector(sel);
      if (input) input.value = "";
    });
    showStatus("");
  }

  function close(success) {
    hideAuthModal();
    if (resolvePending) {
      resolvePending(Boolean(success));
      resolvePending = null;
    }
  }

  function isOpen() {
    return Boolean(overlay && !overlay.hidden);
  }

  /** Always hide (hardware back). Required sign-in can be skipped. */
  function dismiss() {
    if (!isOpen()) return false;
    hideAuthModal();
    if (resolvePending) {
      resolvePending(false);
      resolvePending = null;
    }
    return true;
  }

  function openAuthModal(options = {}) {
    ensureAuthModalMounted();
    const tab =
      options.tab === "register" ? "register" : options.tab === "forgot" ? "forgot" : "login";

    const leadKey = options.message ? "" : tab === "forgot" ? "auth.forgotLead" : "auth.signInContinue";
    const lead = options.message || at(leadKey);
    overlay.dataset.leadKey = leadKey;
    overlay.dataset.lead = lead;
    setLeadText(lead);

    setActiveTab(tab);
    overlay.dataset.required = options.required ? "true" : "false";
    overlay.querySelector("#auth-modal-close").hidden = false;
    overlay.hidden = false;
    document.body.classList.add("auth-modal-open");

    const firstInput = overlay.querySelector(
      tab === "register"
        ? "#auth-modal-reg-name"
        : tab === "forgot"
          ? "#auth-modal-forgot-mobile"
          : "#auth-modal-login-mobile"
    );
    if (firstInput) {
      window.requestAnimationFrame(() => firstInput.focus());
    }

    return new Promise((resolve) => {
      resolvePending = resolve;
    });
  }

  // Backward-compatible aliases for existing callers.
  const open = openAuthModal;
  const hide = hideAuthModal;
  document.addEventListener("saptarishi-lang-change", () => {
    if (overlay && activePanel === "password") {
      setLeadText(at("auth.setPasswordLead"));
      return;
    }
    if (!overlay || !overlay.dataset.leadKey) return;
    const text = at(overlay.dataset.leadKey);
    overlay.dataset.lead = text;
    setLeadText(text);
  });

  global.SaptarishiAuthModal = {
    openAuthModal,
    close,
    hideAuthModal,
    setActiveTab,
    open,
    hide,
    isOpen,
    dismiss
  };
})(window);
