// Copyright © 2018-2026 Raviramamangalam Group Pvt Ltd. All rights reserved.

/** Shared UI constants (keep in sync with backend/utils/constant.py where applicable). */
const _DEPLOY_PREFIX =
  typeof window !== "undefined" && window.SAPTARISHI_DEPLOY_PREFIX != null
    ? window.SAPTARISHI_DEPLOY_PREFIX
    : "";

/** Repo-root deploy (Cloudflare /html/…) vs files nested under /frontend/ (Docker, GitHub Pages). */
const _staticRoot = function () {
  const path = typeof location !== "undefined" ? String(location.pathname || "/") : "/";
  const front = path.indexOf("/frontend/");
  if (front >= 0) return path.slice(0, front) + "/frontend";
  const html = path.indexOf("/html/");
  if (html >= 0) return path.slice(0, html);
  const mobile = path.indexOf("/mobile/");
  if (mobile >= 0) return path.slice(0, mobile);
  return String(_DEPLOY_PREFIX || "") + "/frontend";
}

/** Short address (/kundali), or the page file on the support page under /frontend/mobile/ (GitHub Pages has no short ones). */
const _pagePath = function (page) {
  const path = typeof location !== "undefined" ? String(location.pathname || "/") : "/";
  return path.includes("/frontend/mobile/") ? `${_staticRoot()}/html/${page}.html` : `${_DEPLOY_PREFIX}/${page}`;
};

