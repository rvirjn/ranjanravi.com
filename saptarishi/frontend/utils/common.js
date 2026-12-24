// Copyright © 2018-2026 Raviramamangalam Group Pvt Ltd. All rights reserved.
/**
 * Common UI for all pages: header, footer, view counter, and optional login popup.
 */

(function common(global) {
  if (/SaptarishiNativeApp/i.test(navigator.userAgent || "")) {
    document.documentElement.classList.add("saptarishi-native-app");
  }

  const AC = typeof SAPTARISHI_CONSTANTS !== "undefined" ? SAPTARISHI_CONSTANTS : null;
  if (!AC) return;
  const AUTH = global.SaptarishiAuth;
  const MODAL = global.SaptarishiAuthModal;

  function t(key) {
    const I18N = global.SaptarishiI18n;
    return I18N && I18N.t ? I18N.t(key) : key;
  }

  function tf(key, vars) {
    const I18N = global.SaptarishiI18n;
    return I18N && I18N.tf ? I18N.tf(key, vars) : key;
  }

  const isLoginPage =
    /^\/login\/?$/i.test(window.location.pathname) ||
    /login\.html$/i.test(window.location.pathname);
  const logoutTimers = new WeakMap();

  function isNativeAppShell() {
    return (
      document.documentElement.classList.contains("saptarishi-native-app") ||
      /SaptarishiNativeApp/i.test(navigator.userAgent || "")
    );
  }

  function isLocalDevUiHost() {
    if (isNativeAppShell()) return false;
    const host = window.location.hostname;
    return (
      window.location.protocol === "file:" ||
      host === "localhost" ||
      host === "127.0.0.1"
    );
  }

  function getApiOrigin(constants) {
    const cfg = constants || AC;
    if (isLocalDevUiHost()) {
      return `http://localhost:${cfg.FLASK_PORT}`;
    }
    return String(cfg.PRODUCTION_API_ORIGIN).replace(/\/$/, "");
  }

  /**
   * Local India mobile digits.
   * Strip a leading 91 only when it is a country code in front of a full number
   * (919110200214 → 9110200214). A 10-digit number that itself starts with 91
   * (9110200214) is already local and must be kept.
   */
  function indiaMobileLocalDigits(raw) {
    let digits = String(raw || "").replace(/\D/g, "");
    if (digits.length === 11 && digits.startsWith("0")) {
      digits = digits.slice(1);
    }
    if (digits.length > 10 && digits.startsWith("91")) {
      digits = digits.slice(2);
    }
    return digits;
  }

  /** Display India mobile as ``+91-XXXXXXXXXX`` (tel/wa links still use digits only). */
  function formatIndiaPhoneDisplay(raw) {
    const digits = indiaMobileLocalDigits(raw);
    return digits ? `+91-${digits}` : "";
  }

  function indiaPhoneDigits(raw) {
    const digits = indiaMobileLocalDigits(raw);
    return digits.length === 10 ? `91${digits}` : digits;
  }

  function isValidIndiaMobile(raw) {
    return /^[6-9]\d{9}$/.test(indiaMobileLocalDigits(raw));
  }

  function isValidEmailAddress(raw) {
    const email = String(raw || "").trim();
    const max = Number(AC.MAX_EMAIL_LENGTH) || 240;
    if (!email || email.length > max) return false;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function validatePersonName(raw) {
    const name = String(raw || "").trim();
    const max = Number(AC.MAX_NAME_LENGTH) || 120;
    if (!name) return "Enter Name.";
    if (name.length < 2) return "Name must be at least 2 characters.";
    if (name.length > max) return "Name is too long.";
    return null;
  }

  function validateMobileNumber(raw, dialCode) {
    const dial = String(dialCode || "").replace(/\D/g, "");
    if (dial && dial !== "91") {
      const local = String(raw || "").replace(/\D/g, "");
      const max = Math.min(14, 15 - dial.length);
      if (local.length < 6 || local.length > max) return "Enter a valid mobile number.";
      return null;
    }
    if (!isValidIndiaMobile(raw)) return "Enter a valid 10-digit mobile number.";
    return null;
  }

  function validateEmailAddress(raw) {
    if (!isValidEmailAddress(raw)) return "Enter a valid email address.";
    return null;
  }

  function validatePasswordValue(raw) {
    const min = Number(AC.MIN_PASSWORD_LENGTH) || 4;
    const value = String(raw || "");
    if (!value) return "Enter Password.";
    if (value.length < min) return `Password must be at least ${min} characters.`;
    return null;
  }

  function validateLifeEvents(raw) {
    const value = String(raw || "").trim();
    const max = Number(AC.MAX_LIFE_EVENTS_LENGTH) || 2000;
    if (value.length > max) return `Life events must be at most ${max} characters.`;
    return null;
  }

  function validateLoginInput(mobile, password, dialCode) {
    return validateMobileNumber(mobile, dialCode) || validatePasswordValue(password);
  }

  function validateRegisterInput(name, mobile, email, password, confirmPassword, dialCode) {
    return (
      validatePersonName(name) ||
      validateMobileNumber(mobile, dialCode) ||
      validateEmailAddress(email) ||
      validatePasswordValue(password) ||
      (String(password) !== String(confirmPassword) ? "Passwords do not match." : null)
    );
  }

  function validateForgotPasswordInput(mobile, email, dialCode) {
    return validateMobileNumber(mobile, dialCode) || validateEmailAddress(email);
  }

  function validateProfileInput(name, mobile, email, lifeEvents, dialCode) {
    return (
      validatePersonName(name) ||
      validateMobileNumber(mobile, dialCode) ||
      (String(email || "").trim() ? validateEmailAddress(email) : null) ||
      validateLifeEvents(lifeEvents)
    );
  }

  function withValidationPrefix(prefix, message) {
    if (!message) return null;
    return prefix ? `${prefix}${message}` : message;
  }

  function validatePasswordChangeInput(currentPassword, newPassword, confirmPassword) {
    if (!String(currentPassword || "")) return "Enter your current password.";
    return (
      validatePasswordValue(newPassword) ||
      (String(newPassword) !== String(confirmPassword) ? "Passwords do not match." : null)
    );
  }

  function validateBirthDetailsInput(options) {
    const opts = options || {};
    const prefix = String(opts.messagePrefix || "");
    if (opts.requireName) {
      const rawName = String(opts.name || "").trim();
      if (!rawName && opts.emptyNameMessage) {
        return withValidationPrefix(prefix, opts.emptyNameMessage);
      }
      const nameErr = validatePersonName(opts.name);
      if (nameErr) return withValidationPrefix(prefix, nameErr);
    }
    const placeErr = validateBirthPlaceValue(opts.place, { allowCustom: opts.allowCustom });
    if (placeErr) return withValidationPrefix(prefix, placeErr);
    if (!String(opts.date || "").trim()) {
      return withValidationPrefix(prefix, "Select Day, Month, and Year.");
    }
    if (!String(opts.time || "").trim()) {
      return withValidationPrefix(prefix, "Select Hour, Min, and Sec.");
    }
    return null;
  }

  function originHref(raw) {
    const trimmed = String(raw || "").trim().replace(/\/+$/, "");
    return trimmed ? `${trimmed}/` : "";
  }

  function hostFromOrigin(raw) {
    try {
      return new URL(originHref(raw) || String(raw || "")).hostname;
    } catch {
      return "";
    }
  }

  function unlimitedAccessDurationLabel(months) {
    const value = Number(months);
    const count = Number.isFinite(value) && value > 0 ? value : 12;
    if (count % 12 === 0) {
      const years = count / 12;
      return years === 1 ? t("profile.oneYear") : tf("profile.years", { count: years });
    }
    return count === 1 ? t("profile.oneMonth") : tf("profile.months", { count });
  }

  function paidPlanNote() {
    return tf("profile.plans", {
      free: AC.FREE_BIRTHS_PER_USER ?? 1,
      basic: AC.BIRTH_CHARGE_INR ?? AC.QUERY_CHARGE_INR ?? 51,
      advance: AC.PREMIUM_UNLIMITED_AMOUNT_INR ?? 599,
      duration: unlimitedAccessDurationLabel(AC.PREMIUM_UNLIMITED_MONTHS),
      askCharge: AC.ASK_GRANTH_ANSWER_CHARGE_INR ?? 51,
      askAnswers: AC.ASK_GRANTH_ANSWERS_PER_CHARGE ?? 3,
      askGeneral: AC.ASK_GRANTH_GENERAL_FREE ?? 5
    });
  }

  function contactPhone() {
    return String(AC.CONTACT_PHONE || AC.PREMIUM_CONTACT_PHONE || "").trim();
  }

  function contactEmail() {
    return String(AC.CONTACT_EMAIL || AC.SUPPORT_EMAIL || "").trim();
  }

  function placePresetOptions() {
    const places = Array.isArray(AC.BIRTH_PLACE_PRESETS) ? AC.BIRTH_PLACE_PRESETS : [];
    const custom = AC.PLACE_CUSTOM_VALUE || "__custom__";
    return [
      { value: "", label: t("form.selectPlace") },
      ...places.map((place) => ({ value: place, label: place })),
      { value: custom, label: t("form.otherEllipsis") }
    ];
  }

  function fillPlacePresetSelects(root) {
    const scope = root && root.querySelectorAll ? root : document;
    const options = placePresetOptions();
    scope.querySelectorAll("#place-preset, .compare-place-preset").forEach((select) => {
      const current = select.value;
      select.innerHTML = "";
      for (const item of options) {
        const opt = document.createElement("option");
        opt.value = item.value;
        opt.textContent = item.label;
        select.appendChild(opt);
      }
      if (current) select.value = current;
    });
  }

  function applyFormFieldLimits(root) {
    const scope = root && root.querySelectorAll ? root : document;
    const nameMax = Number(AC.MAX_NAME_LENGTH) || 120;
    const emailMax = Number(AC.MAX_EMAIL_LENGTH) || 240;
    const placeMax = Number(AC.MAX_PLACE_QUERY_LENGTH) || 240;
    const pwMin = Number(AC.MIN_PASSWORD_LENGTH) || 4;
    const pwPlaceholder = `At least ${pwMin} characters`;
    scope.querySelectorAll("#birth-name, .compare-birth-name").forEach((el) => {
      el.maxLength = nameMax;
      el.setAttribute("data-i18n-placeholder", "form.enterName");
      el.placeholder = t("form.enterName");
    });
    scope.querySelectorAll("#profile-name, #auth-modal-reg-name").forEach((el) => {
      el.maxLength = nameMax;
    });
    const nameFull = scope.querySelector("#auth-modal-reg-name");
    if (nameFull) nameFull.placeholder = AC.FULL_NAME_PLACEHOLDER || nameFull.placeholder;
    scope.querySelectorAll(
      "#profile-email, #auth-modal-reg-email, #auth-modal-forgot-email"
    ).forEach((el) => {
      el.maxLength = emailMax;
      el.placeholder = AC.EMAIL_PLACEHOLDER || el.placeholder;
    });
    scope.querySelectorAll("#place-custom, .compare-place-custom").forEach((el) => {
      el.maxLength = placeMax;
      el.setAttribute("data-i18n-placeholder", "form.customPlaceholder");
      el.placeholder = t("form.customPlaceholder");
    });
    const lifeMax = Number(AC.MAX_LIFE_EVENTS_LENGTH) || 2000;
    scope.querySelectorAll("#profile-life-events").forEach((el) => {
      el.maxLength = lifeMax;
      el.placeholder = AC.LIFE_EVENTS_PLACEHOLDER || el.placeholder;
    });
    const lifeLabel = AC.LIFE_EVENTS_LABEL || "Give 3 major life events with dates";
    scope.querySelectorAll("label[for='profile-life-events']").forEach((el) => {
      el.textContent = lifeLabel;
    });
    scope.querySelectorAll(
      'input[type="password"][minlength], #profile-current-password, #profile-new-password, #profile-confirm-password, #profile-delete-password, #auth-modal-login-password, #auth-modal-reg-password, #auth-modal-reg-password-confirm'
    ).forEach((el) => {
      el.minLength = pwMin;
    });
    scope.querySelectorAll("#profile-new-password, #auth-modal-reg-password").forEach((el) => {
      el.placeholder = pwPlaceholder;
    });
    scope.querySelectorAll(
      "#profile-mobile, #auth-modal-login-mobile, #auth-modal-reg-mobile, #auth-modal-forgot-mobile"
    ).forEach((el) => {
      el.placeholder = AC.MOBILE_PLACEHOLDER || el.placeholder;
    });
    enhancePasswordVisibility(scope);
    enhancePhoneFields(scope);
  }

  const PASSWORD_EYE_SHOW =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const PASSWORD_EYE_HIDE =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 10.6a3 3 0 0 0 4.2 4.2"/><path d="M9.9 5.1A11 11 0 0 1 12 5c6.4 0 10 7 10 7a18 18 0 0 1-3.2 3.8"/><path d="M6.1 6.1C3.8 7.8 2 12 2 12s3.6 7 10 7a10 10 0 0 0 4.4-.9"/></svg>';

  function androidPasswordUsesTextMask() {
    if (!/Android/i.test(navigator.userAgent || "")) return false;
    return (
      typeof CSS !== "undefined" &&
      CSS.supports &&
      (CSS.supports("-webkit-text-security", "disc") || CSS.supports("text-security", "disc"))
    );
  }

  function passwordFieldIsVisible(input) {
    if (input.dataset.passwordAsText === "1") {
      return !input.classList.contains("password-field__input--masked");
    }
    return input.type !== "password";
  }

  function syncPasswordToggle(input, toggle, visible) {
    if (input.dataset.passwordAsText === "1") {
      input.type = "text";
      input.classList.toggle("password-field__input--masked", !visible);
    } else {
      input.type = visible ? "text" : "password";
    }
    toggle.setAttribute("aria-pressed", visible ? "true" : "false");
    toggle.setAttribute("aria-label", visible ? "Hide password" : "Show password");
    toggle.innerHTML = visible ? PASSWORD_EYE_HIDE : PASSWORD_EYE_SHOW;
  }

  function useAndroidPasswordTextMask(input) {
    if (!androidPasswordUsesTextMask()) return;
    // Android WebView restarts the secure password keyboard after every
    // character. A text field with disc masking keeps the same keyboard
    // behavior as the mobile and email fields.
    input.dataset.passwordAsText = "1";
    input.type = "text";
    input.classList.add("password-field__input--masked");
    input.setAttribute("autocomplete", "off");
    input.setAttribute("autocapitalize", "none");
    input.setAttribute("autocorrect", "off");
    input.spellcheck = false;
  }

  function enhancePasswordVisibility(root) {
    const scope = root && root.querySelectorAll ? root : document;
    scope.querySelectorAll('input[type="password"], input[data-password-as-text="1"]').forEach((input) => {
      if (input.closest(".password-field")) return;
      const wrap = document.createElement("div");
      wrap.className = "password-field";
      input.parentNode.insertBefore(wrap, input);
      wrap.appendChild(input);
      useAndroidPasswordTextMask(input);
      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "password-field__toggle";
      toggle.tabIndex = -1;
      toggle.setAttribute("aria-label", "Show password");
      toggle.setAttribute("aria-pressed", "false");
      if (input.id) toggle.setAttribute("aria-controls", input.id);
      toggle.innerHTML = PASSWORD_EYE_SHOW;
      wrap.appendChild(toggle);
      toggle.addEventListener("mousedown", (event) => {
        event.preventDefault();
      });
      toggle.addEventListener("click", () => {
        syncPasswordToggle(input, toggle, !passwordFieldIsVisible(input));
        try {
          input.focus({ preventScroll: true });
        } catch (err) {
          input.focus();
        }
      });
      if (input.form && !input.form.dataset.passwordToggleReset) {
        input.form.dataset.passwordToggleReset = "1";
        input.form.addEventListener("reset", () => {
          window.setTimeout(() => {
            input.form.querySelectorAll(".password-field input").forEach((field) => {
              const btn = field.parentElement && field.parentElement.querySelector(".password-field__toggle");
              if (btn) syncPasswordToggle(field, btn, false);
            });
          }, 0);
        });
      }
    });
  }

  const PHONE_COUNTRY_ROWS = [
    ["Afghanistan", "93"],
    ["Albania", "355"],
    ["Algeria", "213"],
    ["American Samoa", "1"],
    ["Andorra", "376"],
    ["Angola", "244"],
    ["Anguilla", "1"],
    ["Argentina", "54"],
    ["Australia", "61"],
    ["Austria", "43"],
    ["Bahrain", "973"],
    ["Bangladesh", "880"],
    ["Belgium", "32"],
    ["Bhutan", "975"],
    ["Brazil", "55"],
    ["Canada", "1"],
    ["China", "86"],
    ["Colombia", "57"],
    ["Denmark", "45"],
    ["Egypt", "20"],
    ["Finland", "358"],
    ["France", "33"],
    ["Germany", "49"],
    ["Ghana", "233"],
    ["Greece", "30"],
    ["Hong Kong", "852"],
    ["Hungary", "36"],
    ["India", "91"],
    ["Indonesia", "62"],
    ["Iran", "98"],
    ["Iraq", "964"],
    ["Ireland", "353"],
    ["Israel", "972"],
    ["Italy", "39"],
    ["Japan", "81"],
    ["Jordan", "962"],
    ["Kenya", "254"],
    ["Kuwait", "965"],
    ["Malaysia", "60"],
    ["Maldives", "960"],
    ["Mexico", "52"],
    ["Morocco", "212"],
    ["Myanmar", "95"],
    ["Nepal", "977"],
    ["Netherlands", "31"],
    ["New Zealand", "64"],
    ["Nigeria", "234"],
    ["Norway", "47"],
    ["Oman", "968"],
    ["Pakistan", "92"],
    ["Philippines", "63"],
    ["Poland", "48"],
    ["Portugal", "351"],
    ["Qatar", "974"],
    ["Romania", "40"],
    ["Russia", "7"],
    ["Saudi Arabia", "966"],
    ["Singapore", "65"],
    ["South Africa", "27"],
    ["South Korea", "82"],
    ["Spain", "34"],
    ["Sri Lanka", "94"],
    ["Sweden", "46"],
    ["Switzerland", "41"],
    ["Thailand", "66"],
    ["Turkey", "90"],
    ["Uganda", "256"],
    ["Ukraine", "380"],
    ["United Arab Emirates", "971"],
    ["United Kingdom", "44"],
    ["United States", "1"],
    ["Vietnam", "84"],
    ["Yemen", "967"]
  ];

  function phoneCountries() {
    return PHONE_COUNTRY_ROWS.map(([name, dial]) => ({ name, dial }));
  }

  function phoneCountryMax(dial) {
    const code = String(dial || "91");
    if (code === "91") return 10;
    return Math.min(14, Math.max(6, 15 - code.length));
  }

  const PHONE_DIAL_PREFERRED = { 1: "United States", 91: "India" };

  function findPhoneCountry(dial, name) {
    const countries = phoneCountries();
    const code = String(dial || "");
    const wantedName = String(name || "");
    if (wantedName) {
      const named = countries.find((country) => country.name === wantedName && country.dial === code);
      if (named) return named;
    }
    const preferred = PHONE_DIAL_PREFERRED[code];
    if (preferred) {
      const hit = countries.find((country) => country.name === preferred && country.dial === code);
      if (hit) return hit;
    }
    return countries.find((country) => country.dial === code) || { name: "India", dial: "91" };
  }

  function splitStoredMobile(raw) {
    const digits = String(raw || "").replace(/\D/g, "");
    if (!digits) return { dial: "91", local: "", name: "India" };
    if (digits.length === 10) return { dial: "91", local: digits, name: "India" };
    if (
      digits.length === 12 &&
      digits.startsWith("91") &&
      /^[6-9]\d{9}$/.test(digits.slice(2))
    ) {
      return { dial: "91", local: digits.slice(2), name: "India" };
    }
    const codes = phoneCountries()
      .map((country) => country.dial)
      .filter((code, index, all) => all.indexOf(code) === index)
      .sort((a, b) => b.length - a.length);
    for (const code of codes) {
      if (!digits.startsWith(code) || digits.length <= code.length) continue;
      const local = digits.slice(code.length);
      if (local.length < 6 || local.length > phoneCountryMax(code)) continue;
      const country = findPhoneCountry(code);
      return { dial: code, local, name: country.name };
    }
    return { dial: "91", local: digits, name: "India" };
  }

  function readPhoneField(input) {
    const dial = String((input && input.dataset.dialCode) || "91").replace(/\D/g, "") || "91";
    const local = String((input && input.value) || "").replace(/\D/g, "");
    return {
      dial,
      local,
      stored: dial === "91" ? local : `${dial}${local}`
    };
  }

  function syncPhoneDial(input, dial, name) {
    const country = findPhoneCountry(dial, name);
    const field = input.closest(".phone-field");
    input.dataset.dialCode = country.dial;
    input.dataset.countryName = country.name;
    input.maxLength = phoneCountryMax(country.dial);
    const dialEl = field && field.querySelector(".phone-field__dial");
    if (dialEl) dialEl.textContent = `+${country.dial}`;
    const codeBtn = field && field.querySelector(".phone-field__code");
    if (codeBtn) codeBtn.setAttribute("aria-label", `Country code +${country.dial}`);
    let digits = String(input.value || "").replace(/\D/g, "");
    if (country.dial === "91" && digits.length > 10 && digits.startsWith("91")) digits = digits.slice(2);
    if (digits.length > input.maxLength) digits = digits.slice(0, input.maxLength);
    if (input.value !== digits) input.value = digits;
  }

  function writePhoneField(input, stored) {
    if (!input) return;
    const parts = splitStoredMobile(stored);
    input.value = parts.local;
    syncPhoneDial(input, parts.dial, parts.name);
  }

  function closePhoneField(field) {
    if (!field) return;
    field.classList.remove("is-open");
    const menu = field.querySelector(".phone-field__menu");
    const codeBtn = field.querySelector(".phone-field__code");
    if (menu) menu.hidden = true;
    if (codeBtn) codeBtn.setAttribute("aria-expanded", "false");
  }

  function closePhoneMenus(root) {
    const scope = root && root.querySelectorAll ? root : document;
    scope.querySelectorAll(".phone-field.is-open").forEach(closePhoneField);
  }

  let phoneFieldDocBound = false;

  function bindPhoneFieldDocument() {
    if (phoneFieldDocBound) return;
    phoneFieldDocBound = true;
    document.addEventListener("pointerdown", (event) => {
      document.querySelectorAll(".phone-field.is-open").forEach((field) => {
        if (!field.contains(event.target)) closePhoneField(field);
      });
    });
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      const open = document.querySelector(".phone-field.is-open");
      if (!open) return;
      closePhoneField(open);
      event.preventDefault();
      event.stopImmediatePropagation();
    });
  }

  function renderPhoneOptions(list, input, query) {
    const q = String(query || "").trim().toLowerCase();
    const selectedName = input.dataset.countryName || "India";
    const selectedDial = input.dataset.dialCode || "91";
    const matches = phoneCountries().filter((country) => {
      if (!q) return true;
      return (
        country.name.toLowerCase().includes(q) ||
        country.dial.startsWith(q.replace(/^\+/, "")) ||
        `+${country.dial}`.startsWith(q)
      );
    });
    matches.sort((a, b) => a.name.localeCompare(b.name));
    const selectedIndex = matches.findIndex(
      (country) => country.name === selectedName && country.dial === selectedDial
    );
    if (selectedIndex > 0) {
      const [selected] = matches.splice(selectedIndex, 1);
      matches.unshift(selected);
    }
    list.innerHTML = "";
    if (!matches.length) {
      const empty = document.createElement("li");
      empty.className = "phone-field__empty";
      empty.textContent = "No matches";
      list.appendChild(empty);
      return;
    }
    for (const country of matches) {
      const item = document.createElement("li");
      const option = document.createElement("button");
      option.type = "button";
      option.className = "phone-field__option";
      option.setAttribute("role", "option");
      const selected = country.name === selectedName && country.dial === selectedDial;
      if (selected) option.classList.add("phone-field__option--selected");
      option.setAttribute("aria-selected", selected ? "true" : "false");
      const name = document.createElement("span");
      name.textContent = country.name;
      const code = document.createElement("span");
      code.className = "phone-field__option-code";
      code.textContent = `+${country.dial}`;
      option.append(name, code);
      option.addEventListener("click", () => {
        syncPhoneDial(input, country.dial, country.name);
        closePhoneField(input.closest(".phone-field"));
        try {
          input.focus({ preventScroll: true });
        } catch (err) {
          input.focus();
        }
      });
      item.appendChild(option);
      list.appendChild(item);
    }
  }

  function enhancePhoneFields(root) {
    const scope = root && root.querySelectorAll ? root : document;
    scope.querySelectorAll(
      "#profile-mobile, #auth-modal-login-mobile, #auth-modal-reg-mobile, #auth-modal-forgot-mobile"
    ).forEach((input) => {
      if (input.closest(".phone-field")) return;
      const stored = input.value;
      const field = document.createElement("div");
      field.className = "phone-field";
      input.parentNode.insertBefore(field, input);
      field.appendChild(input);
      input.classList.add("phone-field__number");
      input.setAttribute("autocomplete", "tel-national");

      const codeBtn = document.createElement("button");
      codeBtn.type = "button";
      codeBtn.className = "phone-field__code";
      codeBtn.setAttribute("aria-haspopup", "listbox");
      codeBtn.setAttribute("aria-expanded", "false");
      codeBtn.innerHTML =
        '<span class="phone-field__dial">+91</span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5.5 7.5 10 12l4.5-4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      field.insertBefore(codeBtn, input);

      const menu = document.createElement("div");
      menu.className = "phone-field__menu";
      menu.hidden = true;
      const searchWrap = document.createElement("div");
      searchWrap.className = "phone-field__search-wrap";
      const search = document.createElement("input");
      search.type = "text";
      search.className = "phone-field__search";
      search.setAttribute("data-i18n-placeholder", "phone.search");
      search.placeholder = t("phone.search") === "phone.search" ? "Search" : t("phone.search");
      search.setAttribute("aria-label", search.placeholder);
      search.autocomplete = "off";
      searchWrap.appendChild(search);
      const list = document.createElement("ul");
      list.className = "phone-field__list";
      list.setAttribute("role", "listbox");
      menu.append(searchWrap, list);
      field.appendChild(menu);

      writePhoneField(input, stored);

      codeBtn.addEventListener("click", () => {
        const willOpen = menu.hidden;
        closePhoneMenus(document);
        if (!willOpen) return;
        search.value = "";
        renderPhoneOptions(list, input, "");
        menu.hidden = false;
        field.classList.add("is-open");
        codeBtn.setAttribute("aria-expanded", "true");
        if (!window.matchMedia("(pointer: coarse)").matches) {
          window.requestAnimationFrame(() => search.focus());
        }
      });
      search.addEventListener("input", () => renderPhoneOptions(list, input, search.value));
      search.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          return;
        }
        if (event.key === "Escape") return;
        event.stopPropagation();
      });
      input.addEventListener("input", () => {
        const dial = input.dataset.dialCode || "91";
        let digits = input.value.replace(/\D/g, "");
        if (dial === "91" && digits.length > 10 && digits.startsWith("91")) digits = digits.slice(2);
        const max = Number(input.maxLength) || phoneCountryMax(dial);
        if (digits.length > max) digits = digits.slice(0, max);
        if (input.value !== digits) input.value = digits;
      });
    });
    bindPhoneFieldDocument();
  }

  function privacyPolicyHref() {
    return navHref("privacy.html");
  }

  function appendCreditLink(parent, href, text) {
    const a = document.createElement("a");
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = text;
    parent.appendChild(a);
  }

  function appendRequiredDataCredits(container, { leadingSpace = true } = {}) {
    if (!container) return;
    if (leadingSpace) container.append(document.createTextNode(" "));
    appendCreditLink(container, "https://www.geoapify.com/", "Powered by Geoapify");
    container.append(document.createTextNode(" · "));
    appendCreditLink(
      container,
      "https://www.openstreetmap.org/copyright",
      "© OpenStreetMap"
    );
    container.append(document.createTextNode(" · "));
    appendCreditLink(container, "https://ssd.jpl.nasa.gov/", "NASA JPL");
    container.append(document.createTextNode(" · "));
    appendCreditLink(container, "https://rhodesmill.org/skyfield/", "Skyfield");
  }

  function fillPrivacyPageFromConstants() {
    if (!document.getElementById("privacy-email") && !document.getElementById("privacy-updated")) {
      return;
    }
    const siteName = String(AC.SITE_NAME || "Saptarishi");
    const operator = String(AC.OPERATOR_NAME || "");
    const siteHref = originHref(AC.SITE_ORIGIN);
    const siteText = siteHref || String(AC.SITE_ORIGIN || "");
    const email = contactEmail();
    const phone = contactPhone();
    const phoneDisplay = formatIndiaPhoneDisplay(phone);
    const phoneIntl = indiaPhoneDigits(phone);

    const setText = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text || "";
    };
    const setLink = (id, href, text) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (href) el.setAttribute("href", href);
      el.textContent = text || href || "";
    };

    setText("privacy-updated", AC.PRIVACY_LAST_UPDATED || "");
    setText("privacy-site-name", siteName);
    setLink("privacy-site-url", siteHref, siteText);
    setText("privacy-operator", operator);
    setText("privacy-api-host", hostFromOrigin(AC.PRODUCTION_API_ORIGIN));
    setLink("privacy-email", email ? `mailto:${email}` : "", email);
    setLink("privacy-phone", phoneIntl ? `tel:+${phoneIntl}` : "", phoneDisplay);
    setLink("privacy-site-contact", siteHref, siteText);
    setText("privacy-min-age", String(AC.CHILDREN_PRIVACY_MIN_AGE || 13));

    const desc = document.querySelector('meta[name="description"]');
    if (desc) {
      desc.setAttribute("content", `Privacy Policy and Copyright for ${siteName} by ${operator}`);
    }
  }

  function setStatusMessage(statusEl, message, isError, isLimitError) {
    if (!statusEl) return;
    if (globalThis.SaptarishiLoading) {
      globalThis.SaptarishiLoading.stopStatusLoadingIndicator(statusEl);
    }
    const text = message || "";
    statusEl.textContent = text;
    statusEl.hidden = !text;
    statusEl.classList.toggle("error", Boolean(isError));
    statusEl.classList.toggle("status--limit", Boolean(isLimitError));
  }

  function startStatusLoading(statusEl, fallbackSetter) {
    if (!statusEl) return;
    if (globalThis.SaptarishiLoading) {
      globalThis.SaptarishiLoading.startStatusLoadingIndicator(statusEl);
      return;
    }
    if (typeof fallbackSetter === "function") {
      fallbackSetter("Loading…");
    }
  }

  function removePerIpText(message) {
    return String(message || "").replace(/\s*\(\d+\s+per\s+IP\s+address\)/gi, "");
  }

  function formatApiLoadError(err, options = {}) {
    const msg = removePerIpText(err?.message || "Request failed");
    const limitReached =
      Boolean(err?.premiumRequired) || /limit reached/i.test(msg);
    return {
      text: limitReached
        ? msg || options.limitReachedFallback || "Free limit reached."
        : `${options.failurePrefix || "Request failed"}: ${msg}`,
      limitReached
    };
  }

  async function parseApiJsonResponse(response, options = {}) {
    const text = await response.text();
    try {
      return JSON.parse(text);
    } catch {
      const restartHint = options.restartHint || "Restart Flask after code updates.";
      throw new Error(
        `API returned HTML (HTTP ${response.status}). ${restartHint}`
      );
    }
  }

  function getPlaceFromPresetOrCustom(placePresetEl, placeCustomEl, customValue) {
    if (!placePresetEl) return "";
    if (placePresetEl.value === customValue) {
      return (placeCustomEl && placeCustomEl.value.trim()) || "";
    }
    return placePresetEl.value.trim();
  }

  function syncCustomPlaceVisibility(placePresetEl, customWrapEl, placeCustomEl, customValue) {
    const isCustom = placePresetEl && placePresetEl.value === customValue;
    if (customWrapEl) customWrapEl.hidden = !isCustom;
    if (!isCustom && placeCustomEl) placeCustomEl.value = "";
  }

  function pageHref(file) {
    const prefix = AC.DEPLOY_PREFIX;
    if (/\/frontend\/html\//i.test(window.location.pathname)) {
      return `${prefix}/frontend/html/${file}`;
    }
    const map = AC.PAGE_FILE_TO_PATH;
    if (map && map[file]) return map[file];
    return `${prefix}/frontend/html/${file}`;
  }

  function navHref(file) {
    return pageHref(file);
  }

  function normalizePath(path) {
    const value = String(path || "").split("?")[0].replace(/\/+$/, "");
    return value || "/";
  }

  function formatPremiumExpiry(isoValue) {
    if (!isoValue) return "";
    const date = new Date(isoValue);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  }

  function formatUsageBadgeText(usage) {
    // Plan / wallet details live on Profile; keep the header clean.
    void usage;
    return "";
  }

  function drawerIcon(paths) {
    return `<svg class="site-drawer__icon" viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
  }

  function firstNameWord(name) {
    const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    return parts[0] || "";
  }

  function updateDrawerAuth(user, usage) {
    const drawer = document.getElementById("site-drawer");
    if (!drawer) return;
    const nameEl = drawer.querySelector("#site-drawer-name");
    const metaEl = drawer.querySelector("#site-drawer-meta");
    const loginLink = drawer.querySelector("#site-drawer-login");
    const logoutLink = drawer.querySelector("#site-drawer-logout");
    const walletEl = drawer.querySelector("#site-drawer-wallet");
    const balanceEl = drawer.querySelector("#site-drawer-balance");
    if (nameEl) {
      if (user) {
        nameEl.removeAttribute("data-i18n");
        nameEl.textContent = user.name || user.mobile || t("header.account");
      } else {
        nameEl.setAttribute("data-i18n", "drawer.guest");
        nameEl.textContent = t("drawer.guest");
      }
    }
    if (metaEl) {
      const key = user ? "drawer.viewProfile" : "drawer.signIn";
      metaEl.setAttribute("data-i18n", key);
      metaEl.textContent = t(key);
    }
    if (walletEl) walletEl.hidden = !user;
    if (balanceEl && user) {
      const bal =
        AUTH && AUTH.getWalletBalance
          ? AUTH.getWalletBalance(usage || user)
          : Number(usage?.wallet_balance_inr) || 0;
      balanceEl.textContent = `₹${bal}`;
    }
    if (loginLink) loginLink.hidden = Boolean(user);
    if (logoutLink) logoutLink.hidden = !user;
  }

  // Bump when the drawer markup changes, so an older drawer already in the page is replaced.
  const DRAWER_VERSION = "marigold-1";

  /** ``href`` is for a service that opens part of another page, such as Yoga & Dosha on the kundali. */
  function drawerService(page, iconPaths, titleKey, titleEn, subKey, subEn, href) {
    const file = page === "muhurta" ? "auspicious" : page;
    const [hrefFile, query] = String(href || "").split("?");
    const target = href ? `${navHref(hrefFile)}?${query}` : navHref(`${file}.html`);
    const pageAttr = href ? "" : ` data-page="${file}"`;
    return `
          <a href="${target}" class="site-drawer__link site-drawer__service site-drawer__service--${page}"${pageAttr}>
            <span class="site-drawer__service-icon">${drawerIcon(iconPaths)}</span>
            <span class="site-drawer__service-text">
              <span class="site-drawer__service-title" data-i18n="${titleKey}">${titleEn}</span>
              <span class="site-drawer__service-sub" data-i18n="${subKey}">${subEn}</span>
            </span>
          </a>`;
  }

  function ensureSiteDrawer(header) {
    if (isNativeAppShell() || !header) return null;
    let drawer = document.getElementById("site-drawer");
    // The Android app can inject an older drawer before this script runs. Replace any
    // drawer that is not this version with the current one.
    if (drawer && drawer.getAttribute("data-drawer-version") !== DRAWER_VERSION) {
      drawer.remove();
      drawer = null;
    }
    if (drawer) return drawer;

    drawer = document.createElement("div");
    drawer.id = "site-drawer";
    drawer.className = "site-drawer";
    drawer.setAttribute("data-drawer-version", DRAWER_VERSION);
    drawer.setAttribute("aria-hidden", "true");
    drawer.innerHTML = `
      <button type="button" class="site-drawer__backdrop" id="site-drawer-backdrop" tabindex="-1" data-i18n-aria="menu.close" aria-label="Close menu"></button>
      <div class="site-drawer__panel" role="dialog" aria-modal="true" aria-label="Menu" data-i18n-aria="aria.menu">
        <div class="site-drawer__hero">
          <div class="site-drawer__hero-top">
            <a class="site-drawer__user" id="site-drawer-user" href="${navHref("profile.html")}">
              <span class="site-drawer__avatar" id="site-drawer-avatar" aria-hidden="true"></span>
              <span class="site-drawer__user-text">
                <strong class="site-drawer__user-name" id="site-drawer-name" data-i18n="drawer.guest">Guest</strong>
                <span class="site-drawer__user-meta" id="site-drawer-meta" data-i18n="drawer.signIn">Sign in to save charts</span>
              </span>
            </a>
            <button type="button" class="site-drawer__close" id="site-drawer-close" data-i18n-aria="menu.close" aria-label="Close menu">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg>
            </button>
          </div>
          <div class="site-drawer__wallet" id="site-drawer-wallet" hidden>
            <span class="site-drawer__wallet-text">
              <span class="site-drawer__wallet-label" data-i18n="drawer.walletBalance">Wallet balance</span>
              <strong class="site-drawer__wallet-amount" id="site-drawer-balance">₹0</strong>
            </span>
            <button type="button" class="site-drawer__add" id="site-drawer-add-money">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"></path></svg>
              <span data-i18n="drawer.addMoney">Add money</span>
            </button>
          </div>
        </div>
        <nav class="site-drawer__services" aria-label="Pages" data-i18n-aria="aria.pages">
          ${drawerService("kundali", '<rect x="3.5" y="3.5" width="17" height="17" rx="2"></rect><path d="M3.5 3.5l17 17M20.5 3.5l-17 17M12 3.5L3.5 12 12 20.5 20.5 12z"></path>', "nav.kundali", "Full Kundali", "drawer.kundaliSub", "Birth chart and planets")}
          ${drawerService("remedy", '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"></path><path d="M5 19l7-7"></path>', "nav.remedy", "Dosha & Remedy", "drawer.remedySub", "Doshas and remedies for your planets")}
          ${drawerService("yoga", '<path d="M12 3.5l2.5 5.2 5.7.8-4.1 4 1 5.6L12 16.4l-5.1 2.7 1-5.6-4.1-4 5.7-.8z"></path>', "nav.yoga", "Yoga", "drawer.yogaSub", "Yogas in your chart", "kundali.html?section=yoga")}
          ${drawerService("muhurta", '<rect x="4" y="5" width="16" height="15" rx="3"></rect><path d="M8 3v4M16 3v4M4 10h16"></path>', "nav.muhurta", "Muhurta", "drawer.muhurtaSub", "Find a good time")}
        </nav>
        <nav class="site-drawer__nav" aria-label="Account" data-i18n-aria="aria.account">
          <a href="${navHref("profile.html")}" class="site-drawer__link" data-page="profile">
            ${drawerIcon('<circle cx="12" cy="8" r="4"></circle><path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6"></path>')}
            <span data-i18n="nav.profile">Profile</span>
          </a>
          <a href="${navHref("privacy.html")}" class="site-drawer__link" data-page="privacy">
            ${drawerIcon('<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"></path>')}
            <span data-i18n="nav.privacy">Privacy</span>
          </a>
          <button type="button" class="site-drawer__link" id="site-drawer-login">
            ${drawerIcon('<path d="M10 17l5-5-5-5M15 12H4"></path><path d="M20 4v16"></path>')}
            <span data-i18n="nav.login">Login</span>
          </button>
          <button type="button" class="site-drawer__link site-drawer__link--logout" id="site-drawer-logout" hidden>
            ${drawerIcon('<path d="M15 4h3a2 2 0 012 2v12a2 2 0 01-2 2h-3M10 16l-4-4 4-4M6 12h10"></path>')}
            <span data-i18n="header.logout">Logout</span>
          </button>
        </nav>
        <div class="lang-switch site-drawer__lang" role="group" aria-label="Language"><button type="button" class="lang-switch__opt" data-lang-set="hi" lang="hi">हिंदी</button><button type="button" class="lang-switch__opt" data-lang-set="en" lang="en">English</button></div>
      </div>
    `;
    document.body.appendChild(drawer);

    drawer.querySelector("#site-drawer-backdrop").addEventListener("click", () => {
      setHeaderMenuOpen(header, false);
    });
    drawer.querySelector("#site-drawer-close").addEventListener("click", () => {
      setHeaderMenuOpen(header, false);
    });
    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setHeaderMenuOpen(header, false));
    });
    const drawerUser = drawer.querySelector("#site-drawer-user");
    if (drawerUser) {
      drawerUser.addEventListener("click", (event) => {
        if (AUTH && AUTH.getUser()) return;
        event.preventDefault();
        setHeaderMenuOpen(header, false);
        const loginBtn = header.querySelector("#site-login-btn");
        if (loginBtn) loginBtn.click();
      });
    }
    const addMoney = drawer.querySelector("#site-drawer-add-money");
    if (addMoney) {
      addMoney.addEventListener("click", () => {
        setHeaderMenuOpen(header, false);
        if (AUTH && AUTH.openWalletFlow) AUTH.openWalletFlow({ addMoney: true });
      });
    }
    const logoutLink = drawer.querySelector("#site-drawer-logout");
    if (logoutLink) {
      logoutLink.addEventListener("click", () => {
        setHeaderMenuOpen(header, false);
        const logoutBtn = header.querySelector("#site-logout-btn");
        if (logoutBtn) logoutBtn.click();
      });
    }
    const loginLink = drawer.querySelector("#site-drawer-login");
    if (loginLink) {
      loginLink.addEventListener("click", () => {
        setHeaderMenuOpen(header, false);
        const loginBtn = header.querySelector("#site-login-btn");
        if (loginBtn) loginBtn.click();
      });
    }
    if (global.SaptarishiI18n) global.SaptarishiI18n.apply(drawer);
    return drawer;
  }

  function buildHeader(user, viewCount, usage) {
    const header = document.createElement("header");
    header.className = "site-header";
    header.innerHTML = `
      <button type="button" class="site-header__menu-btn" id="site-menu-btn" data-i18n-aria="menu.open" aria-label="Open menu" aria-expanded="false" aria-controls="site-drawer">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5h20M2 12h20M2 19h20"/></svg>
      </button>
      <div class="site-header__brand">
        <a href="${navHref("kundali.html")}" class="site-header__logo">Saptarishi</a>
        <span class="site-header__subtitle" lang="hi" aria-hidden="true">सप्तर्षि</span>
      </div>
      <nav class="site-header__nav" id="site-header-nav" aria-label="Main" data-i18n-aria="aria.main">
        <a href="${navHref("kundali.html")}" class="site-header__link" data-i18n="nav.kundali">Full Kundali</a>
        <a href="${navHref("remedy.html")}" class="site-header__link" data-i18n="nav.remedy">Dosha &amp; Remedy</a>
        <a href="${navHref("kundali.html")}?section=yoga" class="site-header__link" data-i18n="nav.yoga">Yoga</a>
        <a href="${navHref("auspicious.html")}" class="site-header__link" data-i18n="nav.muhurta">Muhurta</a>
      </nav>
      <div class="site-header__meta">
        <span class="site-header__usage" hidden></span>
        <div class="site-header__account" id="site-account-menu" hidden>
          <a href="${navHref("profile.html")}" id="site-account-btn" class="site-header__account-btn" title="Profile">
            <span class="site-header__account-initial" id="site-account-initial" aria-hidden="true"></span>
            <span id="site-account-name">Account</span>
          </a>
          <button type="button" id="site-logout-btn" class="site-header__account-item" data-i18n="header.logout" hidden>Logout</button>
        </div>
        <button type="button" id="site-register-btn" class="site-header__premium" data-i18n="header.register">Register</button>
        <button type="button" id="site-login-btn" class="site-header__login" data-i18n="header.login">Login</button>
        <div class="lang-switch lang-switch--compact" role="group" aria-label="Language"><button type="button" class="lang-switch__opt" data-lang-set="hi" lang="hi">हिंदी</button><button type="button" class="lang-switch__opt" data-lang-set="en" lang="en">EN</button></div>
      </div>
    `;
    updateHeaderAuth(header, user, usage);
    wireHeaderAuthButtons(header);
    wireHeaderMenu(header);
    return header;
  }

  function resolveHeaderUser(userArg) {
    if (userArg !== undefined) return userArg;
    if (!AUTH || !AUTH.getToken()) return null;
    return AUTH.getUser();
  }

  function updateHeaderAuth(header, user, usage) {
    if (!header) header = document.querySelector(".site-header");
    if (!header) return;

    const resolvedUser = resolveHeaderUser(user);
    const displayUsage = usage || resolvedUser || (AUTH ? AUTH.getUsage() : null);
    const usageEl = header.querySelector(".site-header__usage");
    const accountMenu = header.querySelector("#site-account-menu");
    const accountBtn = header.querySelector("#site-account-btn");
    const accountName = header.querySelector("#site-account-name");
    const registerBtn = header.querySelector("#site-register-btn");
    const loginBtn = header.querySelector("#site-login-btn");

    if (resolvedUser) {
      if (accountMenu) accountMenu.hidden = false;
      const fullName = resolvedUser.name || resolvedUser.mobile || "Account";
      if (accountName) {
        accountName.textContent = resolvedUser.name ? firstNameWord(resolvedUser.name) : fullName;
      }
      if (accountBtn) {
        accountBtn.title = fullName;
        accountBtn.setAttribute("aria-label", fullName);
      }
      const initialEl = header.querySelector("#site-account-initial");
      if (initialEl) initialEl.textContent = (firstNameWord(fullName) || fullName).charAt(0).toUpperCase();
      if (registerBtn) registerBtn.hidden = true;
      if (loginBtn) loginBtn.hidden = true;
    } else {
      if (accountMenu) accountMenu.hidden = true;
      if (registerBtn) registerBtn.hidden = false;
      if (loginBtn) loginBtn.hidden = false;
    }

    if (usageEl) {
      const text = formatUsageBadgeText(displayUsage);
      if (text) {
        usageEl.textContent = text;
        usageEl.hidden = false;
      } else {
        usageEl.hidden = true;
      }
    }
    updateDrawerAuth(resolvedUser, displayUsage);
  }

  function setHeaderMenuOpen(header, open) {
    if (!header) return;
    const menuBtn = header.querySelector("#site-menu-btn");
    const drawer = ensureSiteDrawer(header);
    header.classList.toggle("site-header--menu-open", open);
    document.body.classList.toggle("site-drawer-open", open);
    if (drawer) {
      drawer.classList.toggle("site-drawer--open", open);
      drawer.setAttribute("aria-hidden", open ? "false" : "true");
    }
    if (menuBtn) {
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.setAttribute("aria-label", open ? t("menu.close") : t("menu.open"));
      menuBtn.setAttribute("data-i18n-aria", open ? "menu.close" : "menu.open");
    }
    if (open) {
      setAccountMenuOpen(header, false);
      updateDrawerAuth(resolveHeaderUser(), AUTH ? AUTH.getUsage() : null);
    }
  }

  function wireHeaderMenu(header) {
    const menuBtn = header.querySelector("#site-menu-btn");
    if (!menuBtn || header.dataset.menuWired === "1") return;
    header.dataset.menuWired = "1";
    const drawer = ensureSiteDrawer(header);
    updateDrawerAuth(resolveHeaderUser(), AUTH ? AUTH.getUsage() : null);

    menuBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      setHeaderMenuOpen(header, !header.classList.contains("site-header--menu-open"));
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setHeaderMenuOpen(header, false);
    });
    document.addEventListener("click", (event) => {
      if (header.contains(event.target)) return;
      if (drawer && drawer.contains(event.target)) return;
      setHeaderMenuOpen(header, false);
    });
  }

  function setAccountMenuOpen(header, open) {
    const accountBtn = header.querySelector("#site-account-btn");
    const accountDropdown = header.querySelector("#site-account-dropdown");
    if (!accountBtn || !accountDropdown) return;
    accountDropdown.hidden = !open;
    accountBtn.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function setLogoutLoading(logoutBtn, loading) {
    if (!logoutBtn) return;

    const timerId = logoutTimers.get(logoutBtn);
    if (timerId != null) {
      window.clearInterval(timerId);
      logoutTimers.delete(logoutBtn);
    }

    logoutBtn.disabled = loading;
    logoutBtn.classList.toggle("site-header__logout--loading", loading);
    logoutBtn.setAttribute("aria-busy", loading ? "true" : "false");

    if (loading) {
      const startedAt = Date.now();
      logoutBtn.innerHTML = `
        <span class="status-loader status-loader--inline" aria-label="Logging out">
          <span class="status-loader__ring"></span>
          <span class="status-loader__seconds">0</span>
        </span>
        <span>${t("header.loggingOut")}</span>
      `;
      const secondsEl = logoutBtn.querySelector(".status-loader__seconds");
      const tick = () => {
        if (secondsEl) {
          secondsEl.textContent = String(Math.floor((Date.now() - startedAt) / 1000));
        }
      };
      tick();
      logoutTimers.set(logoutBtn, window.setInterval(tick, 250));
    } else {
      logoutBtn.setAttribute("data-i18n", "header.logout");
      logoutBtn.textContent = t("header.logout");
    }
  }

  function wireConnectAstrologer(root) {
    const connectBtn = root.querySelector("#site-connect-astrologer-btn");
    const connectPanel = root.querySelector("#site-connect-panel");
    const rateLabel = root.querySelector("#site-astrologer-rate-label");
    const callBtn = root.querySelector("#site-call-btn");
    const askBtn = root.querySelector("#site-ask-btn");
    if (!connectBtn || !connectPanel) return;

    let astrologerConfig = {
      name: AC.ASTROLOGER_NAME,
      call_rate_inr_per_min: AC.ASTROLOGER_CALL_RATE_INR_PER_MIN,
      ask_rate_inr_per_min: AC.ASTROLOGER_ASK_RATE_INR_PER_MIN,
      phone: contactPhone(),
      whatsapp: `91${contactPhone()}`,
      min_balance_inr: AC.ASTROLOGER_MIN_BALANCE_INR
    };

    const showConnectStatus = (message, isError) => {
      const statusEl = document.getElementById("status");
      if (statusEl) {
        setStatusMessage(statusEl, message, isError);
        return;
      }
      if (message && isError) {
        window.alert(message);
      }
    };

    const updateRateLabel = () => {
      if (!rateLabel) return;
      const rate =
        astrologerConfig.call_rate_inr_per_min || AC.ASTROLOGER_CALL_RATE_INR_PER_MIN;
      const name = astrologerConfig.name || AC.ASTROLOGER_NAME;
      rateLabel.dataset.rate = String(rate);
      rateLabel.dataset.astroName = name;
      rateLabel.textContent = tf("footer.rateNamed", { name, rate });
    };

    const setOpen = (open) => {
      const isOpen = Boolean(open);
      connectPanel.hidden = !isOpen;
      connectBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    };

    const loadAstrologerConfig = async () => {
      try {
        if (AUTH && AUTH.fetchWalletInfo) {
          const info = await AUTH.fetchWalletInfo();
          if (info && info.astrologer && typeof info.astrologer === "object") {
            astrologerConfig = { ...astrologerConfig, ...info.astrologer };
          }
        }
      } catch {
        /* keep defaults */
      }
      updateRateLabel();
    };

    const ensureLoggedIn = async () => {
      if (!AUTH) return false;
      if (AUTH.getToken()) return true;
      if (AUTH.ensureAuth) {
        return AUTH.ensureAuth({
          tab: "login",
          required: true,
          message: "Sign in to use Call and Ask."
        });
      }
      return false;
    };

    const handleCallOrAsk = async (service) => {
      const ok = await ensureLoggedIn();
      if (!ok) return;

      const rate =
        service === "ask"
          ? Number(astrologerConfig.ask_rate_inr_per_min) || AC.ASTROLOGER_ASK_RATE_INR_PER_MIN
          : Number(astrologerConfig.call_rate_inr_per_min) || AC.ASTROLOGER_CALL_RATE_INR_PER_MIN;
      const balance = AUTH.getWalletBalance ? AUTH.getWalletBalance() : 0;
      const minBalance = Number(astrologerConfig.min_balance_inr) || rate;
      if (balance < Math.max(rate, minBalance)) {
        showConnectStatus(
          `Need at least ₹${Math.max(rate, minBalance)} in wallet (you have ₹${balance}).`,
          true
        );
        if (AUTH.openWalletFlow) {
          await AUTH.openWalletFlow({
            message: `Add money to your wallet. ${service === "ask" ? "Ask" : "Call"} is ₹${rate}/min.`
          });
        }
        return;
      }

      try {
        showConnectStatus(`Starting ${service}…`, false);
        let askWin = null;
        if (service === "ask") {
          askWin = window.open("about:blank", "_blank");
        }
        try {
          const payload = await AUTH.chargeWalletForService(service, 1);
          const astro =
            payload && payload.astrologer && typeof payload.astrologer === "object"
              ? { ...astrologerConfig, ...payload.astrologer }
              : astrologerConfig;
          const phone = String(astro.phone || contactPhone()).replace(/\D/g, "");
          const localPhone = phone.slice(-10);
          const wa = String(astro.whatsapp || `91${localPhone}`).replace(/\D/g, "");
          if (service === "call") {
            window.location.href = `tel:+91${localPhone}`;
          } else {
            const text = encodeURIComponent(
              `Hi ${astro.name || "Astrologer"}, I have a question from Saptarishi.`
            );
            const waUrl = `https://wa.me/${wa}?text=${text}`;
            if (askWin && !askWin.closed) {
              askWin.location.href = waUrl;
            } else {
              window.location.href = waUrl;
            }
          }
          const left = AUTH.getWalletBalance(payload.user || payload.usage);
          showConnectStatus(
            payload.message || `Charged ₹${rate}. Wallet balance: ₹${left}.`,
            false
          );
        } catch (err) {
          if (askWin && !askWin.closed) askWin.close();
          throw err;
        }
      } catch (err) {
        showConnectStatus(err.message || `Could not start ${service}.`, true);
        if (
          String(err.message || "").toLowerCase().includes("insufficient") &&
          AUTH.openWalletFlow
        ) {
          await AUTH.openWalletFlow();
        }
      }
    };

    connectBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      const nextOpen = connectPanel.hidden;
      setOpen(nextOpen);
      if (nextOpen) updateRateLabel();
    });
    if (callBtn) callBtn.addEventListener("click", () => handleCallOrAsk("call"));
    if (askBtn) askBtn.addEventListener("click", () => handleCallOrAsk("ask"));

    document.addEventListener("click", (event) => {
      if (connectPanel.hidden) return;
      const wrap = root.querySelector(".site-footer__connect");
      if (wrap && !wrap.contains(event.target)) setOpen(false);
    });

    global.addEventListener("saptarishi-auth-changed", () => {
      updateRateLabel();
    });

    updateRateLabel();
    loadAstrologerConfig();
  }

  function wireHeaderAuthButtons(header) {
    if (!AUTH) return;
    const loginBtn = header.querySelector("#site-login-btn");
    const logoutBtn = header.querySelector("#site-logout-btn");
    const registerBtn = header.querySelector("#site-register-btn");
    const accountMenu = header.querySelector("#site-account-menu");
    const accountBtn = header.querySelector("#site-account-btn");

    if (registerBtn) {
      registerBtn.addEventListener("click", () => {
        if (MODAL) MODAL.open({ tab: "register", required: false });
      });
    }

    if (loginBtn) {
      loginBtn.addEventListener("click", () => {
        if (MODAL) MODAL.open({ tab: "login", required: false });
      });
    }

    if (logoutBtn) {
      logoutBtn.addEventListener("click", async () => {
        if (logoutBtn.disabled) return;
        setAccountMenuOpen(header, false);
        setLogoutLoading(logoutBtn, true);
        try {
          await AUTH.logout();
        } finally {
          window.location.replace(navHref("kundali.html"));
        }
      });
    }
  }

  function buildFooter() {
    const phoneIntl = indiaPhoneDigits(contactPhone());
    const phoneDisplay = formatIndiaPhoneDisplay(contactPhone());
    const email = contactEmail();
    const waMessage = encodeURIComponent(
      String(AC.SUPPORT_WHATSAPP_MESSAGE)
    );
    const mailSubject = encodeURIComponent(
      String(AC.SUPPORT_EMAIL_SUBJECT)
    );
    const mailBody = encodeURIComponent(
      String(AC.SUPPORT_EMAIL_BODY)
    );
    const mailHref = `mailto:${encodeURIComponent(email)}?subject=${mailSubject}&body=${mailBody}`;
    const waHref = `https://wa.me/${phoneIntl}?text=${waMessage}`;

    const footer = document.createElement("footer");
    footer.className = "site-footer";
    footer.innerHTML = `
      <p class="site-footer__copy">© 2018-${new Date().getFullYear()} ${AC.OPERATOR_NAME} · ${AC.SITE_NAME} · <span data-i18n="footer.rights">${t("footer.rights")}</span></p>
      <div class="site-footer__meta">
        <p class="site-footer__views site-footer__views--pending" data-i18n-title="footer.siteViewsTitle" title="Total site views">${t("footer.siteViewsPending")}</p>
        <span class="site-footer__meta-sep" aria-hidden="true">·</span>
        <button type="button" class="site-footer__contact-toggle" id="site-contact-toggle" data-i18n="footer.contact" aria-expanded="false" aria-controls="site-contact">Contact us</button>
        <span class="site-footer__meta-sep" aria-hidden="true">·</span>
        <span class="site-footer__connect">
          <button
            type="button"
            id="site-connect-astrologer-btn"
            class="site-footer__connect-toggle"
            data-i18n="footer.connect"
            aria-expanded="false"
            aria-controls="site-connect-panel"
          >
            ${t("footer.connect")}
          </button>
          <div id="site-connect-panel" class="site-footer__connect-panel" hidden>
            <p class="site-footer__connect-rate" id="site-astrologer-rate-label" data-rate="${AC.ASTROLOGER_CALL_RATE_INR_PER_MIN}" data-astro-name="${AC.ASTROLOGER_NAME}">${tf("footer.rateNamed", { name: AC.ASTROLOGER_NAME, rate: AC.ASTROLOGER_CALL_RATE_INR_PER_MIN })}</p>
            <div class="site-footer__connect-actions">
              <button type="button" id="site-call-btn" class="site-footer__connect-action site-footer__connect-action--call" data-i18n="footer.call">Call</button>
              <button type="button" id="site-ask-btn" class="site-footer__connect-action site-footer__connect-action--ask" data-i18n="footer.ask">Ask</button>
            </div>
          </div>
        </span>
        <span class="site-footer__meta-sep" aria-hidden="true">·</span>
        <a class="site-footer__privacy-link" href="${navHref("privacy.html")}" data-i18n="footer.privacy">Privacy Policy &amp; Copyright</a>
      </div>
      <p class="site-footer__credits"></p>
      <div id="site-contact" class="site-footer__support" hidden>
        <a class="site-footer__support-link" href="${mailHref}"><span data-i18n="footer.email">${t("footer.email")}</span> ${email}</a>
        <span class="site-footer__support-sep" aria-hidden="true">·</span>
        <a class="site-footer__support-link" href="${waHref}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
        <span class="site-footer__support-sep" aria-hidden="true">·</span>
        <a class="site-footer__support-link" href="tel:+${phoneIntl}"><span data-i18n="footer.call">${t("footer.call")}</span> ${phoneDisplay}</a>
      </div>
    `;
    appendRequiredDataCredits(footer.querySelector(".site-footer__credits"), {
      leadingSpace: false
    });
    wireConnectAstrologer(footer);
    return footer;
  }

  function wireFooterContact(footer) {
    const toggle = footer.querySelector("#site-contact-toggle");
    const panel = footer.querySelector("#site-contact");
    if (!toggle || !panel) return;

    toggle.addEventListener("click", () => {
      const show = panel.hidden;
      panel.hidden = !show;
      toggle.setAttribute("aria-expanded", show ? "true" : "false");
    });
  }

  function removeLegacyConnectBars(root) {
    const scope = root || document;
    scope.querySelectorAll(".site-connect-bar, .kundali-connect-astrologer").forEach((el) => {
      el.remove();
    });
  }

  function mountLayout(user, viewCount, usage) {
    const body = document.body;
    if (!body || body.querySelector(".site-header")) return;

    const shell = document.getElementById("saptarishi");
    removeLegacyConnectBars(body);
    const header = buildHeader(user, viewCount, usage);
    const footer = buildFooter();

    body.insertBefore(header, body.firstChild);
    if (shell) {
      shell.classList.add("main-shell--with-chrome");
      removeLegacyConnectBars(shell);
      shell.after(footer);
    } else {
      body.appendChild(footer);
    }
    wireFooterContact(footer);

    const path = normalizePath(window.location.pathname);
    body.querySelectorAll(".site-header__nav .site-header__link, .site-drawer__link[data-page]").forEach((link) => {
      // A link to part of a page (?section=...) is never the active page link.
      if (String(link.getAttribute("href") || "").includes("?")) return;
      const href = normalizePath(link.getAttribute("href"));
      if (href && path === href) {
        link.classList.add("site-header__link--active");
        link.classList.add("site-drawer__link--active");
      }
    });

    const profileLink = body.querySelector("#site-profile-link");
    if (profileLink && (path === "/profile" || /profile\.html$/i.test(window.location.pathname))) {
      profileLink.classList.add("site-header__link--active");
    }
  }

  function extractAuthTabFromQuery() {
    const params = new URLSearchParams(window.location.search);
    if (!params.has("auth")) return null;
    const tab = params.get("auth") === "register" ? "register" : "login";
    const clean = window.location.pathname + window.location.hash;
    window.history.replaceState({}, "", clean);
    return tab;
  }

  function updateFooterViews(viewCount) {
    const viewsEl = document.querySelector(".site-footer__views");
    if (!viewsEl) return;
    if (viewCount !== undefined) {
      viewsEl.dataset.viewCount = viewCount == null || viewCount === "" ? "" : String(viewCount);
    }
    const stored = viewsEl.dataset.viewCount;
    if (!stored) {
      viewsEl.textContent = t("footer.siteViewsPending");
      viewsEl.classList.add("site-footer__views--pending");
      return;
    }
    viewsEl.textContent = tf("footer.siteViews", { count: stored });
    viewsEl.classList.remove("site-footer__views--pending");
  }

  function recordPageView() {
    if (!AUTH || !AUTH.recordSiteView) return;
    const cached = AUTH.getCachedViewCount ? AUTH.getCachedViewCount() : null;
    if (cached != null) updateFooterViews(cached);

    AUTH.recordSiteView()
      .then((result) => {
        if (result && result.view_count != null) {
          updateFooterViews(result.view_count);
        }
      })
      .catch(() => {
        /* keep cached or … */
      });
  }

  async function refreshAuthState() {
    if (!AUTH) return;
    let user = AUTH.getUser();
    let usage = AUTH.getUsage();

    if (AUTH.getToken()) {
      try {
        const me = await AUTH.refreshMe();
        user = me.user || user;
        usage = me.usage || usage;
      } catch (err) {
        if (err.status === 401) {
          AUTH.clearSession();
          user = null;
          usage = null;
        } else {
          user = AUTH.getUser() || user;
          usage = AUTH.getUsage() || usage;
        }
      }
    } else {
      try {
        const usagePayload = await AUTH.fetchUsage();
        usage = usagePayload.usage || usage;
      } catch {
        /* ignore */
      }
    }

    updateHeaderAuth(document.querySelector(".site-header"), user, usage);
    syncBirthAuthGate();
  }

  function keepAppLinksInWebView() {
    if (document.documentElement.dataset.saptarishiLinkGuard === "1") return;
    document.documentElement.dataset.saptarishiLinkGuard = "1";

    document.addEventListener(
      "click",
      (event) => {
        const anchor = event.target && event.target.closest ? event.target.closest("a[href]") : null;
        if (!anchor || event.defaultPrevented || event.button !== 0) return;
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

        const href = anchor.getAttribute("href") || "";
        if (!href || href.startsWith("#") || href.startsWith("javascript:")) return;

        let url;
        try {
          url = new URL(href, window.location.href);
        } catch {
          return;
        }

        const scheme = (url.protocol || "").replace(":", "").toLowerCase();
        if (scheme === "tel" || scheme === "mailto" || scheme === "sms") return;

        const host = (url.hostname || "").toLowerCase();
        const isWhatsApp =
          host === "wa.me" ||
          host.endsWith(".wa.me") ||
          host === "whatsapp.com" ||
          host.endsWith(".whatsapp.com") ||
          host === "api.whatsapp.com";
        if (isWhatsApp) return;

        const ourRoots = ["raviramamangalam.com", "ranjanravi.com"];
        const siteHost = hostFromOrigin(AC.SITE_ORIGIN).toLowerCase();
        const apiHost = hostFromOrigin(AC.PRODUCTION_API_ORIGIN).toLowerCase();
        const isOurs =
          ourRoots.some((root) => host === root || host.endsWith(`.${root}`)) ||
          (siteHost && host === siteHost) ||
          (apiHost && host === apiHost) ||
          host === window.location.hostname;

        if (isNativeAppShell() && url.origin !== window.location.origin) {
          return;
        }

        if (isOurs && anchor.target === "_blank") {
          event.preventDefault();
          window.location.assign(url.toString());
        }
      },
      true
    );
  }

  const BIRTH_MONTHS_SHORT = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const BIRTH_MONTHS_LONG = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
  ];
  const BIRTH_PLACE_GEO = {
    "New Delhi, India": { lat: 28.6139, lon: 77.209, tz: "+5.5" },
    "Mumbai, India": { lat: 19.076, lon: 72.8777, tz: "+5.5" },
    "Kolkata, India": { lat: 22.5726, lon: 88.3639, tz: "+5.5" },
    "Bengaluru, India": { lat: 12.9716, lon: 77.5946, tz: "+5.5" },
    "Patna, India": { lat: 25.5941, lon: 85.1376, tz: "+5.5" },
    "Motihari, India": { lat: 26.643, lon: 84.904, tz: "+5.5" }
  };
  const PLACE_OTHER_VALUE = AC.PLACE_OTHER_VALUE || "__other__";
  const PLACE_OTHER_LABEL = "Other";
  const DEFAULT_PLACE_COUNTRY = "India";
  const DEFAULT_PLACE_STATE = "Karnataka";
  const DEFAULT_PLACE_DISTRICT = "Bengaluru Urban";
  let indiaPlacesData = null;
  let indiaPlacesPromise = null;

  function padBirthNum(value) {
    return String(value).padStart(2, "0");
  }

  function todayBirthDateValue() {
    const d = new Date();
    return `${d.getFullYear()}-${padBirthNum(d.getMonth() + 1)}-${padBirthNum(d.getDate())}`;
  }

  function nowBirthTimeValue() {
    const d = new Date();
    return `${padBirthNum(d.getHours())}:${padBirthNum(d.getMinutes())}:${padBirthNum(d.getSeconds())}`;
  }

  function monthShort(index) {
    return t(`month.short.${index}`);
  }

  function monthLong(index) {
    return t(`month.long.${index}`);
  }

  function formatBirthDateLabel(iso) {
    const match = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!match) return t("form.dayMonthYear");
    return `${match[3]} - ${monthShort(Number(match[2]) - 1) || match[2]} - ${match[1]}`;
  }

  function formatBirthDateTitle(iso) {
    const match = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!match) return "";
    const month = monthLong(Number(match[2]) - 1) || match[2];
    return `${month} ${Number(match[3])}, ${match[1]}`;
  }

  function parseBirthTimeParts(value) {
    const match = String(value || "").match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?/);
    if (!match) return { hours24: 0, minutes: 0, seconds: 0 };
    return {
      hours24: Math.min(23, Number(match[1]) || 0),
      minutes: Math.min(59, Number(match[2]) || 0),
      seconds: Math.min(59, Number(match[3]) || 0)
    };
  }

  function formatBirthTimeLabel(value, withSeconds) {
    if (!/^\d{1,2}:\d{2}/.test(String(value || "").trim())) return t("form.hourMinSec");
    const parts = parseBirthTimeParts(value);
    const ampm = t(parts.hours24 >= 12 ? "form.pm" : "form.am");
    let hour = parts.hours24 % 12;
    if (hour === 0) hour = 12;
    const core = `${padBirthNum(hour)}:${padBirthNum(parts.minutes)}`;
    if (!withSeconds) return `${core} ${ampm}`;
    return `${core}:${padBirthNum(parts.seconds)} ${ampm}`;
  }

  function toBirthTimeInputValue(hour12, minutes, seconds, ampm) {
    let hour = Number(hour12);
    const isPm = String(ampm).toUpperCase() === "PM";
    if (hour === 12) hour = isPm ? 12 : 0;
    else if (isPm) hour += 12;
    return `${padBirthNum(hour)}:${padBirthNum(minutes)}:${padBirthNum(seconds)}`;
  }

  function formatBirthCoordPart(value, pos, neg) {
    const abs = Math.abs(Number(value) || 0);
    let deg = Math.floor(abs);
    let min = Math.round((abs - deg) * 60);
    if (min === 60) {
      deg += 1;
      min = 0;
    }
    return `${deg}${value >= 0 ? pos : neg}${padBirthNum(min)}`;
  }

  function formatBirthPlaceMeta(place) {
    const geo = getBirthPlaceGeo(place);
    if (!geo) return "";
    return `( ${formatBirthCoordPart(geo.lat, "N", "S")}, ${formatBirthCoordPart(geo.lon, "E", "W")} ${geo.tz} )`;
  }

  function placeDataUrls() {
    const version = encodeURIComponent(AC.PLACES_DATA_VERSION || "1");
    const path = String(location.pathname || "/");
    const prefix = String(AC.DEPLOY_PREFIX || "").replace(/\/$/, "");
    const urls = [];
    const add = (value) => {
      const clean = String(value || "").trim();
      if (!clean) return;
      const url = /\?/.test(clean) ? clean : `${clean}?v=${version}`;
      if (!urls.includes(url)) urls.push(url);
    };
    const front = path.indexOf("/frontend/html/");
    if (front >= 0) add(`${path.slice(0, front)}/frontend/public_data/places.json`);
    const html = path.indexOf("/html/");
    if (html >= 0) add(`${path.slice(0, html)}/public_data/places.json`);
    add(`${prefix}/public_data/places.json`);
    add(`${prefix}/frontend/public_data/places.json`);
    add(AC.PLACES_DATA_PATH);
    return urls;
  }

  function loadIndiaPlaces() {
    if (indiaPlacesData) return Promise.resolve(indiaPlacesData);
    if (!indiaPlacesPromise) {
      const urls = placeDataUrls();
      const readList = (index) => {
        if (index >= urls.length) return Promise.reject(new Error("Place list could not be loaded."));
        return fetch(urls[index])
          .then((response) => {
            if (!response.ok) throw new Error("Place list could not be loaded.");
            return response.json();
          })
          .then((data) => {
            if (!data || !Array.isArray(data.countries) || !data.countries.length) {
              throw new Error("Place list could not be loaded.");
            }
            return data;
          })
          .catch(() => readList(index + 1));
      };
      indiaPlacesPromise = readList(0)
        .then((data) => {
          indiaPlacesData = data;
          return indiaPlacesData;
        })
        .catch((err) => {
          indiaPlacesPromise = null;
          throw err;
        });
    }
    return indiaPlacesPromise;
  }

  const PLACE_DIRECTION_ALIASES = {
    purbi: "east",
    purba: "east",
    purvi: "east",
    poorbi: "east",
    poorvi: "east",
    pashchim: "west",
    paschim: "west",
    pachim: "west",
    uttar: "north",
    dakshin: "south",
    dakshina: "south"
  };

  const PLACE_MATCH_ALIASES = {
    mumbai: "mumbai city",
    bangalore: "bengaluru urban",
    bengaluru: "bengaluru urban",
    motihari: "purbi champaran",
    bettiah: "pashchim champaran",
    "east champaran": "purbi champaran",
    "west champaran": "pashchim champaran",
    calcutta: "kolkata",
    madras: "chennai",
    bombay: "mumbai city",
    pondicherry: "puducherry"
  };

  function normPlaceToken(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/\([^)]*\)/g, " ")
      .replace(/&/g, " and ")
      .replace(/\bdistrict\b/g, " ")
      .replace(/[^a-z0-9]+/g, " ")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => PLACE_DIRECTION_ALIASES[word] || word)
      .join(" ");
  }

  function canonicalPlaceNeedle(name) {
    const normalized = normPlaceToken(name);
    if (!normalized) return "";
    return normPlaceToken(PLACE_MATCH_ALIASES[normalized] || normalized);
  }

  function splitPlaceParts(place) {
    return String(place || "")
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
  }

  function indiaPlaceCountries() {
    return (indiaPlacesData && indiaPlacesData.countries) || [];
  }

  function findNamedPlace(items, name) {
    const needle = canonicalPlaceNeedle(name);
    if (!needle || !Array.isArray(items)) return null;
    return items.find((item) => canonicalPlaceNeedle(item && item.name) === needle) || null;
  }

  function isPlaceCountryToken(name) {
    return /^(india|bharat|bharatvarsha|in)$/.test(normPlaceToken(name));
  }

  function findDistrictHits(name, country) {
    const needle = canonicalPlaceNeedle(name);
    if (!needle) return [];
    const hits = [];
    const countries = country ? [country] : indiaPlaceCountries();
    countries.forEach((entry) => {
      (entry.states || []).forEach((state) => {
        (state.districts || []).forEach((district) => {
          if (canonicalPlaceNeedle(district.name) === needle) {
            hits.push({ country: entry, state, district });
          }
        });
      });
    });
    return hits;
  }

  function matchPlaceHierarchy(place) {
    const parts = splitPlaceParts(place);
    if (!parts.length || !indiaPlaceCountries().length) return null;
    const countries = indiaPlaceCountries();
    let country = findNamedPlace(countries, parts[parts.length - 1]);
    const rest = country ? parts.slice(0, -1) : parts.slice();
    if (!country) country = findNamedPlace(countries, "India") || countries[0];
    if (!country) return null;
    if (!rest.length) return { country, state: null, district: null };

    if (rest.length === 1) {
      const hits = findDistrictHits(rest[0], country);
      if (hits.length === 1) return hits[0];
      const state = findNamedPlace(country.states || [], rest[0]);
      if (state) return { country, state, district: null };
      return { country, state: null, district: null };
    }

    const state = findNamedPlace(country.states || [], rest[rest.length - 1]);
    const districtName = rest.slice(0, state ? -1 : undefined).join(", ");
    if (!state) return { country, state: null, district: null };
    const district = findNamedPlace(state.districts || [], districtName);
    return { country, state, district: district || null };
  }

  function canonicalizeBirthPlaceValue(value) {
    const place = String(value && value.place || "").trim();
    if (!place) return value;
    const hit = matchPlaceHierarchy(place);
    if (hit && hit.district) {
      return { custom: false, place: formatHierarchyPlace(hit.country, hit.state, hit.district) };
    }
    const city = splitPlaceParts(place).find((part) => !isPlaceCountryToken(part)) || "";
    const hits = findDistrictHits(city);
    if (hits.length === 1) {
      const one = hits[0];
      return { custom: false, place: formatHierarchyPlace(one.country, one.state, one.district) };
    }
    return { custom: Boolean(value && value.custom), place };
  }

  function validateBirthPlaceValue(place, options) {
    const text = String(place || "").trim();
    if (!text) return t("form.selectPlaceRequired");
    const parts = splitPlaceParts(text);
    const cityPart = parts.find((part) => !isPlaceCountryToken(part)) || "";
    if (!cityPart || normPlaceToken(cityPart).length < 3) {
      return t("form.enterCity");
    }
    if (!indiaPlaceCountries().length) return null;
    const canonical = canonicalizeBirthPlaceValue({ place: text });
    if (canonical && canonical.place && matchPlaceHierarchy(canonical.place)?.district) {
      return null;
    }
    const districtHits = findDistrictHits(cityPart);
    if (districtHits.length > 1) {
      return "That name matches more than one district. Select one from the list.";
    }
    if (options && options.allowCustom) return null;
    const last = parts[parts.length - 1];
    const explicitForeign =
      parts.length >= 2 && !isPlaceCountryToken(last) && !findNamedPlace(indiaPlaceCountries(), last);
    if (explicitForeign) return null;
    return "Place not found. Select a valid district from the list.";
  }

  function getBirthPlaceGeo(place) {
    if (BIRTH_PLACE_GEO[place]) return BIRTH_PLACE_GEO[place];
    const hit = matchPlaceHierarchy(place);
    const district = hit && hit.district;
    if (!district || district.lat == null || district.lon == null) return null;
    return {
      lat: Number(district.lat),
      lon: Number(district.lon),
      tz: (hit.country && hit.country.tz) || indiaPlacesData.tz || "+5.5"
    };
  }

  function isPlaceOther(name) {
    return name === PLACE_OTHER_VALUE;
  }

  function placeWheelsUseOther(countryName, stateName, districtName) {
    return isPlaceOther(countryName) || isPlaceOther(stateName) || isPlaceOther(districtName);
  }

  function defaultPlaceHierarchy() {
    const country =
      findNamedPlace(indiaPlaceCountries(), DEFAULT_PLACE_COUNTRY) || indiaPlaceCountries()[0] || null;
    const state = country && findNamedPlace(country.states || [], DEFAULT_PLACE_STATE);
    const districts = (state && state.districts) || [];
    const district =
      findNamedPlace(districts, DEFAULT_PLACE_DISTRICT) ||
      districts.find((item) => /bangalore|bengaluru urban/i.test(item.name || "")) ||
      districts.find((item) => /^bengaluru$/i.test(item.name || "")) ||
      null;
    return { country, state, district };
  }

  function formatHierarchyPlace(country, state, district) {
    return [district && district.name, state && state.name, country && country.name]
      .filter(Boolean)
      .join(", ");
  }

  function placeFieldEls(form) {
    if (!form) return { select: null, custom: null, wrap: null };
    return {
      select: form.querySelector("#place-preset, .compare-place-preset"),
      custom: form.querySelector("#place-custom, .compare-place-custom"),
      wrap: form.querySelector("#custom-place-wrap, .compare-custom-place-wrap")
    };
  }

  function currentFormPlace(form) {
    const { select, custom } = placeFieldEls(form);
    return getPlaceFromPresetOrCustom(select, custom, AC.PLACE_CUSTOM_VALUE || "__custom__");
  }

  function ensureSelectOption(select, value, label) {
    if (!select || !value) return;
    const exists = [...select.options].some((opt) => opt.value === value);
    if (exists) {
      select.value = value;
      return;
    }
    const opt = document.createElement("option");
    opt.value = value;
    opt.textContent = label || value;
    const customVal = AC.PLACE_CUSTOM_VALUE || "__custom__";
    const customOpt = [...select.options].find((item) => item.value === customVal);
    if (customOpt) select.insertBefore(opt, customOpt);
    else select.appendChild(opt);
    select.value = value;
  }

  function splitBirthPlaceLabel(place) {
    const value = String(place || "").trim();
    if (!value) return { title: t("form.selectPlace"), meta: "" };
    const idx = value.lastIndexOf(",");
    if (idx > 0) {
      return {
        title: value.slice(0, idx).trim(),
        meta: value.slice(idx + 1).trim()
      };
    }
    return { title: value, meta: "" };
  }

  function birthChooserForms() {
    return [...document.querySelectorAll(".kundali-form--chooser")];
  }

  function chooserDateInputForBox(form, dateBox) {
    const sel = dateBox && dateBox.getAttribute("data-date-input");
    if (sel) return form.querySelector(sel);
    return form.querySelector("#birth-date, .compare-birth-date");
  }

  function setChooserDateBoxText(dateBox, dateInput) {
    const text = formatBirthDateLabel(dateInput && dateInput.value);
    const label = dateBox.querySelector("[data-birth-date-label]");
    if (label) label.textContent = text;
    else dateBox.textContent = text;
    dateBox.classList.toggle(
      "birth-box--placeholder",
      !String((dateInput && dateInput.value) || "").trim()
    );
  }

  function refreshBirthChooserDisplays(root) {
    const forms = root ? [root] : birthChooserForms();
    forms.forEach((form) => {
      const timeInput = form.querySelector("#birth-time, .compare-birth-time");
      const timeBox = form.querySelector("[data-birth-open='time']");
      const placeTitle = form.querySelector("[data-birth-place-title]");
      const placeMeta = form.querySelector("[data-birth-place-meta]");
      form.querySelectorAll("[data-birth-open='date']").forEach((dateBox) => {
        setChooserDateBoxText(dateBox, chooserDateInputForBox(form, dateBox));
      });
      if (timeBox) {
        timeBox.textContent = formatBirthTimeLabel(timeInput && timeInput.value, false);
        timeBox.classList.toggle("birth-box--placeholder", !String(timeInput && timeInput.value || "").trim());
      }
      if (!placeTitle) return;
      const place = currentFormPlace(form);
      const placeBox = placeTitle.closest(".birth-place-box");
      if (placeBox) placeBox.classList.toggle("birth-box--placeholder", !place);
      if (!place) {
        placeTitle.textContent = t("form.selectPlace");
        if (placeMeta) placeMeta.textContent = "";
        return;
      }
      const hit = matchPlaceHierarchy(place);
      if (hit && hit.district) {
        placeTitle.textContent = hit.district.name;
        const coords = formatBirthPlaceMeta(place);
        if (placeMeta) {
          placeMeta.textContent = coords || [hit.state && hit.state.name, hit.country && hit.country.name]
            .filter(Boolean)
            .join(", ");
        }
        return;
      }
      const coords = formatBirthPlaceMeta(place);
      if (coords) {
        placeTitle.textContent = splitBirthPlaceLabel(place).title;
        if (placeMeta) placeMeta.textContent = coords;
        return;
      }
      const parts = splitBirthPlaceLabel(place);
      placeTitle.textContent = parts.title;
      if (placeMeta) placeMeta.textContent = parts.meta;
    });
  }

  function iconSvg(paths) {
    return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
  }

  function ensureBirthPickerOverlay() {
    let overlay = document.getElementById("birth-picker-overlay");
    if (overlay) return overlay;
    overlay = document.createElement("div");
    overlay.id = "birth-picker-overlay";
    overlay.className = "birth-picker";
    overlay.hidden = true;
    overlay.innerHTML = `
      <button type="button" class="birth-picker__backdrop" aria-label="Close"></button>
      <div class="birth-picker__dialog" role="dialog" aria-modal="true">
        <div class="birth-picker__head">
          <span class="birth-picker__icon"></span>
          <strong class="birth-picker__title"></strong>
        </div>
        <div class="birth-picker__wheels"></div>
        <div class="birth-picker__custom" hidden>
          <input type="text" data-birth-place-custom maxlength="240" placeholder="Type city and country." autocomplete="off" />
          <p class="birth-picker__custom-hint" data-birth-place-hint hidden></p>
        </div>
        <div class="birth-picker__actions">
          <button type="button" class="birth-picker__cancel">Cancel</button>
          <button type="button" class="birth-picker__set">Set</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    overlay.querySelector(".birth-picker__backdrop").addEventListener("click", closeBirthPicker);
    overlay.querySelector(".birth-picker__cancel").addEventListener("click", closeBirthPicker);
    overlay.querySelector(".birth-picker__set").addEventListener("click", commitBirthPicker);
    return overlay;
  }

  function ensureBirthPlaceOverlay() {
    return ensureBirthPickerOverlay();
  }

  let birthPickerState = null;

  function birthPickerLocksAndroidRefresh() {
    const overlay = document.getElementById("birth-picker-overlay");
    return (
      document.body.classList.contains("birth-overlay-open") ||
      Boolean(overlay && !overlay.hidden)
    );
  }

  function installBirthPickerPullRefreshGuard() {
    const bridge = window.SaptarishiAndroid;
    if (!bridge || typeof bridge.setPullToRefreshEnabled !== "function" || bridge.__saptarishiBirthPickerGuard) {
      return;
    }
    try {
      const orig = bridge.setPullToRefreshEnabled.bind(bridge);
      bridge.setPullToRefreshEnabled = function setPullToRefreshEnabled(enabled) {
        orig(birthPickerLocksAndroidRefresh() ? false : enabled);
      };
      bridge.__saptarishiBirthPickerGuard = true;
    } catch (err) {
      /* Android host objects may not allow wrapping. */
    }
  }

  function syncAndroidPullToRefresh() {
    installBirthPickerPullRefreshGuard();
    try {
      if (window.SaptarishiAndroid && typeof window.SaptarishiAndroid.setPullToRefreshEnabled === "function") {
        window.SaptarishiAndroid.setPullToRefreshEnabled(!birthPickerLocksAndroidRefresh());
      }
    } catch (err) {
      /* WebView bridge is only present in the Android app. */
    }
  }

  function setBirthOverlayOpen(open) {
    document.body.classList.toggle("birth-overlay-open", open);
    syncAndroidPullToRefresh();
    window.setTimeout(syncAndroidPullToRefresh, 0);
  }

  function closeBirthPicker() {
    const overlay = document.getElementById("birth-picker-overlay");
    if (overlay) {
      overlay.hidden = true;
      const dialog = overlay.querySelector(".birth-picker__dialog");
      if (dialog) dialog.classList.remove("birth-picker__dialog--place");
      const customWrap = overlay.querySelector(".birth-picker__custom");
      if (customWrap) customWrap.hidden = true;
      setPlacePickerHint(overlay, "");
    }
    birthPickerState = null;
    setBirthOverlayOpen(false);
  }

  function closeBirthPlacePicker() {
    closeBirthPicker();
  }

  function wheelRowPx() {
    const rootPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    return Math.max(1, Math.round(2.4 * rootPx));
  }

  function lockWheelGeometry(scroller) {
    if (!scroller) return 0;
    const h = wheelRowPx();
    const row = `${h}px`;
    scroller.style.setProperty("--wheel-row", row);
    const viewport = scroller.parentElement;
    if (viewport) viewport.style.setProperty("--wheel-row", row);
    const col = viewport && viewport.parentElement;
    if (col) col.style.setProperty("--wheel-row", row);
    const wheel = scroller.closest(".birth-wheel");
    if (wheel) wheel.style.setProperty("--wheel-row", row);
    scroller._wheelRow = h;
    return h;
  }

  function wheelItemHeight(scroller) {
    if (scroller && scroller._wheelRow) return scroller._wheelRow;
    const item = scroller && scroller.querySelector(".birth-wheel__item");
    if (!item) return 0;
    const rectH = item.getBoundingClientRect().height;
    return rectH || item.offsetHeight || 0;
  }

  function wheelLoopCopies(length) {
    if (length < 2) return 1;
    const side = Math.ceil(80 / length);
    return Math.min(length > 24 ? 5 : 31, 1 + side * 2);
  }

  function wheelSelectedValue(scroller) {
    const items = [...(scroller ? scroller.querySelectorAll(".birth-wheel__item") : [])];
    if (!items.length) return "";
    const itemH = wheelItemHeight(scroller);
    const index = itemH
      ? Math.max(0, Math.min(items.length - 1, Math.round(scroller.scrollTop / itemH)))
      : 0;
    const best = items[index] || items[0];
    items.forEach((item) => item.classList.toggle("is-on", item === best));
    return best.getAttribute("data-value") || "";
  }

  function recenterWheelLoop(scroller) {
    if (!scroller || !scroller._wheelReady || scroller._wheelRecentering) return false;
    const base = Number(scroller.dataset.wheelBase) || 0;
    const copies = Number(scroller.dataset.wheelCopies) || 1;
    if (copies < 3 || base < 2) return false;
    const itemH = scroller._wheelRow || wheelItemHeight(scroller);
    if (!itemH) return false;
    const span = base * itemH;
    const minTop = span;
    const maxTop = (copies - 1) * span;
    let top = scroller.scrollTop;
    if (top >= minTop && top < maxTop) return false;
    let guard = 0;
    while (top < minTop && guard < copies) {
      top += span;
      guard += 1;
    }
    while (top >= maxTop && guard < copies * 2) {
      top -= span;
      guard += 1;
    }
    if (Math.abs(top - scroller.scrollTop) < 0.5) return false;
    scroller._wheelRecentering = true;
    const snap = scroller.style.scrollSnapType;
    scroller.style.scrollSnapType = "none";
    scroller.scrollTop = top;
    requestAnimationFrame(() => {
      scroller.style.scrollSnapType = snap;
      scroller._wheelRecentering = false;
    });
    return true;
  }

  function scrollWheelToIndex(scroller, index) {
    if (!scroller) return;
    const items = [...scroller.querySelectorAll(".birth-wheel__item")];
    if (!items.length) return;
    const clamped = Math.max(0, Math.min(items.length - 1, index));
    const itemH = lockWheelGeometry(scroller) || wheelItemHeight(scroller);
    if (!itemH) return;
    const snapType = scroller.style.scrollSnapType;
    scroller.style.scrollSnapType = "none";
    const alignSelected = () => {
      const target = items[clamped];
      const pad = scroller.querySelector(".birth-wheel__pad");
      if (target && pad) {
        const scrollerTop = scroller.getBoundingClientRect().top;
        const delta = target.getBoundingClientRect().top - (scrollerTop + pad.getBoundingClientRect().height);
        if (Math.abs(delta) > 0.5) scroller.scrollTop += delta;
        else scroller.scrollTop = clamped * itemH;
      } else {
        scroller.scrollTop = clamped * itemH;
      }
    };
    scroller.scrollTop = clamped * itemH;
    alignSelected();
    wheelSelectedValue(scroller);
    scroller._wheelReady = true;
    requestAnimationFrame(() => {
      if (!scroller.isConnected) return;
      scroller.scrollTop = clamped * itemH;
      alignSelected();
      scroller.style.scrollSnapType = snapType;
      wheelSelectedValue(scroller);
    });
  }

  function scrollWheelToValue(scroller, value) {
    if (!scroller) return;
    const items = [...scroller.querySelectorAll(".birth-wheel__item")];
    const matches = [];
    items.forEach((el, i) => {
      if (el.getAttribute("data-value") === String(value)) matches.push(i);
    });
    if (!matches.length) return;
    const base = Number(scroller.dataset.wheelBase) || items.length;
    const copies = Number(scroller.dataset.wheelCopies) || 1;
    const logical = matches[0] % base;
    const preferred = Math.floor(copies / 2) * base + logical;
    const index = matches.includes(preferred) ? preferred : matches[Math.floor(matches.length / 2)];
    scrollWheelToIndex(scroller, index);
  }

  function makeWheelColumn(label, values, selected) {
    const col = document.createElement("div");
    col.className = "birth-wheel__col";
    const caption = document.createElement("div");
    caption.className = "birth-wheel__label";
    caption.textContent = label || "\u00a0";
    const scroller = document.createElement("div");
    scroller.className = "birth-wheel__scroller";
    scroller.style.overscrollBehavior = "contain";
    const copies = wheelLoopCopies(values.length);
    scroller.dataset.wheelBase = String(values.length);
    scroller.dataset.wheelCopies = String(copies);
    const padTop = document.createElement("div");
    padTop.className = "birth-wheel__pad";
    const padBottom = document.createElement("div");
    padBottom.className = "birth-wheel__pad";
    const fragment = document.createDocumentFragment();
    fragment.appendChild(padTop);
    const midCopy = Math.floor(copies / 2);
    for (let copy = 0; copy < copies; copy += 1) {
      values.forEach((item) => {
        const el = document.createElement("div");
        el.className = "birth-wheel__item";
        el.setAttribute("role", "option");
        el.setAttribute("data-value", item.value);
        el.textContent = item.label;
        if (copy === midCopy && String(item.value) === String(selected)) el.classList.add("is-on");
        el.addEventListener("click", () => {
          const items = [...scroller.querySelectorAll(".birth-wheel__item")];
          scrollWheelToIndex(scroller, items.indexOf(el));
        });
        fragment.appendChild(el);
      });
    }
    fragment.appendChild(padBottom);
    scroller.appendChild(fragment);
    lockWheelGeometry(scroller);
    let snapTimer = 0;
    scroller.addEventListener("scroll", () => {
      const looped = !scroller._wheelRecentering && recenterWheelLoop(scroller);
      if (looped) wheelSelectedValue(scroller);
      window.clearTimeout(snapTimer);
      snapTimer = window.setTimeout(() => wheelSelectedValue(scroller), 80);
    });
    const viewport = document.createElement("div");
    viewport.className = "birth-wheel__viewport";
    viewport.appendChild(scroller);
    col.append(caption, viewport);
    const tryScroll = () => {
      if (scroller.clientHeight < 8) {
        requestAnimationFrame(tryScroll);
        return;
      }
      lockWheelGeometry(scroller);
      scrollWheelToValue(scroller, selected);
    };
    requestAnimationFrame(tryScroll);
    return { col, scroller };
  }

  function daysInMonth(year, month) {
    return new Date(year, month, 0).getDate();
  }

  function rebuildBirthDayWheel(host, year, month, day) {
    const max = daysInMonth(year, month);
    const selected = Math.min(Number(day) || 1, max);
    const values = [];
    for (let i = 1; i <= max; i += 1) values.push({ value: String(i), label: padBirthNum(i) });
    const next = makeWheelColumn(t("form.day"), values, String(selected));
    const old = host.querySelector("[data-wheel='day']");
    next.col.setAttribute("data-wheel", "day");
    if (old) old.replaceWith(next.col);
    else host.prepend(next.col);
    return next.scroller;
  }

  function readBirthDateParts(value) {
    const match = String(value || "").trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    if (!year || month < 1 || month > 12 || day < 1 || day > 31) return null;
    return { year, month, day };
  }

  function openBirthDatePicker(form, dateInput) {
    const input = dateInput || form.querySelector("#birth-date, .compare-birth-date");
    if (!input) return;
    const now = new Date();
    const dateBox = [...form.querySelectorAll("[data-birth-open='date']")].find((box) => {
      return chooserDateInputForBox(form, box) === input;
    });
    const dateUnset =
      Boolean(dateBox && dateBox.classList.contains("birth-box--placeholder")) ||
      !String(input.value || "").trim();
    const saved = dateUnset ? null : readBirthDateParts(input.value);
    const year = saved ? saved.year : now.getFullYear();
    const month = saved ? saved.month : now.getMonth() + 1;
    const day = saved ? saved.day : now.getDate();
    const overlay = ensureBirthPickerOverlay();
    overlay.querySelector(".birth-picker__icon").innerHTML = iconSvg(
      '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'
    );
    overlay.querySelector(".birth-picker__title").textContent = formatBirthDateTitle(
      `${year}-${padBirthNum(month)}-${padBirthNum(day)}`
    );
    const dialog = overlay.querySelector(".birth-picker__dialog");
    if (dialog) dialog.classList.remove("birth-picker__dialog--place");
    const customWrap = overlay.querySelector(".birth-picker__custom");
    if (customWrap) customWrap.hidden = true;
    const wheels = overlay.querySelector(".birth-picker__wheels");
    wheels.className = "birth-picker__wheels birth-wheel birth-wheel--date";
    overlay.hidden = false;
    setBirthOverlayOpen(true);
    wheels.replaceChildren();
    const thisYear = now.getFullYear();
    const isRangeDate = input.id === "date-from" || input.id === "date-to";
    const maxYear = thisYear + (isRangeDate ? 5 : 1);
    const years = [];
    for (let y = 1900; y <= maxYear; y += 1) years.push({ value: String(y), label: String(y) });
    const months = Array.from({ length: 12 }, (_, idx) => ({ value: String(idx + 1), label: monthShort(idx) }));
    const dayScroller = { current: null };
    const monthCol = makeWheelColumn(t("form.month"), months, String(month));
    const yearCol = makeWheelColumn(t("form.year"), years, String(year));
    monthCol.col.setAttribute("data-wheel", "month");
    yearCol.col.setAttribute("data-wheel", "year");
    wheels.append(monthCol.col, yearCol.col);
    dayScroller.current = rebuildBirthDayWheel(wheels, year, month, day);
    let dateWheelsReady = false;
    const refreshTitle = () => {
      if (!dateWheelsReady) return;
      const y = Number(wheelSelectedValue(yearCol.scroller));
      const m = Number(wheelSelectedValue(monthCol.scroller));
      const dayScrollerEl = wheels.querySelector("[data-wheel='day'] .birth-wheel__scroller");
      const dayCount = Number(dayScrollerEl && dayScrollerEl.dataset.wheelBase) || 0;
      if (dayCount !== daysInMonth(y, m)) {
        dayScroller.current = rebuildBirthDayWheel(
          wheels,
          y,
          m,
          Number(wheelSelectedValue(dayScroller.current))
        );
      }
      const d = Number(wheelSelectedValue(dayScroller.current));
      overlay.querySelector(".birth-picker__title").textContent = formatBirthDateTitle(
        `${y}-${padBirthNum(m)}-${padBirthNum(d)}`
      );
    };
    monthCol.scroller.addEventListener("scroll", () => {
      window.clearTimeout(monthCol.scroller._birthTimer);
      monthCol.scroller._birthTimer = window.setTimeout(refreshTitle, 120);
    });
    yearCol.scroller.addEventListener("scroll", () => {
      window.clearTimeout(yearCol.scroller._birthTimer);
      yearCol.scroller._birthTimer = window.setTimeout(refreshTitle, 120);
    });
    birthPickerState = {
      kind: "date",
      form,
      input,
      read() {
        const y = Number(wheelSelectedValue(yearCol.scroller));
        const m = Number(wheelSelectedValue(monthCol.scroller));
        const d = Number(wheelSelectedValue(wheels.querySelector("[data-wheel='day'] .birth-wheel__scroller")));
        return `${y}-${padBirthNum(m)}-${padBirthNum(Math.min(d, daysInMonth(y, m)))}`;
      }
    };
    const settle = () => {
      scrollWheelToValue(monthCol.scroller, String(month));
      scrollWheelToValue(yearCol.scroller, String(year));
      if (dayScroller.current) {
        scrollWheelToValue(dayScroller.current, String(Math.min(day, daysInMonth(year, month))));
      }
      overlay.querySelector(".birth-picker__title").textContent = formatBirthDateTitle(
        `${year}-${padBirthNum(month)}-${padBirthNum(day)}`
      );
    };
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        settle();
        window.setTimeout(() => {
          settle();
          dateWheelsReady = true;
        }, 80);
      });
    });
  }

  function openBirthTimePicker(form) {
    const timeInput = form.querySelector("#birth-time, .compare-birth-time");
    if (!timeInput) return;
    const seedTime = timeInput.value || nowBirthTimeValue();
    const parts = parseBirthTimeParts(seedTime);
    const converted = parts.hours24 % 12 === 0 ? 12 : parts.hours24 % 12;
    const ampm = parts.hours24 >= 12 ? "PM" : "AM";
    const overlay = ensureBirthPickerOverlay();
    overlay.querySelector(".birth-picker__icon").innerHTML = iconSvg(
      '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>'
    );
    overlay.querySelector(".birth-picker__title").textContent = formatBirthTimeLabel(seedTime, true);
    const dialog = overlay.querySelector(".birth-picker__dialog");
    if (dialog) dialog.classList.remove("birth-picker__dialog--place");
    const customWrap = overlay.querySelector(".birth-picker__custom");
    if (customWrap) customWrap.hidden = true;
    const wheels = overlay.querySelector(".birth-picker__wheels");
    wheels.className = "birth-picker__wheels birth-wheel birth-wheel--time";
    wheels.replaceChildren();
    const hours = [];
    const minutes = [];
    const seconds = [];
    for (let i = 1; i <= 12; i += 1) hours.push({ value: String(i), label: padBirthNum(i) });
    for (let i = 0; i <= 59; i += 1) {
      minutes.push({ value: String(i), label: padBirthNum(i) });
      seconds.push({ value: String(i), label: padBirthNum(i) });
    }
    const hourCol = makeWheelColumn(t("form.hour"), hours, String(converted));
    const minCol = makeWheelColumn(t("form.min"), minutes, String(parts.minutes));
    const secCol = makeWheelColumn(t("form.sec"), seconds, String(parts.seconds));
    const amCol = makeWheelColumn("\u00a0", [
      { value: "AM", label: t("form.am") },
      { value: "PM", label: t("form.pm") }
    ], ampm);
    wheels.append(hourCol.col, minCol.col, secCol.col, amCol.col);
    const refreshTitle = () => {
      overlay.querySelector(".birth-picker__title").textContent = formatBirthTimeLabel(
        toBirthTimeInputValue(
          wheelSelectedValue(hourCol.scroller),
          wheelSelectedValue(minCol.scroller),
          wheelSelectedValue(secCol.scroller),
          wheelSelectedValue(amCol.scroller)
        ),
        true
      );
    };
    [hourCol, minCol, secCol, amCol].forEach((col) => {
      col.scroller.addEventListener("scroll", () => {
        window.clearTimeout(col.scroller._birthTimer);
        col.scroller._birthTimer = window.setTimeout(refreshTitle, 80);
      });
    });
    birthPickerState = {
      kind: "time",
      form,
      read() {
        return toBirthTimeInputValue(
          wheelSelectedValue(hourCol.scroller),
          wheelSelectedValue(minCol.scroller),
          wheelSelectedValue(secCol.scroller),
          wheelSelectedValue(amCol.scroller)
        );
      }
    };
    overlay.hidden = false;
    setBirthOverlayOpen(true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        scrollWheelToValue(hourCol.scroller, String(converted));
        scrollWheelToValue(minCol.scroller, String(parts.minutes));
        scrollWheelToValue(secCol.scroller, String(parts.seconds));
        scrollWheelToValue(amCol.scroller, ampm);
      });
    });
  }

  function setPlacePickerHint(overlay, message, isError) {
    const hint = overlay && overlay.querySelector("[data-birth-place-hint]");
    if (!hint) return;
    const text = String(message || "").trim();
    hint.textContent = text;
    hint.hidden = !text;
    hint.classList.toggle("birth-picker__custom-hint--error", Boolean(text && isError));
  }

  async function lookupPlaceFromApi(query) {
    const text = String(query || "").trim();
    if (!text) throw new Error(t("form.selectPlaceRequired"));
    if (AUTH && typeof AUTH.requireLoginForCharts === "function") {
      const ok = await AUTH.requireLoginForCharts({
        message: "Register or sign in to look up a place."
      });
      if (!ok) {
        throw new Error("Register or sign in to look up a place.");
      }
    }
    const path = `${AC.API_PLACE_PATH || "/api/place"}?place=${encodeURIComponent(text)}`;
    if (AUTH && typeof AUTH.apiFetch === "function") {
      return AUTH.apiFetch(path);
    }
    const response = await fetch(`${getApiOrigin()}${path}`);
    const payload = await parseApiJsonResponse(response);
    if (!response.ok) {
      throw new Error(
        (payload && payload.error) || "Place not found. Select a valid district from the list."
      );
    }
    return payload;
  }

  async function commitBirthPlaceValue(form, value) {
    const overlay = document.getElementById("birth-picker-overlay");
    const next = canonicalizeBirthPlaceValue(value);
    const known = next && next.place && matchPlaceHierarchy(next.place);
    if (known && known.district) {
      const localError = validateBirthPlaceValue(next.place);
      if (localError) {
        setPlacePickerHint(overlay, localError, true);
        return;
      }
      if (!applyBirthPlaceValue(form, { custom: false, place: next.place })) return;
      refreshBirthChooserDisplays(form);
      closeBirthPicker();
      return;
    }
    const query = String((next && next.place) || "").trim();
    const emptyError = validateBirthPlaceValue(query, { allowCustom: true });
    if (emptyError) {
      setPlacePickerHint(overlay, emptyError, true);
      overlay?.querySelector("[data-birth-place-custom]")?.focus();
      return;
    }
    setPlacePickerHint(overlay, "Looking for place…", false);
    const setBtn = overlay && overlay.querySelector(".birth-picker__set");
    if (setBtn) setBtn.disabled = true;
    const requestId = (overlay._placeLookupId = (overlay._placeLookupId || 0) + 1);
    try {
      const found = await lookupPlaceFromApi(query);
      if (!overlay || overlay._placeLookupId !== requestId || overlay.hidden) return;
      const place = String((found && (found.place || found.name)) || "").trim();
      if (!place) throw new Error("Place not found. Select a valid district from the list.");
      const resolved = canonicalizeBirthPlaceValue({ custom: true, place });
      if (!applyBirthPlaceValue(form, resolved)) return;
      refreshBirthChooserDisplays(form);
      closeBirthPicker();
    } catch (err) {
      if (!overlay || overlay._placeLookupId !== requestId || overlay.hidden) return;
      setPlacePickerHint(
        overlay,
        err.message || "Place not found. Select a valid district from the list.",
        true
      );
      overlay.querySelector("[data-birth-place-custom]")?.focus();
    } finally {
      if (setBtn) setBtn.disabled = false;
    }
  }

  function commitBirthPicker() {
    if (!birthPickerState) {
      closeBirthPicker();
      return;
    }
    const { kind, form, read, input: pickerInput } = birthPickerState;
    const value = read();
    if (kind === "date") {
      const input = pickerInput || form.querySelector("#birth-date, .compare-birth-date");
      if (input) {
        input.value = value;
        input.dispatchEvent(new Event("change", { bubbles: true }));
      }
    } else if (kind === "time") {
      const input = form.querySelector("#birth-time, .compare-birth-time");
      if (input) input.value = value;
    } else if (kind === "place") {
      void commitBirthPlaceValue(form, value);
      return;
    }
    refreshBirthChooserDisplays(form);
    closeBirthPicker();
  }

  function otherPlaceItem() {
    return { value: PLACE_OTHER_VALUE, label: t("form.otherShort") };
  }

  function namedPlaceItems(items) {
    const list = (items || []).map((item) => ({ value: item.name, label: item.name }));
    list.push(otherPlaceItem());
    return list;
  }

  function bindWheelRefresh(col, onChange) {
    col.scroller.addEventListener("scroll", () => {
      window.clearTimeout(col.scroller._birthTimer);
      col.scroller._birthTimer = window.setTimeout(onChange, 120);
    });
  }

  function selectedPlaceCountry(name) {
    if (name === PLACE_OTHER_VALUE) return null;
    return findNamedPlace(indiaPlaceCountries(), name);
  }

  function selectedPlaceState(country, name) {
    if (!country || name === PLACE_OTHER_VALUE) return null;
    return findNamedPlace(country.states || [], name);
  }

  function readPlaceWheels(overlay) {
    const countryName = wheelSelectedValue(overlay.querySelector("[data-wheel='country'] .birth-wheel__scroller"));
    const stateName = wheelSelectedValue(overlay.querySelector("[data-wheel='state'] .birth-wheel__scroller"));
    const districtName = wheelSelectedValue(overlay.querySelector("[data-wheel='district'] .birth-wheel__scroller"));
    const custom = String(overlay.querySelector("[data-birth-place-custom]")?.value || "").trim();
    return { countryName, stateName, districtName, custom };
  }

  function composeCustomPlace(country, state, custom) {
    const text = String(custom || "").trim();
    if (!text) return "";
    if (/,/.test(text)) return text;
    if (state) return `${text}, ${state.name}, ${country ? country.name : "India"}`;
    if (country) return `${text}, ${country.name}`;
    return text;
  }

  function placePickerSummary(overlay) {
    const { countryName, stateName, districtName, custom } = readPlaceWheels(overlay);
    const country = selectedPlaceCountry(countryName);
    const state = selectedPlaceState(country, stateName);
    const usingOther = placeWheelsUseOther(countryName, stateName, districtName);
    if (usingOther) {
      return composeCustomPlace(country, state, custom) || t("form.enterPlace");
    }
    const district = state && findNamedPlace(state.districts || [], districtName);
    return formatHierarchyPlace(country, state, district) || t("form.selectPlace");
  }

  function pickWheelValue(values, selected, fallback) {
    const list = values || [];
    if (list.some((item) => item.value === selected)) return selected;
    if (fallback && list.some((item) => item.value === fallback)) return fallback;
    return list[0] ? list[0].value : PLACE_OTHER_VALUE;
  }

  function scrollPlaceWheelsTo(overlay, countryName, stateName, districtName) {
    if (!overlay) return;
    const countryScroller = overlay.querySelector("[data-wheel='country'] .birth-wheel__scroller");
    const stateScroller = overlay.querySelector("[data-wheel='state'] .birth-wheel__scroller");
    const districtScroller = overlay.querySelector("[data-wheel='district'] .birth-wheel__scroller");
    if (countryScroller && countryName) scrollWheelToValue(countryScroller, countryName);
    if (stateScroller && stateName) scrollWheelToValue(stateScroller, stateName);
    if (districtScroller && districtName) scrollWheelToValue(districtScroller, districtName);
  }

  function rebuildPlaceStateWheel(overlay, country, selected, districtSelected) {
    const values = country ? namedPlaceItems(country.states) : [otherPlaceItem()];
    const fallbackState = country && country.name === DEFAULT_PLACE_COUNTRY ? DEFAULT_PLACE_STATE : "";
    const picked = pickWheelValue(values, selected, fallbackState);
    const next = makeWheelColumn(t("form.state"), values, picked);
    next.col.setAttribute("data-wheel", "state");
    next.col.setAttribute("data-country-name", country ? country.name : PLACE_OTHER_VALUE);
    const old = overlay.querySelector("[data-wheel='state']");
    if (old) old.replaceWith(next.col);
    else overlay.querySelector(".birth-picker__wheels").appendChild(next.col);
    const state = selectedPlaceState(country, picked);
    rebuildPlaceDistrictWheel(overlay, state, districtSelected);
    bindWheelRefresh(next, () => refreshPlacePickerDependent(overlay));
    return next;
  }

  function rebuildPlaceDistrictWheel(overlay, state, selected) {
    const values = state ? namedPlaceItems(state.districts) : [otherPlaceItem()];
    const fallbackDistrict = state && state.name === DEFAULT_PLACE_STATE ? DEFAULT_PLACE_DISTRICT : "";
    const picked = pickWheelValue(values, selected, fallbackDistrict);
    const next = makeWheelColumn(t("form.district"), values, picked);
    next.col.setAttribute("data-wheel", "district");
    next.col.setAttribute("data-state-name", state ? state.name : PLACE_OTHER_VALUE);
    const old = overlay.querySelector("[data-wheel='district']");
    if (old) old.replaceWith(next.col);
    else overlay.querySelector(".birth-picker__wheels").appendChild(next.col);
    bindWheelRefresh(next, () => refreshPlacePickerDependent(overlay));
    return next;
  }

  function refreshPlacePickerDependent(overlay) {
    if (!overlay || !birthPickerState || birthPickerState.kind !== "place") return;
    const { countryName, stateName, districtName } = readPlaceWheels(overlay);
    const country = selectedPlaceCountry(countryName);
    const stateCol = overlay.querySelector("[data-wheel='state']");
    if (isPlaceOther(countryName)) {
      if (stateCol?.getAttribute("data-country-name") !== PLACE_OTHER_VALUE) {
        rebuildPlaceStateWheel(overlay, null, PLACE_OTHER_VALUE, PLACE_OTHER_VALUE);
      }
    } else if (country) {
      if (stateCol?.getAttribute("data-country-name") !== country.name) {
        rebuildPlaceStateWheel(overlay, country, stateName, districtName);
      } else {
        const state = selectedPlaceState(country, stateName);
        const districtCol = overlay.querySelector("[data-wheel='district']");
        const expectedStateKey = state ? state.name : isPlaceOther(stateName) ? PLACE_OTHER_VALUE : "";
        if (expectedStateKey && districtCol?.getAttribute("data-state-name") !== expectedStateKey) {
          rebuildPlaceDistrictWheel(overlay, state, districtName);
        }
      }
    }
    const usingOther = placeWheelsUseOther(countryName, stateName, districtName);
    const customWrap = overlay.querySelector(".birth-picker__custom");
    const customInput = overlay.querySelector("[data-birth-place-custom]");
    if (customWrap) customWrap.hidden = !usingOther;
    if (customInput) {
      customInput.setAttribute("data-i18n-placeholder", "form.customPlaceholder");
      customInput.placeholder = t("form.customPlaceholder");
    }
    overlay.querySelector(".birth-picker__title").textContent = placePickerSummary(overlay);
  }

  function applyBirthPlaceValue(form, value) {
    if (!form || !value) return false;
    const { select, custom, wrap } = placeFieldEls(form);
    const customVal = AC.PLACE_CUSTOM_VALUE || "__custom__";
    if (!value.place) {
      const overlay = document.getElementById("birth-picker-overlay");
      if (overlay) overlay.querySelector(".birth-picker__title").textContent = t("form.enterPlace");
      setPlacePickerHint(overlay, t("form.enterCity"), true);
      overlay?.querySelector("[data-birth-place-custom]")?.focus();
      return false;
    }
    if (value.custom) {
      if (select) select.value = customVal;
      if (custom) custom.value = value.place;
      if (wrap) wrap.hidden = true;
      return true;
    }
    if (select) ensureSelectOption(select, value.place, value.place);
    if (custom) custom.value = "";
    if (wrap) wrap.hidden = true;
    return true;
  }

  function readBirthPlacePicker(overlay) {
    const { countryName, stateName, districtName, custom } = readPlaceWheels(overlay);
    const country = selectedPlaceCountry(countryName);
    const state = selectedPlaceState(country, stateName);
    const usingOther = placeWheelsUseOther(countryName, stateName, districtName);
    if (usingOther) {
      return { custom: true, place: composeCustomPlace(country, state, custom) };
    }
    const district = state && findNamedPlace(state.districts || [], districtName);
    return { custom: false, place: formatHierarchyPlace(country, state, district) };
  }

  async function openBirthPlacePicker(form) {
    if (!form) return;
    const overlay = ensureBirthPickerOverlay();
    overlay.querySelector(".birth-picker__icon").innerHTML = iconSvg(
      '<path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11z"/><circle cx="12" cy="10" r="2.2"/>'
    );
    overlay.querySelector(".birth-picker__title").textContent = t("form.selectPlace");
    const dialog = overlay.querySelector(".birth-picker__dialog");
    if (dialog) dialog.classList.add("birth-picker__dialog--place");
    const wheels = overlay.querySelector(".birth-picker__wheels");
    wheels.className = "birth-picker__wheels birth-wheel birth-wheel--place";
    wheels.replaceChildren();
    const customWrap = overlay.querySelector(".birth-picker__custom");
    const customInput = overlay.querySelector("[data-birth-place-custom]");
    if (customWrap) customWrap.hidden = true;
    if (customInput) customInput.value = "";
    setPlacePickerHint(overlay, "");
    overlay.hidden = false;
    setBirthOverlayOpen(true);
    birthPickerState = {
      kind: "place",
      form,
      read() {
        return { custom: true, place: "" };
      }
    };
    try {
      await loadIndiaPlaces();
    } catch {
      if (!birthPickerState || birthPickerState.form !== form) return;
      if (customWrap) customWrap.hidden = false;
      overlay.querySelector(".birth-picker__title").textContent = t("form.enterPlace");
      birthPickerState = {
        kind: "place",
        form,
        read() {
          return { custom: true, place: String(customInput?.value || "").trim() };
        }
      };
      customInput?.focus();
      return;
    }
    if (!birthPickerState || birthPickerState.form !== form || overlay.hidden) return;
    const countries = indiaPlaceCountries();
    const current = currentFormPlace(form);
    const hit = matchPlaceHierarchy(current) || {};
    const defaults = defaultPlaceHierarchy();
    const unmatched = Boolean(current) && !hit.district;
    const country = hit.country || defaults.country || findNamedPlace(countries, DEFAULT_PLACE_COUNTRY) || countries[0];
    const state = hit.state || (!unmatched && defaults.state) || null;
    const district = hit.district || (!unmatched && defaults.district) || null;
    const countrySelected = unmatched && !hit.country && !hit.state
      ? PLACE_OTHER_VALUE
      : country && country.name;
    const stateSelected = hit.district || hit.state
      ? hit.state && hit.state.name
      : unmatched
        ? PLACE_OTHER_VALUE
        : state && state.name;
    const districtSelected = hit.district
      ? hit.district.name
      : unmatched
        ? PLACE_OTHER_VALUE
        : district && district.name;
    const countryValues = namedPlaceItems(countries);
    const countryCol = makeWheelColumn(t("form.countries"), countryValues, countrySelected);
    countryCol.col.setAttribute("data-wheel", "country");
    wheels.append(countryCol.col);
    rebuildPlaceStateWheel(
      overlay,
      isPlaceOther(countrySelected) ? null : country,
      stateSelected,
      districtSelected
    );
    if (unmatched && customInput) customInput.value = current;
    bindWheelRefresh(countryCol, () => refreshPlacePickerDependent(overlay));
    if (customInput) {
      customInput.oninput = () => {
        overlay.querySelector(".birth-picker__title").textContent = placePickerSummary(overlay);
        setPlacePickerHint(overlay, "");
      };
    }
    birthPickerState = {
      kind: "place",
      form,
      read() {
        return readBirthPlacePicker(overlay);
      }
    };
    const settle = () => {
      scrollPlaceWheelsTo(overlay, countrySelected, stateSelected, districtSelected);
      refreshPlacePickerDependent(overlay);
    };
    requestAnimationFrame(() => requestAnimationFrame(settle));
  }

  function enhanceBirthChooser(form) {
    installBirthPickerPullRefreshGuard();
    if (!form || form.dataset.birthChooser === "1" || isNativeAppShell()) return;
    const dateInput = form.querySelector("#birth-date, .compare-birth-date");
    const timeInput = form.querySelector("#birth-time, .compare-birth-time");
    const placeSelect = form.querySelector("#place-preset, .compare-place-preset");
    if (!placeSelect) return;
    form.dataset.birthChooser = "1";
    form.classList.add("kundali-form--chooser");
    form.setAttribute("novalidate", "");

    const dateField = dateInput && dateInput.closest(".form-field");
    const timeField = timeInput && timeInput.closest(".form-field");
    const placeField = placeSelect.closest(".form-field");
    const nameWrap = form.querySelector("#birth-name-wrap");
    const nameInput = form.querySelector("#birth-name, .compare-birth-name");
    if (!placeField) return;

    placeField.classList.add("birth-place-field", "birth-icon-row");
    if (nameWrap) {
      nameWrap.classList.add("birth-icon-row");
      const nameLabel = nameWrap.querySelector("label");
      if (nameLabel) nameLabel.hidden = true;
      if (nameInput) {
        nameInput.placeholder = "Enter Name";
        nameInput.setAttribute("aria-label", "Name");
      }
      if (!nameWrap.querySelector("svg")) {
        nameWrap.insertAdjacentHTML(
          "afterbegin",
          iconSvg('<circle cx="12" cy="8" r="3"/><path d="M6.2 19c.9-3.4 2.8-5.1 5.8-5.1s4.9 1.7 5.8 5.1"/>')
        );
      }
    }
    if (dateField) {
      dateField.classList.add("birth-datetime-field", "birth-icon-row");
      dateField.insertAdjacentHTML(
        "afterbegin",
        iconSvg('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>')
      );
    }
    placeField.insertAdjacentHTML(
      "afterbegin",
      iconSvg('<path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11z"/><circle cx="12" cy="10" r="2.2"/>')
    );
    if (dateInput) dateInput.classList.add("birth-ui-hidden");
    if (timeInput) timeInput.classList.add("birth-ui-hidden");
    placeSelect.classList.add("birth-ui-hidden");
    if (dateField && timeField && timeField !== dateField && timeInput) {
      dateField.appendChild(timeInput);
      timeField.hidden = true;
    }
    const dateLabel = dateField && dateField.querySelector("label");
    const placeLabel = placeField.querySelector("label");
    if (dateLabel) dateLabel.hidden = true;
    if (placeLabel) placeLabel.hidden = true;

    if (dateField && dateInput && timeInput) {
      const row = document.createElement("div");
      row.className = "birth-datetime-row";
      row.innerHTML =
        '<button type="button" class="birth-box" data-birth-open="date" data-i18n-aria="form.birthDate" aria-label="Birth date"></button>' +
        '<button type="button" class="birth-box" data-birth-open="time" data-i18n-aria="form.birthTime" aria-label="Birth time"></button>';
      dateField.insertBefore(row, dateInput);
      row.querySelector("[data-birth-open='date']").addEventListener("click", () => openBirthDatePicker(form, dateInput));
      row.querySelector("[data-birth-open='time']").addEventListener("click", () => openBirthTimePicker(form));
      dateInput.addEventListener("change", () => refreshBirthChooserDisplays(form));
      timeInput.addEventListener("change", () => refreshBirthChooserDisplays(form));
      if (nameWrap) nameWrap.after(dateField);
      dateField.after(placeField);
    }

    const dateFromInput = form.querySelector("#date-from");
    const dateToInput = form.querySelector("#date-to");
    if (dateFromInput && dateToInput) {
      const dateFromField = dateFromInput.closest(".form-field");
      const dateToField = dateToInput.closest(".form-field");
      if (dateFromField) {
        dateFromField.classList.add("birth-datetime-field", "birth-icon-row");
        dateFromField.insertAdjacentHTML(
          "afterbegin",
          iconSvg('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>')
        );
        dateFromInput.classList.add("birth-ui-hidden");
        dateToInput.classList.add("birth-ui-hidden");
        if (dateToField && dateToField !== dateFromField) {
          dateFromField.appendChild(dateToInput);
          dateToField.hidden = true;
        }
        const fromLabel = dateFromField.querySelector("label");
        if (fromLabel) fromLabel.hidden = true;
        const row = document.createElement("div");
        row.className = "birth-datetime-row";
        row.innerHTML =
          '<button type="button" class="birth-box" data-birth-open="date" data-date-input="#date-from" data-i18n-aria="form.fromDate" aria-label="From date">' +
          '<span class="birth-box__hint" data-i18n="form.from">From</span><span data-birth-date-label></span></button>' +
          '<button type="button" class="birth-box" data-birth-open="date" data-date-input="#date-to" data-i18n-aria="form.toDate" aria-label="To date">' +
          '<span class="birth-box__hint" data-i18n="form.to">To</span><span data-birth-date-label></span></button>';
        dateFromField.insertBefore(row, dateFromInput);
        row.querySelectorAll("[data-birth-open='date']").forEach((btn) => {
          btn.addEventListener("click", () => {
            openBirthDatePicker(form, form.querySelector(btn.getAttribute("data-date-input")));
          });
        });
        dateFromInput.addEventListener("change", () => refreshBirthChooserDisplays(form));
        dateToInput.addEventListener("change", () => refreshBirthChooserDisplays(form));
        if (placeField) placeField.before(dateFromField);
      }
    }

    const placeBtn = document.createElement("button");
    placeBtn.type = "button";
    placeBtn.className = "birth-box birth-place-box";
    const placeAriaKey = form.id === "auspicious-form" ? "form.place" : "form.birthPlace";
    placeBtn.setAttribute("data-i18n-aria", placeAriaKey);
    placeBtn.setAttribute("aria-label", t(placeAriaKey));
    placeBtn.innerHTML =
      '<strong data-birth-place-title></strong><span data-birth-place-meta></span>';
    placeField.insertBefore(placeBtn, placeSelect);
    placeBtn.addEventListener("click", () => openBirthPlacePicker(form));
    placeSelect.addEventListener("change", () => refreshBirthChooserDisplays(form));
    refreshBirthChooserDisplays(form);
  }

  const ACTIVE_BIRTH_KEY = "saptarishi.native.activeChart";

  function readStoredBirth(raw) {
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return null;
      const date = String(parsed.date || "").trim();
      const time = String(parsed.time || "").trim();
      const place = String(parsed.place || "").trim();
      if (!date || !time || !place) return null;
      const birth = {
        name: String(parsed.name || "").trim(),
        date,
        time,
        place
      };
      const ownerId = String(parsed.owner_id || "").trim();
      if (ownerId) birth.owner_id = ownerId;
      return birth;
    } catch (err) {
      return null;
    }
  }

  function getActiveBirth() {
    try {
      return readStoredBirth(localStorage.getItem(ACTIVE_BIRTH_KEY));
    } catch (err) {
      return null;
    }
  }

  function formatActiveBirthWhen(birth) {
    const source = birth || getActiveBirth();
    if (!source) return "";
    const dateOk = /^(\d{4})-(\d{2})-(\d{2})/.test(String(source.date || ""));
    const timeOk = /^\d{1,2}:\d{2}/.test(String(source.time || "").trim());
    const dateLabel = dateOk ? formatBirthDateLabel(source.date) : "";
    const timeLabel = timeOk ? formatBirthTimeLabel(source.time, false) : "";
    const parts = [dateLabel, timeLabel].filter(Boolean);
    return parts.length ? `(${parts.join(", ")})` : "";
  }

  function refreshBirthChangeWhen(birth) {
    const label = formatActiveBirthWhen(birth);
    document.querySelectorAll(".birth-change-btn, #future-change-birth-btn").forEach((btn) => {
      let slot = btn.querySelector(".birth-change-when");
      if (!slot) {
        slot = document.createElement("span");
        slot.className = "birth-change-when";
        btn.appendChild(slot);
      }
      slot.textContent = label;
      slot.hidden = !label;
    });
  }

  function birthClock(value) {
    const match = String(value || "").trim().match(/^(\d{1,2}):(\d{2})/);
    if (!match) return "";
    return `${String(match[1]).padStart(2, "0")}:${match[2]}`;
  }

  function isActiveBirth(view) {
    const active = getActiveBirth();
    if (!active || !view) return false;
    const fold = (value) => String(value || "").trim().toLowerCase();
    const ownerA = String(active.owner_id || "").trim();
    const ownerB = String(view.owner_id || "").trim();
    if (ownerA && ownerB && ownerA !== ownerB) return false;
    const sameName = fold(active.name) && fold(active.name) === fold(view.name);
    const sameWhen =
      String(active.date || "").trim() === String(view.date || "").trim() &&
      birthClock(active.time) === birthClock(view.time);
    if (sameName && sameWhen) return true;
    return (
      !fold(active.name) &&
      sameWhen &&
      String(active.place || "").trim() === String(view.place || "").trim()
    );
  }

  function setActiveBirth(view) {
    if (!view) return null;
    const next = readStoredBirth(JSON.stringify(view));
    if (!next) return null;
    const prev = getActiveBirth();
    const same =
      prev &&
      prev.name === next.name &&
      prev.date === next.date &&
      prev.time === next.time &&
      prev.place === next.place &&
      String(prev.owner_id || "") === String(next.owner_id || "");
    if (!same) {
      try {
        localStorage.setItem(ACTIVE_BIRTH_KEY, JSON.stringify(next));
      } catch (err) {
        /* keep the choice for this page view */
      }
      global.dispatchEvent(new CustomEvent("saptarishi-active-birth-changed", { detail: next }));
    }
    refreshBirthChangeWhen(next);
    return next;
  }

  function clearActiveBirth() {
    try {
      localStorage.removeItem(ACTIVE_BIRTH_KEY);
    } catch (err) {
      /* storage may be blocked */
    }
    refreshBirthChangeWhen(null);
    global.dispatchEvent(new CustomEvent("saptarishi-active-birth-changed", { detail: null }));
  }

  function applyActiveBirthToForm(form) {
    const birth = getActiveBirth();
    if (!form || !birth || !AUTH || typeof AUTH.applyDefaultBirthToForm !== "function") return false;
    const applied = AUTH.applyDefaultBirthToForm(
      {
        placePreset: form.querySelector("#place-preset, .compare-place-preset"),
        placeCustom: form.querySelector("#place-custom, .compare-place-custom"),
        customWrap: form.querySelector("#custom-place-wrap, .compare-custom-place-wrap"),
        birthDate: form.querySelector("#birth-date, .compare-birth-date"),
        birthTime: form.querySelector("#birth-time, .compare-birth-time"),
        birthName: form.querySelector("#birth-name, .compare-birth-name"),
        placeCustomValue: AC.PLACE_CUSTOM_VALUE
      },
      birth
    );
    refreshBirthChooserDisplays(form);
    return Boolean(applied);
  }

  function createActiveBirthTag() {
    const tag = document.createElement("span");
    tag.className = "birth-open-list__active";
    tag.setAttribute("data-i18n", "form.active");
    tag.textContent = t("form.active");
    return tag;
  }

  /**
   * Admin: a birth the user tried to open and was refused for want of money, not paid since.
   * The tag's tooltip says when they last tried.
   */
  function createDraftBirthTag(view) {
    const tag = document.createElement("span");
    tag.className = "birth-open-list__draft";
    tag.setAttribute("data-i18n", "form.draft");
    tag.textContent = t("form.draft");
    const ms = Date.parse(String(view?.tried_at || ""));
    if (Number.isFinite(ms)) {
      const when = new Date(ms).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
      tag.title = tf("form.draftTried", { when });
    }
    return tag;
  }

  function mountBirthRowActions(row, view, deleteButton) {
    if (!row) return false;
    const actions = document.createElement("span");
    actions.className = "birth-open-list__actions";
    if (view?.draft) {
      row.classList.add("birth-open-list__row--draft");
      actions.appendChild(createDraftBirthTag(view));
    }
    if (isActiveBirth(view)) actions.appendChild(createActiveBirthTag());
    if (deleteButton) actions.appendChild(deleteButton);
    if (!actions.childNodes.length) return false;
    row.appendChild(actions);
    return true;
  }

  /**
   * Put birth rows into the Open birth details list. For an admin the rows are grouped
   * under every account name with its birth count in brackets; an account with no birth
   * shows just its name. ``entries`` is ``[{ view, row }]`` in list order.
   */
  function appendBirthRows(list, entries, query) {
    if (!list) return;
    const items = Array.isArray(entries) ? entries : [];
    const accounts = AUTH && typeof AUTH.getOpenBirthAccounts === "function" ? AUTH.getOpenBirthAccounts() : null;
    if (!accounts) {
      items.forEach((entry) => list.appendChild(entry.row));
      return;
    }
    const byOwner = new Map();
    items.forEach((entry) => {
      const owner = String(entry.view?.owner_id || "").trim();
      if (!byOwner.has(owner)) byOwner.set(owner, []);
      byOwner.get(owner).push(entry.row);
    });
    const known = new Set(accounts.map((acc) => acc.id));
    const others = [...byOwner.keys()].filter((owner) => !known.has(owner));
    const groups = accounts.map((acc) => ({ acc, rows: byOwner.get(acc.id) || [] }));
    others.forEach((owner) => groups.push({ acc: { id: owner, name: owner || "—", email: "", birth_count: 0 }, rows: byOwner.get(owner) }));
    const q = String(query || "").trim().toLowerCase();
    groups.forEach(({ acc, rows }) => {
      if (q && !rows.length && ![acc.name, acc.email].join(" ").toLowerCase().includes(q)) return;
      const group = document.createElement("div");
      group.className = "birth-open-group";
      group.setAttribute("role", "group");
      const drafts = Number(acc.draft_count) || 0;
      if (!acc.birth_count && !drafts) group.classList.add("birth-open-group--none");
      const head = document.createElement("div");
      head.className = "birth-open-group__head";
      const name = document.createElement("span");
      name.className = "birth-open-group__name";
      name.textContent = acc.name || acc.email || "—";
      const count = document.createElement("span");
      count.className = "birth-open-group__count";
      count.textContent = `(${acc.birth_count})`;
      head.append(name, " ", count);
      let label = `${name.textContent} (${acc.birth_count})`;
      if (drafts) {
        const draftCount = document.createElement("span");
        draftCount.className = "birth-open-group__drafts";
        draftCount.textContent = tf("form.draftCount", { count: drafts });
        head.append(" ", draftCount);
        label += `, ${draftCount.textContent}`;
      }
      group.setAttribute("aria-label", label);
      group.appendChild(head);
      rows.forEach((row) => group.appendChild(row));
      list.appendChild(group);
    });
  }

  const BIRTH_ENTRY_SELECTOR = ".kundali-tabs, #birth-form, #remedy-form, #future-form";
  let birthAuthPrompt = null;
  let birthAuthDialogOffered = false;
  let birthAuthStartTab = "register";

  function isSignedIn() {
    return Boolean(AUTH && typeof AUTH.getToken === "function" && AUTH.getToken());
  }

  function hasBirthDetailsPage() {
    return Boolean(document.querySelector("#birth-form, #remedy-form, #future-form"));
  }

  function shouldOfferBirthAuthDialog() {
    if (!isNativeAppShell()) return true;
    const ios =
      document.documentElement.classList.contains("saptarishi-native-ios") ||
      /iPhone|iPad|iPod/i.test(navigator.userAgent || "");
    if (ios) return true;
    const path = window.location.pathname.toLowerCase();
    const query = new URLSearchParams(window.location.search);
    if (path.includes("future")) return true;
    if (query.get("mode") === "new" || query.get("compare") === "1") return true;
    return false;
  }

  function openBirthAuth(tab) {
    if (isSignedIn()) return Promise.resolve(true);
    if (birthAuthPrompt) return birthAuthPrompt;
    if (!AUTH || typeof AUTH.ensureAuth !== "function") return Promise.resolve(false);
    const gate = document.getElementById("birth-auth-gate");
    if (gate) gate.hidden = true;
    birthAuthDialogOffered = true;
    birthAuthPrompt = AUTH.ensureAuth({
      tab: tab === "login" ? "login" : "register",
      required: true,
      message: t("auth.birthFirst")
    }).finally(() => {
      birthAuthPrompt = null;
      syncBirthAuthGate();
    });
    return birthAuthPrompt;
  }

  function ensureBirthAuthGate() {
    if (!hasBirthDetailsPage()) return null;
    let gate = document.getElementById("birth-auth-gate");
    if (gate) return gate;
    const anchor = document.querySelector(BIRTH_ENTRY_SELECTOR);
    gate = document.createElement("section");
    gate.id = "birth-auth-gate";
    gate.className = "birth-auth-gate";
    gate.hidden = true;
    gate.innerHTML = `
      <p class="birth-auth-gate__lead" data-i18n="auth.birthFirst">Register or sign in before entering birth details.</p>
      <div class="birth-auth-gate__actions">
        <button type="button" id="birth-auth-register" class="birth-auth-gate__register" data-i18n="header.register">Register</button>
        <button type="button" id="birth-auth-login" class="birth-auth-gate__login" data-i18n="header.login">Login</button>
      </div>
    `;
    if (anchor && anchor.parentElement) anchor.parentElement.insertBefore(gate, anchor);
    else document.getElementById("saptarishi")?.prepend(gate);
    gate.querySelector("#birth-auth-register")?.addEventListener("click", () => {
      openBirthAuth("register");
    });
    gate.querySelector("#birth-auth-login")?.addEventListener("click", () => {
      openBirthAuth("login");
    });
    if (global.SaptarishiI18n) global.SaptarishiI18n.apply(gate);
    return gate;
  }

  function syncBirthAuthGate() {
    if (!hasBirthDetailsPage()) return;
    const gate = ensureBirthAuthGate();
    if (isSignedIn()) {
      birthAuthDialogOffered = false;
      if (gate) gate.hidden = true;
      const resultsOpen = document.querySelector(".birth-change-nav:not([hidden])");
      if (resultsOpen) return;
      document.querySelectorAll("[data-birth-auth-locked='1']").forEach((el) => {
        el.hidden = false;
        delete el.dataset.birthAuthLocked;
      });
      return;
    }
    document.querySelectorAll(BIRTH_ENTRY_SELECTOR).forEach((el) => {
      el.dataset.birthAuthLocked = "1";
      el.hidden = true;
    });
    const modalOpen =
      document.body.classList.contains("auth-modal-open") || Boolean(birthAuthPrompt);
    if (shouldOfferBirthAuthDialog() && !birthAuthDialogOffered && !modalOpen) {
      if (gate) gate.hidden = true;
      openBirthAuth(birthAuthStartTab);
      return;
    }
    if (gate) gate.hidden = modalOpen || !shouldOfferBirthAuthDialog();
  }

  function setBirthEntryHidden(hidden) {
    document.querySelectorAll(BIRTH_ENTRY_SELECTOR).forEach((el) => {
      el.hidden = hidden;
    });
    document.querySelectorAll(".birth-change-nav").forEach((el) => {
      el.hidden = !hidden;
    });
    refreshBirthChangeWhen();
    if (hidden) {
      const compare = document.getElementById("kundali-compare-panel");
      if (compare) compare.hidden = true;
      closeBirthPicker();
      closeBirthPlacePicker();
      return;
    }
    const results = document.getElementById("results");
    if (results) results.hidden = true;
    const status = document.getElementById("status");
    if (status) {
      status.hidden = true;
      status.textContent = "";
    }
    const lord = document.getElementById("lord-comparison-section");
    if (lord) lord.hidden = true;
    window.scrollTo(0, 0);
    if (!hidden) syncBirthAuthGate();
  }

  function hookBirthChooserRefresh() {
    if (!AUTH || typeof AUTH.applyDefaultBirthToForm !== "function") return;
    if (AUTH.applyDefaultBirthToForm.__birthChooserHooked) return;
    const original = AUTH.applyDefaultBirthToForm.bind(AUTH);
    function hookedApplyDefaultBirthToForm(elements, defaultBirth) {
      const result = original(elements, defaultBirth);
      const place = String(defaultBirth && defaultBirth.place || "").trim();
      const hit = matchPlaceHierarchy(place);
      if (hit && hit.district && elements && elements.placePreset) {
        const formatted = formatHierarchyPlace(hit.country, hit.state, hit.district);
        ensureSelectOption(elements.placePreset, formatted, formatted);
        if (elements.placeCustom) elements.placeCustom.value = "";
        if (elements.customWrap) elements.customWrap.hidden = true;
      }
      refreshBirthChooserDisplays();
      return result;
    }
    hookedApplyDefaultBirthToForm.__birthChooserHooked = true;
    AUTH.applyDefaultBirthToForm = hookedApplyDefaultBirthToForm;
  }

  function initializeCommonLayout() {
    if (isLoginPage) {
      window.location.replace(`${navHref("kundali.html")}?auth=login`);
      return;
    }

    mountLayout(AUTH ? AUTH.getUser() : null, null, AUTH ? AUTH.getUsage() : null);
    fillPlacePresetSelects();
    applyFormFieldLimits();
    enhanceBirthChooser(document.getElementById("birth-form"));
    enhanceBirthChooser(document.getElementById("remedy-form"));
    enhanceBirthChooser(document.getElementById("auspicious-form"));
    enhanceBirthChooser(document.getElementById("future-form"));
    const authTab = extractAuthTabFromQuery();
    if (authTab) birthAuthStartTab = authTab;
    syncBirthAuthGate();
    document.addEventListener(
      "pointerdown",
      (event) => {
        if (isSignedIn() || !hasBirthDetailsPage()) return;
        const target = event.target && event.target.closest ? event.target : null;
        if (!target || !target.closest(BIRTH_ENTRY_SELECTOR)) return;
        event.preventDefault();
        event.stopPropagation();
        syncBirthAuthGate();
        openBirthAuth("register");
      },
      true
    );
    document.querySelectorAll(".birth-change-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        setBirthEntryHidden(false);
        const openTab = document.querySelector("#tab-open-kundali, #tab-open-birth");
        if (openTab && openTab.getAttribute("aria-selected") !== "true") openTab.click();
      });
    });
    loadIndiaPlaces()
      .then(() => refreshBirthChooserDisplays())
      .catch(() => {});
    hookBirthChooserRefresh();
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      closeBirthPicker();
      closeBirthPlacePicker();
    });
    fillPrivacyPageFromConstants();
    recordPageView();
    keepAppLinksInWebView();

    global.addEventListener("saptarishi-auth-changed", (event) => {
      if (!AUTH) return;
      const detail = event.detail || {};
      updateHeaderAuth(
        document.querySelector(".site-header"),
        "user" in detail ? detail.user : undefined,
        "usage" in detail ? detail.usage : undefined
      );
      syncBirthAuthGate();
    });

    if (authTab && MODAL && !hasBirthDetailsPage()) {
      MODAL.open({ tab: authTab, required: false });
    }

    refreshAuthState().catch(() => {
      /* keep header visible with cached session */
    });

    if (global.SaptarishiI18n) global.SaptarishiI18n.apply(document);

    global.addEventListener("saptarishi-lang-change", () => {
      const header = document.querySelector(".site-header");
      updateHeaderAuth(header);
      const menuBtn = header && header.querySelector("#site-menu-btn");
      if (menuBtn) {
        const open = header.classList.contains("site-header--menu-open");
        menuBtn.setAttribute("data-i18n-aria", open ? "menu.close" : "menu.open");
        menuBtn.setAttribute("aria-label", open ? t("menu.close") : t("menu.open"));
      }
      fillPlacePresetSelects(document);
      refreshBirthChooserDisplays();
      refreshBirthChangeWhen();
      updateFooterViews();
      const rateLabel = document.getElementById("site-astrologer-rate-label");
      if (rateLabel && rateLabel.dataset.rate) {
        rateLabel.textContent = tf("footer.rateNamed", {
          name: rateLabel.dataset.astroName || "",
          rate: rateLabel.dataset.rate
        });
      }
    });
  }

  /** Build the page, then show it (base.js keeps it hidden until here). */
  function startCommonLayout() {
    try {
      initializeCommonLayout();
    } finally {
      document.documentElement.classList.remove("page-booting");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startCommonLayout);
  } else {
    startCommonLayout();
  }

  /**
   * Wrap a submit/click handler so repeat user clicks are ignored until the
   * running request finishes. Submits fired from code (saved-birth replay,
   * auto-run) are not trusted events and always go through.
   */
  function singleFlightSubmit(handler) {
    let running = 0;
    return async function guardedSubmit(event) {
      if (running && event && event.isTrusted) {
        event.preventDefault();
        return undefined;
      }
      const target = event && event.currentTarget;
      const owner = target instanceof HTMLFormElement ? target : (target && target.form) || null;
      const buttons = owner
        ? Array.from(owner.querySelectorAll('button[type="submit"]')).filter((btn) => !btn.disabled)
        : [];
      running += 1;
      buttons.forEach((btn) => {
        btn.disabled = true;
        btn.setAttribute("aria-busy", "true");
      });
      try {
        return await handler.call(this, event);
      } finally {
        running -= 1;
        buttons.forEach((btn) => {
          btn.disabled = false;
          btn.removeAttribute("aria-busy");
        });
      }
    };
  }

  global.SaptarishiCommonUtils = {
    singleFlightSubmit,
    isNativeAppShell,
    isLocalDevUiHost,
    getApiOrigin,
    formatIndiaPhoneDisplay,
    indiaPhoneDigits,
    indiaMobileLocalDigits,
    readPhoneField,
    writePhoneField,
    closePhoneMenus,
    validateLoginInput,
    validateRegisterInput,
    validateForgotPasswordInput,
    validateProfileInput,
    validatePersonName,
    validateMobileNumber,
    validateEmailAddress,
    validatePasswordValue,
    validatePasswordChangeInput,
    validateBirthDetailsInput,
    validateBirthPlaceValue,
    setStatusMessage,
    startStatusLoading,
    removePerIpText,
    formatApiLoadError,
    parseApiJsonResponse,
    getPlaceFromPresetOrCustom,
    syncCustomPlaceVisibility,
    placePresetOptions,
    fillPlacePresetSelects,
    applyFormFieldLimits,
    enhancePasswordVisibility,
    contactPhone,
    contactEmail,
    unlimitedAccessDurationLabel,
    paidPlanNote,
    privacyPolicyHref,
    refreshBirthChooserDisplays,
    enhanceBirthChooser,
    setBirthEntryHidden,
    syncBirthAuthGate,
    getActiveBirth,
    setActiveBirth,
    clearActiveBirth,
    isActiveBirth,
    applyActiveBirthToForm,
    refreshBirthChangeWhen,
    mountBirthRowActions,
    appendBirthRows
  };
})(window);