const SAPTARISHI_CONSTANTS = {
  // --- Runtime / deploy ---
  /** Empty on subdomain/Docker; "/saptarishi" on GitHub Pages subdirectory deploy. */
  DEPLOY_PREFIX: _DEPLOY_PREFIX,
  FLASK_PORT: 8081,
  /** Document base for relative assets when the browser shows /kundali, /auspicious, etc. */
  HTML_BASE: _staticRoot() + "/html/",
  /** Production API (Render). Local UI uses localhost:8081 instead. */
  PRODUCTION_API_ORIGIN: "https://saptarishiapi.ranjanravi.com",
  /** Public site (privacy, emails, native app). */
  SITE_NAME: "Saptarishi",
  SITE_ORIGIN: "https://saptarishi.raviramamangalam.com",
  OPERATOR_NAME: "Raviramamangalam Group Pvt Ltd",
  /** Public / app contact. Change these; support and phone aliases follow below. */
  CONTACT_EMAIL: "support@raviramamangalam.com",
  CONTACT_PHONE: "9189336655",
  PRIVACY_LAST_UPDATED: "22 December 2026",
  CHILDREN_PRIVACY_MIN_AGE: 13,

  /** Birth-form place dropdown (kundali, remedy, auspicious, compare). */
  BIRTH_PLACE_PRESETS: [
    "New Delhi, India",
    "Mumbai, India",
    "Kolkata, India",
    "Bengaluru, India",
    "Patna, India",
    "Motihari, India"
  ],
  /** Country/state/district list for the birth-place wheels. */
  PLACES_DATA_PATH: _staticRoot() + "/public_data/places.json",
  PLACES_DATA_VERSION: "3",
  PLACE_OTHER_VALUE: "__other__",

  /** Form limits (keep in sync with backend/utils/constant.py). */
  MAX_NAME_LENGTH: 120,
  MAX_EMAIL_LENGTH: 240,
  MAX_LIFE_EVENTS_LENGTH: 2000,
  LIFE_EVENTS_FIELD_KEY: "Give 3 major life events with dates",
  LIFE_EVENTS_LABEL: "Give 3 major life events with dates",
  MIN_PASSWORD_LENGTH: 4,
  EMAIL_PLACEHOLDER: "you@example.com",
  MOBILE_PLACEHOLDER: "e.g. 9876543210",
  NAME_PLACEHOLDER: "Enter Name",
  FULL_NAME_PLACEHOLDER: "Your full name",
  PLACE_CUSTOM_PLACEHOLDER: "Type city and country.",
  LIFE_EVENTS_PLACEHOLDER:
    "Give 3 major life events with dates (Month/Year or at least Year) for Birth time verification.\n1.\n2.\n3.\n\nExample:\nSep 2000 - moved into new city, new home\nJul 2006 - First job - Software coder\nFeb 2009 - Marriage - Arranged",

  KUNDALI_COMPARE_MIN_BIRTHS: 2,
  KUNDALI_COMPARE_MAX_BIRTHS: 5,
  COUPON_CODE_MIN_LENGTH: 4,
  COUPON_CODE_MAX_LENGTH: 32,
  WALLET_COUPON_PREFIX_BY_AMOUNT: {
    51: "WL51",
    500: "WL50",
    1899: "WL18"
  },

  // --- Frontend routes ---
  PAGE_FILE_TO_PATH: {
    "kundali.html": _pagePath("kundali"),
    "auspicious.html": _pagePath("auspicious"),
    "future.html": _pagePath("future"),
    "remedy.html": _pagePath("remedy"),
    "profile.html": _pagePath("profile"),
    "login.html": _pagePath("login"),
    "privacy.html": _pagePath("privacy")
  },

  // --- API endpoints ---
  DEFAULT_HOUSE_SYSTEM: "W",
  API_KUNDALI_PATH: "/api/kundali",
  API_KUNDALI_COMPARE_PATH: "/api/kundali/compare",
  API_PLANET_TRANSIT_PATH: "/api/planet-transit",
  API_PLACE_PATH: "/api/place",
  API_AUSPICIOUS_PATH: "/api/auspicious",
  API_FUTURE_PATH: "/api/future",
  /** Kundali page Timeline: every Future topic in one call. */
  API_FUTURE_ALL_PATH: "/api/future/all",
  API_ASK_PATH: "/api/ask",
  API_ASK_AREAS_PATH: "/api/ask/areas",
  API_PLANET_DATABASE_PATH: "/api/planet-database?v=4",
  ASK_AI_MAX_QUESTION_LENGTH: 800,
  /** Ask Granth: this much covers ASK_GRANTH_ANSWERS_PER_CHARGE answers found in the books, taken only when found (keep in sync with backend). */
  ASK_GRANTH_ANSWER_CHARGE_INR: 51,
  ASK_GRANTH_ANSWERS_PER_CHARGE: 3,
  /** Free general AI answers, offered only when the books have no answer. */
  ASK_GRANTH_GENERAL_FREE: 5,
  /** Fewer words than this is not a full question. */
  ASK_GRANTH_MIN_QUESTION_WORDS: 4,
  LOGIN_REQUIRED_FOR_CHART_MESSAGE: "Register or sign in to generate a kundali.",
  API_AUTH_REGISTER_PATH: "/api/auth/register",
  API_AUTH_SIGNUP_CODE_PATH: "/api/auth/signup/code",
  API_AUTH_SIGNUP_VERIFY_PATH: "/api/auth/signup/verify",
  API_AUTH_LOGIN_CODE_PATH: "/api/auth/login/code",
  API_AUTH_LOGIN_VERIFY_PATH: "/api/auth/login/verify",
  API_AUTH_LOGIN_PATH: "/api/auth/login",
  API_AUTH_EMAIL_VERIFY_PATH: "/api/auth/email/verify",
  API_AUTH_EMAIL_RESEND_PATH: "/api/auth/email/resend",
  API_AUTH_PROFILE_PATH: "/api/auth/profile",
  API_AUTH_PROFILE_UPDATE_PATH: "/api/auth/profile/update",
  /** Profile page: a code to the new mobile (WhatsApp) or the new email, checked with API_AUTH_SIGNUP_VERIFY_PATH. */
  API_AUTH_PROFILE_CODE_PATH: "/api/auth/profile/code",
  API_AUTH_PASSWORD_UPDATE_PATH: "/api/auth/password/update",
  API_AUTH_PASSWORD_FORGOT_PATH: "/api/auth/password/forgot",
  API_AUTH_ACCOUNT_DELETE_PATH: "/api/auth/account/delete",
  API_AUTH_BIRTH_VIEWS_PATH: "/api/auth/birth-views",
  API_AUTH_BIRTH_VIEWS_DELETE_PATH: "/api/auth/birth-views/delete",
  API_AUTH_LOGOUT_PATH: "/api/auth/logout",
  API_AUTH_ME_PATH: "/api/auth/me",
  API_SITE_VIEW_PATH: "/api/site/view",
  API_USAGE_PATH: "/api/usage",
  API_PREMIUM_INFO_PATH: "/api/premium/info",
  API_PREMIUM_ACTIVATE_PATH: "/api/premium/activate",
  API_WALLET_PATH: "/api/wallet",
  API_DB_USERS_PATH: "/api/db/users",
  API_DB_USER_NOTES_PATH: "/api/db/user-notes",
  API_DB_BIRTH_VIEWS_PATH: "/api/db/birth-views",
  API_DB_WALLET_PATH: "/api/db/wallet",
  API_DB_SEND_COUPON_PATH: "/api/db/send-coupon",
  API_DB_WHATSAPP_PATH: "/api/db/whatsapp",
  USER_TYPE_ENDUSER: "enduser",
  USER_TYPE_ADMIN: "admin",

  // --- Usage / auth headers ---
  GUEST_ID_HEADER: "X-Guest-Id",
  MAX_FREE_QUERIES_PER_USER: 2,
  MAX_FREE_QUERIES_PER_GUEST: 2,
  PLACE_CUSTOM_VALUE: "__custom__",
  MAX_PLACE_QUERY_LENGTH: 240,

  // --- Premium / support ---
  PREMIUM_PACK_AMOUNT_INR: 299,
  PREMIUM_PACK_QUERY_LIMIT: 6,
  PREMIUM_UNLIMITED_AMOUNT_INR: 599,
  PREMIUM_UNLIMITED_MONTHS: 1,
  PREMIUM_AMOUNT_INR: 599,
  /** Per new birth date after the free one: opens its kundali and remedies (keep in sync with backend). */
  BIRTH_CHARGE_INR: 51,
  /** Legacy alias for BIRTH_CHARGE_INR. */
  QUERY_CHARGE_INR: 51,
  /** Every logged-in user: the first N birth dates open free, whatever the wallet balance. */
  FREE_BIRTHS_PER_USER: 1,
  SUPPORT_WHATSAPP_MESSAGE: "Hi, I need support with Saptarishi.",
  SUPPORT_EMAIL_SUBJECT: "Saptarishi support",
  SUPPORT_EMAIL_BODY: "Hi,\n\nI need help with Saptarishi.\n\n",
  PREMIUM_SCANNER_IMAGE: _staticRoot() + "/images/RaviRanjanScanner.png",

  // --- Wallet / astrologer (defaults; live values from data.json via GET /api/wallet) ---
  ASTROLOGER_NAME: "Ravi Ranjan",
  ASTROLOGER_CALL_RATE_INR_PER_MIN: 21,
  ASTROLOGER_ASK_RATE_INR_PER_MIN: 21,
  ASTROLOGER_MIN_BALANCE_INR: 21,
  /** Add money choices. ₹599 also turns on the Unlimited plan (same as PREMIUM_UNLIMITED_AMOUNT_INR). */
  WALLET_TOPUP_DEFAULTS: [
    { id: "wallet_51", amount_inr: 51, credit_inr: 51, detail_key: "wallet.plan51", detail: "1 kundali, new birth" },
    {
      id: "upi_unlimited",
      amount_inr: 599,
      credit_inr: 599,
      detail_key: "wallet.planUnlimited",
      detail: "Unlimited",
      buy_unlimited: true
    }
  ],
  /** UPI payee for Pay. Money is added on the Pay tap until a payment gateway is in (keep limits in sync with backend). */
  WALLET_UPI_ID: "8184046618@ybl",
  WALLET_UPI_NAME: "RAVI RANJAN",
  WALLET_UPI_NOTE: "Saptarishi wallet",
  WALLET_UPI_MIN_INR: 1,
  WALLET_UPI_MAX_INR: 10000,
  WALLET_UPI_APPS: [
    { id: "gpay", name: "Google Pay", icon: _staticRoot() + "/images/upi/gpay.svg" },
    { id: "phonepe", name: "PhonePe", icon: _staticRoot() + "/images/upi/phonepe.svg" },
    { id: "paytm", name: "Paytm", icon: _staticRoot() + "/images/upi/paytm.svg" },
    { id: "upi", name: "Other UPI app", name_key: "wallet.otherApp", icon: _staticRoot() + "/images/upi/upi.svg" }
  ],

  // --- UI messages / display ---
  AUSPICIOUS_READY_STATUS_MESSAGE: "",
  /** Inclusive max span for From→To on auspicious scan (keep in sync with backend). */
  AUSPICIOUS_MAX_RANGE_DAYS: 365 * 2,
  /** Fixed shade for Status In Rashi / Nakshatra cells (not tied to planet strength %). */
  PLANET_STATUS_COLOR_INTENSITY: 0.72,

  /**
   * ``color_codes.column_name`` (display) → planets-table / UI key.
   * Keep in sync with backend/utils/constant.py COLOR_CODE_COLUMN_NAME_TO_KEY.
   */
  COLOR_CODE_COLUMN_NAME_TO_KEY: {
    planet_symbol_in_birth_chart: "planet_symbol_in_birth_chart",
    "planet strength": "strength",
    "mahadasha on age": "dasha_age",
    "rashi status": "planet_status_in_rashi",
    "nakshatra status": "planet_status_in_nakshatra",
    "nakshatra navatara": "navatara",
    karakwaqt: "karakwaqt",
    "malefic 6/8/12": "is_planet_in_6_8_12_house",
    "lagna lord enemy": "is_planet_lagna_lord_enemy",
    "death degree": "is_planet_at_death_degree",
    "lord comparison": "lord_comparison"
  },

  // --- Astrology reference data ---
  /** Sign order for number 1–12 (sync with backend/utils/constant.py RASHI_IN_ENG). */
  RASHI_IN_EN: [
    "aries",
    "taurus",
    "gemini",
    "cancer",
    "leo",
    "virgo",
    "libra",
    "scorpio",
    "sagittarius",
    "capricorn",
    "aquarius",
    "pisces"
  ],
  RASHI_IN_SANSKRIT: [
    "mesha",
    "vrishabha",
    "mithuna",
    "karka",
    "simha",
    "kanya",
    "tula",
    "vrishchika",
    "dhanu",
    "makara",
    "kumbha",
    "meena"
  ],
  /** Sign lord per rashi index (sync with backend/utils/constant.py RASHI_SIGN_LORD_IN_ENG). */
  RASHI_SIGN_LORD_IN_EN: [
    "mars",
    "venus",
    "mercury",
    "moon",
    "sun",
    "mercury",
    "venus",
    "mars",
    "jupiter",
    "saturn",
    "saturn",
    "jupiter"
  ],
  /** Chart labels from output JSON ``planets[].name`` (keep in sync with backend/utils/constant.py). */
  PLANET_SHORT: {
    sun: "Su",
    moon: "Mo",
    mars: "Ma",
    mercury: "Me",
    jupiter: "Ju",
    venus: "Ve",
    saturn: "Sa",
    rahu: "Ra",
    ketu: "Ke"
  },
  /** North Indian layout: houses 1–12 anticlockwise — sync with backend/utils/constant.py */
  NORTH_INDIAN_HOUSE_REGIONS: [
    [1, "", 50, 14],
    [2, "", 26, 12],
    [3, "", 12, 27],
    [4, "", 12, 54],
    [5, "", 12, 72],
    [6, "", 30, 88],
    [7, "", 50, 88],
    [8, "", 70, 88],
    [9, "", 88, 72],
    [10, "", 88, 54],
    [11, "", 88, 27],
    [12, "", 74, 12]
  ],
  /** Display order for planet abbreviations in each house cell */
  PLANET_DISPLAY_ORDER: ["sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn", "rahu", "ketu"],
  /** Vimshottari order for ``aspected_by`` column (sync with backend/utils/constant.py). */
  VIMSHOTTARI_PLANET_ORDER: [
    "ketu",
    "venus",
    "sun",
    "moon",
    "mars",
    "rahu",
    "jupiter",
    "saturn",
    "mercury"
  ],

  // --- Remedy page tables ---
  /** Planet Remedy table columns (sync with data.json planets[].remedy keys). */
  PLANET_REMEDY_COLUMNS: [
    { key: "planet", header: "Planet" },
    { key: "whom_to_worship", header: "Whom to worship" },
    { key: "day_to_fast", header: "Day to fast" },
    { key: "mantra_to_chant", header: "Mantra to chant" },
    { key: "number_of_count_to_chant", header: "Chant count" },
    { key: "how_to_do_mantra_chant", header: "How to chant" },
    { key: "things_to_donate", header: "Things to donate" },
    { key: "whom_to_respect_most", header: "Whom to respect most" },
    { key: "feed_to_animal", header: "Feed to animal" },
    { key: "what_to_wear_in_finger", header: "Gem" }
  ],
  /** Nakshatra remedy detail table headers (nava-tara panel). */
  REMEDY_NAKSHATRA_TABLE_HEADERS: [
    "Nakshatra",
    "Navatara",
    "Symbol",
    "Ruling Planet",
    "Deity",
    "Tree",
    "Directions",
    "Lunar Month",
    "Tithi",
    "Remedy",
    "Mantra",
    "Animal",
    "Colors",
    "Number",
    "Day",
    "Time"
  ],

  // --- Navatara rendering ---
  NAVATARA_INTENSITY: {
    "ati-maitri": 1,
    janma: 1,
    sadhaka: 0.85,
    sampat: 0.75,
    kshema: 0.7,
    maitri: 0.5,
    vipat: 0.75,
    pratyari: 0.65,
    vadha: 1
  }
};

SAPTARISHI_CONSTANTS.PREMIUM_CONTACT_PHONE = SAPTARISHI_CONSTANTS.CONTACT_PHONE;
SAPTARISHI_CONSTANTS.SUPPORT_EMAIL = SAPTARISHI_CONSTANTS.CONTACT_EMAIL;

/** Expose for scripts that read from window (e.g. common.js nav links). */
window.SAPTARISHI_CONSTANTS = SAPTARISHI_CONSTANTS;

