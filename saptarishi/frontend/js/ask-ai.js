// Copyright © 2018-2026 Raviramamangalam Group Pvt Ltd. All rights reserved.
/**
 * Corner Ask Granth chat widget — logged-in users only.
 *
 * The user needs a kundali, then picks one of the 12 houses (life areas), then asks one full
 * question. POSTs to Flask /api/ask, which answers from the astrology books for that house
 * (₹51 for 3 answers, only when found). When the books have no answer, the user can choose a
 * free general AI answer (5 in all); after that Guru ji's WhatsApp is offered.
 */
(function askAiWidget(global) {
  const AC = typeof SAPTARISHI_CONSTANTS !== "undefined" ? SAPTARISHI_CONSTANTS : null;
  if (!AC) return;

  const AUTH = global.SaptarishiAuth;
  const UTILS = global.SaptarishiCommonUtils;
  const MAX_Q = Number(AC.ASK_AI_MAX_QUESTION_LENGTH) || 800;
  const MIN_WORDS = Number(AC.ASK_GRANTH_MIN_QUESTION_WORDS) || 4;
  const AREAS_PATH = AC.API_ASK_AREAS_PATH || "/api/ask/areas";

  /** What the box is set to: the chosen houses, and a topic name when opened from a life area. */
  const area = { houses: [], topic: "" };
  let areaTitles = null;
  let areaTitlesLoading = null;

  function activeBirthName() {
    const birth =
      UTILS && typeof UTILS.getActiveBirth === "function" ? UTILS.getActiveBirth() : null;
    return String((birth && birth.name) || "").trim();
  }

  function currentLang() {
    const I18N = global.SaptarishiI18n;
    return I18N && typeof I18N.getLang === "function" && I18N.getLang() === "hi" ? "hi" : "en";
  }

  function askText(key, vars, fallback) {
    const I18N = global.SaptarishiI18n;
    if (I18N && typeof I18N.tf === "function") {
      const text = I18N.tf(key, vars);
      if (text && text !== key) return text;
    }
    if (!vars) return fallback;
    return String(fallback).replace(/\{(\w+)\}/g, (m, name) => (name in vars ? String(vars[name]) : m));
  }

  function charge() {
    return Number(AC.ASK_GRANTH_ANSWER_CHARGE_INR) || 51;
  }

  /** How many book answers one charge covers. */
  function answersPerCharge() {
    return Number(AC.ASK_GRANTH_ANSWERS_PER_CHARGE) || 3;
  }

  function isLoggedIn() {
    return Boolean(AUTH && AUTH.getToken && AUTH.getToken());
  }

  function apiOrigin() {
    if (UTILS && typeof UTILS.getApiOrigin === "function") {
      return UTILS.getApiOrigin(AC);
    }
    if (AUTH && typeof AUTH.apiOrigin === "function") {
      return AUTH.apiOrigin();
    }
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1" || window.location.protocol === "file:") {
      return `http://localhost:${AC.FLASK_PORT}`;
    }
    return String(AC.PRODUCTION_API_ORIGIN).replace(/\/$/, "");
  }

  const ASK_AI_MOBILE_CSS_ID = "ask-ai-mobile-css";

  function ensureMobileAskAiCss() {
    if (document.getElementById(ASK_AI_MOBILE_CSS_ID)) return;
    const style = document.createElement("style");
    style.id = ASK_AI_MOBILE_CSS_ID;
    style.textContent = `
      @media (max-width: 720px) {
        .ask-ai.ask-ai--open {
          position: fixed !important;
          top: var(--ask-ai-vv-top, 0px) !important;
          left: 0 !important;
          right: 0 !important;
          bottom: auto !important;
          width: 100% !important;
          height: var(--ask-ai-vv-height, 100dvh) !important;
          max-height: none !important;
          display: flex !important;
          flex-direction: column !important;
          z-index: 1300 !important;
          background: var(--color-bg-page, #fffdf8) !important;
        }
        .ask-ai.ask-ai--open .ask-ai__panel {
          flex: 1 1 auto !important;
          display: grid !important;
          grid-template-rows: auto minmax(0, 1fr) auto !important;
          width: 100% !important;
          height: 100% !important;
          min-height: 0 !important;
          max-height: none !important;
          border: 0 !important;
          border-radius: 0 !important;
          box-shadow: none !important;
        }
        .ask-ai.ask-ai--open .ask-ai__log {
          min-height: 0 !important;
          height: auto !important;
          overflow-x: hidden !important;
          overflow-y: scroll !important;
          -webkit-overflow-scrolling: touch !important;
          overscroll-behavior: contain !important;
          touch-action: pan-y !important;
        }
        .ask-ai.ask-ai--open .ask-ai__form {
          flex-shrink: 0 !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function scrollLogToEnd(log) {
    if (!log) return;
    const pin = () => {
      log.scrollTop = Math.max(0, log.scrollHeight - log.clientHeight);
    };
    pin();
    requestAnimationFrame(pin);
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null && text !== "") node.textContent = text;
    return node;
  }

  /** Answers are plain text: drop markdown marks (**bold**, # headings) the model may add. */
  function plainAnswer(text) {
    return String(text || "")
      .replace(/\*\*(.+?)\*\*/g, "$1")
      .replace(/__(.+?)__/g, "$1")
      .replace(/^#{1,6}\s+/gm, "")
      .trim();
  }

  function appendBubble(log, role, text) {
    const row = el("div", `ask-ai__bubble ask-ai__bubble--${role}`, text);
    log.appendChild(row);
    scrollLogToEnd(log);
    return row;
  }

  function actionButton(label, onClick, solid) {
    const btn = el("button", `ask-ai__action${solid ? " ask-ai__action--solid" : ""}`, label);
    btn.type = "button";
    btn.addEventListener("click", onClick);
    return btn;
  }

  /** Buttons in a bubble work once: after a tap they all switch off. */
  function disableActions(bubble) {
    bubble.querySelectorAll("button, a.ask-ai__action").forEach((node) => {
      node.disabled = true;
      node.classList.add("ask-ai__action--used");
    });
  }

  function getCurrentBirthDetails() {
    const page = window.SaptarishiKundaliPage;
    if (page && typeof page.getMainBirthInput === "function") {
      const input = page.getMainBirthInput();
      if (input && input.date && input.time && input.place) return input;
    }
    if (AUTH && typeof AUTH.getDefaultBirth === "function") {
      const birth = AUTH.getDefaultBirth() || null;
      if (birth && birth.date && birth.time && birth.place) return birth;
    }
    return null;
  }

  /* ---- Area (house) titles ---- */

  function loadAreaTitles() {
    if (areaTitles) return Promise.resolve(areaTitles);
    if (areaTitlesLoading) return areaTitlesLoading;
    const request =
      AUTH && typeof AUTH.apiFetch === "function"
        ? AUTH.apiFetch(AREAS_PATH)
        : fetch(`${apiOrigin()}${AREAS_PATH}`).then((res) => res.json());
    areaTitlesLoading = request
      .then((data) => {
        const list = Array.isArray(data && data.houses) ? data.houses : [];
        if (!list.length) throw new Error("no houses");
        areaTitles = list;
        return list;
      })
      .finally(() => {
        areaTitlesLoading = null;
      });
    return areaTitlesLoading;
  }

  function houseTitle(house) {
    const entry = (areaTitles || []).find((item) => Number(item.house) === Number(house));
    if (!entry) return "";
    return String((currentLang() === "hi" && entry.title_hi) || entry.title || "");
  }

  function houseLabel(house, title) {
    const name = title || houseTitle(house);
    return name ? `${house} · ${name}` : askText("askAi.houseN", { house }, "House {house}");
  }

  function areaLabel() {
    if (!area.houses.length) return "";
    if (area.topic) {
      const houses = area.houses.join(", ");
      return `${area.topic} (${askText("askAi.housesN", { houses }, "House {houses}")})`;
    }
    return area.houses.map((house) => houseLabel(house)).join(", ");
  }

  /* ---- Talking to the API ---- */

  /**
   * A book question with live progress: the server answers with one JSON object per line,
   * ``progress`` steps and then the ``result``. Errors before the search come back as plain JSON.
   */
  async function postAskStream(payload, onStep) {
    const headers = { "Content-Type": "application/json" };
    const token = AUTH && AUTH.getToken ? AUTH.getToken() : "";
    if (token) headers.Authorization = `Bearer ${token}`;
    try {
      const guest = localStorage.getItem("saptarishi_guest_id");
      if (guest && AC.GUEST_ID_HEADER) headers[AC.GUEST_ID_HEADER] = guest;
    } catch (_) {}
    let res;
    try {
      res = await fetch(`${apiOrigin()}${AC.API_ASK_PATH}`, {
        method: "POST",
        headers,
        body: JSON.stringify({ ...payload, stream: true }),
      });
    } catch (_) {
      throw new Error(askText("askAi.unreachable", null, "Could not reach Ask Granth. Please try again."));
    }
    const type = String(res.headers.get("Content-Type") || "");
    if (!type.includes("ndjson")) {
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const err = new Error(data.error || `HTTP ${res.status}`);
        err.status = res.status;
        err.payload = data;
        throw err;
      }
      return data;
    }
    let result = null;
    const take = (line) => {
      if (!line.trim()) return;
      let item;
      try {
        item = JSON.parse(line);
      } catch (_) {
        return;
      }
      if (item.event === "progress") onStep(item);
      else if (item.event === "result") result = item;
    };
    if (res.body && typeof res.body.getReader === "function" && typeof TextDecoder !== "undefined") {
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let cut = buffer.indexOf("\n");
        while (cut >= 0) {
          take(buffer.slice(0, cut));
          buffer = buffer.slice(cut + 1);
          cut = buffer.indexOf("\n");
        }
      }
      take(buffer + decoder.decode());
    } else {
      (await res.text()).split("\n").forEach(take);
    }
    if (!result) throw new Error(askText("askAi.unreachable", null, "Could not reach Ask Granth. Please try again."));
    delete result.event;
    return result;
  }

  async function postAsk(question, mode, generalToken, onStep) {
    const payload = {
      question: question.slice(0, MAX_Q),
      language: currentLang(),
      houses: area.houses.slice(0, 2),
      mode: mode || "granth",
    };
    if (generalToken) payload.general_token = generalToken;
    const birth = getCurrentBirthDetails();
    if (birth) {
      payload.birth_details = {
        name: birth.name || "",
        date: birth.date || "",
        time: birth.time || "",
        place: birth.place || "",
      };
    }
    if (onStep && payload.mode === "granth") return postAskStream(payload, onStep);
    const body = JSON.stringify(payload);
    if (AUTH && typeof AUTH.apiFetch === "function") {
      return AUTH.apiFetch(AC.API_ASK_PATH, { method: "POST", body });
    }
    const headers = { "Content-Type": "application/json" };
    const token = AUTH && AUTH.getToken ? AUTH.getToken() : "";
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(`${apiOrigin()}${AC.API_ASK_PATH}`, { method: "POST", headers, body });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || "Ask Granth is unavailable right now.");
      err.status = res.status;
      err.payload = data;
      throw err;
    }
    return data;
  }

  function openAskWallet(message) {
    if (!AUTH || typeof AUTH.openWalletFlow !== "function") return;
    AUTH.openWalletFlow({
      required: true,
      addMoney: true,
      suggestedAmountInr: charge(),
      message,
    }).catch(() => {});
  }

  function refreshWallet() {
    if (AUTH && typeof AUTH.refreshMe === "function") AUTH.refreshMe().catch(() => {});
  }

  function kundaliPagePath() {
    const map = AC.PAGE_FILE_TO_PATH || {};
    return map["kundali.html"] || "kundali.html";
  }

  /** "BPHS, Brihat Jataka, Phaladeepika and 2 more" from the server's book list. */
  function bookList(books) {
    const names = (Array.isArray(books) ? books : [])
      .map((b) => String((currentLang() === "hi" && b.name_hi) || b.name || "").trim())
      .filter(Boolean);
    if (names.length <= 4) return names.join(", ");
    return askText("askAi.booksAndMore", { books: names.slice(0, 4).join(", "), n: names.length - 4 }, "{books} and {n} more");
  }

  /** "Career", "कर्म": a Timeline topic in the chosen language, as the Timeline itself names it. */
  function topicName(topic) {
    const key = String((topic && topic.key) || "");
    const name = String((topic && topic.name) || key);
    return key ? askText(`future.${key}`, null, name) : name;
  }

  const STRENGTH_HI = { "very strong": "अति प्रबल", strong: "प्रबल", fair: "मध्यम", weak: "दुर्बल" };

  /** A Timeline period's strength label (Very strong, Strong, ...) in the chosen language. */
  function strengthLabel(label) {
    const raw = String(label || "");
    return (currentLang() === "hi" && STRENGTH_HI[raw.trim().toLowerCase()]) || raw;
  }

  /** The line for one step the server reports while it works on a book answer. */
  function stepText(step) {
    const books = bookList(step.books);
    switch (step.step) {
      case "check":
        return askText("askAi.stepCheck", null, "Reading your question and your chart…");
      case "timeline":
        return askText(
          "askAi.stepTimeline",
          { topic: topicName(step.topic) },
          "A “when” question: looking at your Saptarishi Timeline for {topic}…"
        );
      case "search":
        if (!step.first_tier) {
          return askText("askAi.stepMore", { books }, "Not enough there. Now searching {books}…");
        }
        if (Number(step.conditions) < Number(step.total)) {
          return askText(
            "askAi.stepFewer",
            { books, n: step.conditions, total: step.total },
            "Searching {books} with {n} of your {total} chart conditions…"
          );
        }
        return askText("askAi.stepAll", { books, total: step.total }, "Searching {books} with all {total} of your chart conditions…");
      case "write":
        return askText("askAi.stepWrite", { books }, "Found in {books}. Writing your answer…");
      case "verify":
        return askText("askAi.progressCheck", null, "Checking the answer against the books…");
      default:
        return "";
    }
  }

  /**
   * The progress line while the books are searched. Until the server reports its steps it moves on
   * by time; ``show(step)`` then puts up each step, each on screen long enough to read.
   */
  function startProgress(log, mode) {
    const steps =
      mode === "general"
        ? [askText("askAi.progressGeneral", null, "Writing a general answer for your chart…")]
        : [
            askText("askAi.progressRead", null, "Reading your chart for this area…"),
            askText("askAi.progressBooks", null, "Searching BPHS, Brihat Jataka, Phaladeepika and other Granths…"),
            askText("askAi.progressMore", null, "Looking in more books for your chart's conditions…"),
            askText("askAi.progressCheck", null, "Checking the answer against the books…"),
          ];
    const bubble = appendBubble(log, "status", steps[0]);
    let index = 0;
    let timer = window.setInterval(() => {
      if (index >= steps.length - 1) return;
      index += 1;
      bubble.textContent = steps[index];
      scrollLogToEnd(log);
    }, 7000);
    const MIN_MS = 1100;
    let shownAt = 0;
    let pending = null;
    let pendingTimer = 0;
    function put(text) {
      bubble.textContent = text;
      shownAt = Date.now();
      scrollLogToEnd(log);
    }
    return {
      show(step) {
        const text = stepText(step || {});
        if (!text) return;
        if (timer) {
          window.clearInterval(timer);
          timer = 0;
        }
        const wait = MIN_MS - (Date.now() - shownAt);
        if (wait <= 0 && !pendingTimer) {
          put(text);
          return;
        }
        pending = text; // only the latest waiting step is shown
        if (!pendingTimer) {
          pendingTimer = window.setTimeout(() => {
            pendingTimer = 0;
            if (pending) put(pending);
            pending = null;
          }, Math.max(wait, 0));
        }
      },
      stop() {
        if (timer) window.clearInterval(timer);
        if (pendingTimer) window.clearTimeout(pendingTimer);
        bubble.remove();
      },
    };
  }

  function syncVisibility() {
    const root = document.getElementById("ask-ai-root");
    if (!root) return;
    const loggedIn = isLoggedIn();
    root.hidden = !loggedIn;
    if (!loggedIn) {
      const panel = root.querySelector("#ask-ai-panel");
      const fab = root.querySelector("#ask-ai-fab");
      if (panel) panel.hidden = true;
      if (fab) {
        fab.hidden = false;
        fab.setAttribute("aria-expanded", "false");
      }
      root.style.position = "";
      root.style.inset = "";
      root.style.width = "";
      root.style.height = "";
      root.style.display = "";
      root.style.flexDirection = "";
      root.style.zIndex = "";
      root.classList.remove("ask-ai--open");
      document.documentElement.classList.remove("ask-ai-lock");
      if (document.body) document.body.classList.remove("ask-ai-open");
      root.style.removeProperty("--ask-ai-vv-top");
      root.style.removeProperty("--ask-ai-vv-height");
      try {
        if (global.SaptarishiAndroid && SaptarishiAndroid.setPullToRefreshEnabled) {
          SaptarishiAndroid.setPullToRefreshEnabled(true);
        }
      } catch (_) {}
    }
  }

  let openBox = () => false;

  function mount() {
    if (document.getElementById("ask-ai-root")) {
      syncVisibility();
      return;
    }

    const root = document.createElement("div");
    root.id = "ask-ai-root";
    root.className = "ask-ai";
    root.hidden = !isLoggedIn();
    root.innerHTML = `
      <button type="button" class="ask-ai__fab" id="ask-ai-fab" aria-expanded="false" aria-controls="ask-ai-panel" data-i18n="askAi.title">
        Ask Granth
      </button>
      <div id="ask-ai-panel" class="ask-ai__panel" hidden>
        <header class="ask-ai__header">
          <button type="button" class="ask-ai__close" id="ask-ai-close" aria-label="Close Ask Granth" data-i18n-aria="askAi.close">
            <span class="ask-ai__close-mark ask-ai__close-mark--back" aria-hidden="true">‹</span>
            <span class="ask-ai__close-mark ask-ai__close-mark--x" aria-hidden="true">×</span>
          </button>
          <p class="ask-ai__title" data-i18n="askAi.title">Ask Granth</p>
          <div class="lang-switch lang-switch--compact ask-ai__lang" role="group" aria-label="Language"><button type="button" class="lang-switch__opt" data-lang-set="hi" lang="hi">हिंदी</button><button type="button" class="lang-switch__opt" data-lang-set="en" lang="en">EN</button></div>
        </header>
        <div class="ask-ai__log" id="ask-ai-log" role="log" aria-live="polite"></div>
        <form class="ask-ai__form" id="ask-ai-form">
          <div class="ask-ai__area" id="ask-ai-area" hidden>
            <span class="ask-ai__area-label" id="ask-ai-area-label"></span>
            <button type="button" class="ask-ai__area-change" id="ask-ai-area-change" data-i18n="askAi.changeArea">Change area</button>
          </div>
          <label class="ask-ai__sr-only" for="ask-ai-input" data-i18n="askAi.question">Your question</label>
          <textarea
            id="ask-ai-input"
            class="ask-ai__input"
            rows="2"
            maxlength="${MAX_Q}"
            placeholder="Type one full question"
          ></textarea>
          <button type="submit" class="ask-ai__send" id="ask-ai-send" aria-label="Send" title="Send" data-i18n-aria="askAi.send" data-i18n-title="askAi.send">
            <svg class="ask-ai__send-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M3.2 21.2 22 12 3.2 2.8l-.2 7.1L15 12 3 14.1z"/>
            </svg>
          </button>
        </form>
      </div>
    `;
    document.body.appendChild(root);
    if (global.SaptarishiI18n && global.SaptarishiI18n.apply) global.SaptarishiI18n.apply(root);

    const fab = root.querySelector("#ask-ai-fab");
    const panel = root.querySelector("#ask-ai-panel");
    const closeBtn = root.querySelector("#ask-ai-close");
    const form = root.querySelector("#ask-ai-form");
    const input = root.querySelector("#ask-ai-input");
    const sendBtn = root.querySelector("#ask-ai-send");
    const log = root.querySelector("#ask-ai-log");
    const areaBar = root.querySelector("#ask-ai-area");
    const areaBarLabel = root.querySelector("#ask-ai-area-label");
    const areaChange = root.querySelector("#ask-ai-area-change");
    let busy = false;
    let blocked = "";

    /* ---- What the user may do right now ---- */

    /** ``kundali`` (load a kundali first), ``area`` (pick an area first) or "" (may type). */
    function currentBlock() {
      if (!getCurrentBirthDetails()) return "kundali";
      if (!area.houses.length) return "area";
      return "";
    }

    function syncComposer() {
      const block = currentBlock();
      const label = areaLabel();
      areaBar.hidden = !label || block === "kundali";
      areaBarLabel.textContent = label ? askText("askAi.areaIs", { area: label }, "Area: {area}") : "";
      input.disabled = busy || Boolean(block);
      sendBtn.disabled = busy || Boolean(block);
      input.placeholder =
        block === "kundali"
          ? askText("askAi.placeholderKundali", null, "Load your kundali first")
          : block === "area"
            ? askText("askAi.placeholderArea", null, "Choose the area of your question first")
            : askText("askAi.placeholder", null, "Type one full question");
    }

    /** Show what the user must do before asking, once per change. */
    function guide() {
      const block = currentBlock();
      syncComposer();
      if (block === blocked && log.childElementCount) return;
      blocked = block;
      if (block === "kundali") showKundaliLock();
      else if (block === "area") showAreaPicker();
    }

    function greeting() {
      const name = activeBirthName();
      return name
        ? askText("askAi.welcomeName", { name }, "Namaste {name}. Ask Granth answers from popular astrology books and Granths, using your kundali.")
        : askText("askAi.welcome", null, "Namaste. Ask Granth answers from popular astrology books and Granths, using your kundali.");
    }

    function greetOnce() {
      if (log.dataset.greeted === "1") return;
      log.dataset.greeted = "1";
      appendBubble(log, "assistant", greeting());
      appendBubble(
        log,
        "note",
        askText(
          "askAi.priceNote",
          { charge: charge(), count: answersPerCharge() },
          "₹{charge} covers {count} answers found in the books, taken only when an answer is found. “When” questions answered from your Saptarishi Timeline are free."
        )
      );
    }

    function showKundaliLock() {
      const bubble = appendBubble(
        log,
        "assistant",
        askText(
          "askAi.kundaliFirst",
          null,
          "Please load your kundali first. Ask Granth reads your chart (houses, planets, nakshatra and dasha) to search the books, so it cannot answer without it."
        )
      );
      const actions = el("div", "ask-ai__actions");
      actions.appendChild(
        actionButton(askText("askAi.loadKundali", null, "Load my kundali"), () => {
          const birthForm = document.getElementById("birth-form");
          if (birthForm && window.SaptarishiKundaliPage) {
            setOpen(false);
            birthForm.scrollIntoView({ behavior: "smooth", block: "start" });
            const first = birthForm.querySelector("input, select");
            if (first) first.focus({ preventScroll: true });
            return;
          }
          window.location.href = kundaliPagePath();
        }, true)
      );
      bubble.appendChild(actions);
      scrollLogToEnd(log);
    }

    function showAreaPicker() {
      const bubble = appendBubble(
        log,
        "assistant",
        askText("askAi.pickArea", null, "Which area of life is your question about? Choose one:")
      );
      bubble.classList.add("ask-ai__bubble--picker");
      const list = el("div", "ask-ai__areas");
      bubble.appendChild(list);
      const loading = el("div", "ask-ai__areas-wait", askText("askAi.loadingAreas", null, "Loading…"));
      list.appendChild(loading);
      loadAreaTitles()
        .then((houses) => {
          loading.remove();
          houses.forEach((entry) => {
            const title = String((currentLang() === "hi" && entry.title_hi) || entry.title || "");
            const btn = el("button", "ask-ai__area-opt");
            btn.type = "button";
            btn.append(el("span", "ask-ai__area-num", String(entry.house)), el("span", "", title));
            btn.addEventListener("click", () => {
              disableActions(bubble);
              btn.classList.add("ask-ai__area-opt--chosen");
              chooseArea([Number(entry.house)], "");
            });
            list.appendChild(btn);
          });
          scrollLogToEnd(log);
        })
        .catch(() => {
          loading.textContent = askText("askAi.areasFailed", null, "Could not load the areas. Please try again.");
          list.appendChild(
            actionButton(askText("askAi.retry", null, "Try again"), () => {
              bubble.remove();
              blocked = "";
              guide();
            })
          );
        });
      scrollLogToEnd(log);
    }

    function chooseArea(houses, topic) {
      area.houses = houses.filter((house) => house >= 1 && house <= 12).slice(0, 2);
      area.topic = topic || "";
      blocked = "";
      syncComposer();
      const label = areaLabel();
      if (area.topic) {
        appendBubble(
          log,
          "assistant",
          askText(
            "askAi.topicWelcome",
            { topic: area.topic },
            "Ask any question about {topic} — answered from popular astrology books and Granths like BPHS, Brihat Jataka and Phaladeepika, for your chart."
          )
        );
      } else {
        appendBubble(
          log,
          "assistant",
          askText(
            "askAi.areaChosen",
            { area: label },
            "{area}. Now type one full question about this area, for example: \"How will my married life be?\""
          )
        );
      }
      if (!isMobileScreen()) input.focus({ preventScroll: true });
    }

    function changeArea() {
      if (busy) return;
      area.houses = [];
      area.topic = "";
      blocked = "";
      guide();
    }

    /* ---- Replies ---- */

    function sourceLine(source) {
      if (source.kind === "timeline") {
        const now = source.is_current ? askText("askAi.timelineNow", null, "running now") : "";
        return [`[${source.number}] ${source.range || ""}`, strengthLabel(source.strength), now].filter(Boolean).join(" · ");
      }
      const book = String((currentLang() === "hi" && source.book_hi) || source.book || source.edition || "");
      const place = [source.chapter && source.verse ? `${source.chapter}.${source.verse}` : source.chapter || source.verse || ""]
        .filter(Boolean)
        .join("");
      const page = source.page ? askText("askAi.page", { page: source.page }, "p. {page}") : "";
      return [`[${source.number}] ${book}`, place, page].filter(Boolean).join(", ");
    }

    function showFound(data) {
      const bubble = appendBubble(log, "assistant", plainAnswer(data.answer));
      bubble.classList.add("ask-ai__bubble--granth");
      const sources = Array.isArray(data.sources) ? data.sources : [];
      if (sources.length) {
        const box = el("details", "ask-ai__sources");
        box.appendChild(
          el(
            "summary",
            "",
            data.source === "timeline"
              ? askText(
                  "askAi.sourcesTimeline",
                  { n: sources.length, topic: topicName(data.topic) },
                  "From your Saptarishi Timeline: {topic} ({n})"
                )
              : askText("askAi.sources", { n: sources.length }, "From the books ({n})")
          )
        );
        const list = el("ol", "ask-ai__source-list");
        sources.forEach((source) => {
          const item = el("li", "ask-ai__source");
          item.appendChild(el("div", "ask-ai__source-name", sourceLine(source)));
          if (source.excerpt) item.appendChild(el("div", "ask-ai__source-text", String(source.excerpt)));
          list.appendChild(item);
        });
        box.appendChild(list);
        bubble.appendChild(box);
      }
      const used = data.ask_ai && data.ask_ai.ask_ai_used;
      const left = Number(data.ask_ai && data.ask_ai.ask_ai_paid_left) || 0;
      if (data.source === "timeline") {
        appendBubble(log, "note", askText("askAi.timelineFree", null, "Free: answers from your Saptarishi Timeline cost nothing."));
      } else if (Number(data.charged_inr) > 0) {
        appendBubble(log, "note", askText("askAi.charged", { charge: data.charged_inr, left }, "₹{charge} taken from your wallet. It covers this answer and {left} more."));
        refreshWallet();
      } else if (used === "paid") {
        appendBubble(log, "note", askText("askAi.paidLeft", { left }, "Already paid for: no money taken. Paid answers left: {left}."));
      } else if (used === "plan") {
        appendBubble(log, "note", askText("askAi.planFree", null, "Free with your plan."));
      }
      scrollLogToEnd(log);
    }

    function showNotFound(question, data) {
      const left = Number(data.general_free_left) || 0;
      const bubble = appendBubble(
        log,
        "assistant",
        askText(
          "askAi.notFound",
          { n: left },
          "I could not find an answer to this in the books for your chart. No money was taken.\n\nShall I answer with general AI, without looking in the books? It is free ({n} left)."
        )
      );
      const actions = el("div", "ask-ai__actions");
      actions.append(
        actionButton(askText("askAi.yesGeneral", null, "Yes, answer with general AI"), () => {
          disableActions(bubble);
          sendQuestion(question, "general", data.general_token);
        }, true),
        actionButton(askText("askAi.noGeneral", null, "No, thanks"), () => {
          disableActions(bubble);
          appendBubble(log, "assistant", askText("askAi.noGeneralReply", null, "Okay. You can ask another question."));
        })
      );
      bubble.appendChild(actions);
      scrollLogToEnd(log);
    }

    function showGeneral(data) {
      const bubble = appendBubble(log, "assistant", plainAnswer(data.answer));
      bubble.prepend(el("div", "ask-ai__badge", askText("askAi.generalBadge", null, "General AI · not from the books")));
      const left = Number(data.general_free_left) || 0;
      appendBubble(
        log,
        "note",
        left <= 0
          ? askText("askAi.generalLeftNone", null, "That was your last free general answer.")
          : left === 1
            ? askText("askAi.generalLeftOne", null, "1 free general answer left.")
            : askText("askAi.generalLeft", { n: left }, "{n} free general answers left.")
      );
    }

    function showExhausted(data) {
      const contact = data.contact || {};
      const name = String((currentLang() === "hi" && contact.name_hi) || contact.name || "Guru ji Ravi Ranjan");
      const bubble = appendBubble(
        log,
        "assistant",
        askText(
          "askAi.exhausted",
          { name },
          "Sorry, I am unable to find your answer. Please contact our {name}."
        )
      );
      if (contact.whatsapp) {
        const link = el("a", "ask-ai__action ask-ai__action--solid ask-ai__whatsapp", askText("askAi.whatsapp", null, "Message on WhatsApp"));
        link.href = `https://wa.me/${encodeURIComponent(contact.whatsapp)}?text=${encodeURIComponent(contact.message || "")}`;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        const actions = el("div", "ask-ai__actions");
        actions.appendChild(link);
        bubble.appendChild(actions);
      }
      scrollLogToEnd(log);
    }

    function showInvalid(question, data) {
      const reason = data.reason;
      if (reason === "multiple") {
        const parts = (Array.isArray(data.parts) ? data.parts : []).filter((part) => part && part.text);
        const bubble = appendBubble(
          log,
          "assistant",
          askText("askAi.multiple", null, "Please ask one question at a time. Your message has more than one question — tap one to ask it:")
        );
        const actions = el("div", "ask-ai__actions ask-ai__actions--stack");
        parts.forEach((part) => {
          const house = Number(part.house) || 0;
          const label = house ? `${part.text} — ${houseLabel(house)}` : part.text;
          actions.appendChild(
            actionButton(label, () => {
              disableActions(bubble);
              if (house) chooseArea([house], "");
              input.value = String(part.text).slice(0, MAX_Q);
              syncComposer();
              input.focus({ preventScroll: true });
            })
          );
        });
        bubble.appendChild(actions);
      } else if (reason === "wrong_house") {
        const house = Number(data.suggested_house) || 0;
        const title = String((currentLang() === "hi" && data.suggested_title_hi) || data.suggested_title || "");
        const bubble = appendBubble(
          log,
          "assistant",
          askText(
            "askAi.wrongHouse",
            { area: areaLabel(), suggested: houseLabel(house, title) },
            "This question does not seem to be about {area}. It looks like {suggested}."
          )
        );
        if (house) {
          const actions = el("div", "ask-ai__actions");
          actions.append(
            actionButton(askText("askAi.switchArea", { area: houseLabel(house, title) }, "Ask under {area}"), () => {
              disableActions(bubble);
              chooseArea([house], "");
              sendQuestion(question, "granth");
            }, true),
            actionButton(askText("askAi.changeArea", null, "Change area"), () => {
              disableActions(bubble);
              changeArea();
            })
          );
          bubble.appendChild(actions);
        }
        input.value = question;
      } else {
        appendBubble(
          log,
          "error",
          askText("askAi.tooShort", null, "Please ask a proper question, in at least one full sentence.")
        );
        input.value = question;
      }
      scrollLogToEnd(log);
    }

    /** The wallet is short of one book answer: say so, keep the question, and open the wallet. */
    function askForMoney(question, mode) {
      const message = askText(
        "askAi.addMoneyFirst",
        { charge: charge(), count: answersPerCharge() },
        "₹{charge} covers {count} answers from the books, taken only when an answer is found. Add ₹{charge} to your wallet to ask."
      );
      appendBubble(log, "error", message);
      if (mode !== "general") input.value = question;
      openAskWallet(message);
    }

    /** ``generalToken``: from the not-found reply, which allows the free general answer. */
    async function sendQuestion(question, mode, generalToken) {
      const trimmed = String(question || "").trim();
      if (!trimmed || busy) return;
      if (!isLoggedIn()) {
        syncVisibility();
        return;
      }
      if (currentBlock()) {
        guide();
        return;
      }
      if (mode !== "general" && trimmed.split(/\s+/).filter(Boolean).length < MIN_WORDS) {
        appendBubble(log, "user", trimmed);
        appendBubble(
          log,
          "error",
          askText("askAi.tooShort", null, "Please ask a proper question, in at least one full sentence.")
        );
        return;
      }

      if (mode !== "general") {
        appendBubble(log, "user", trimmed);
        input.value = "";
      }
      busy = true;
      syncComposer();
      const progress = startProgress(log, mode);
      const stopProgress = () => progress.stop();

      try {
        const data = await postAsk(trimmed, mode, generalToken, (step) => progress.show(step));
        stopProgress();
        switch (data.status) {
          case "found":
            showFound(data);
            break;
          case "not_found":
            showNotFound(trimmed, data);
            break;
          case "general":
            showGeneral(data);
            break;
          case "exhausted":
            showExhausted(data);
            break;
          case "question_invalid":
            showInvalid(trimmed, data);
            break;
          case "kundali_required":
            blocked = "";
            showKundaliLock();
            break;
          case "payment_required":
            askForMoney(trimmed, mode);
            break;
          case "area_required":
            area.houses = [];
            blocked = "";
            guide();
            break;
          case "busy":
            appendBubble(
              log,
              "error",
              askText("askAi.busy", null, "Ask Granth is busy right now. No money was taken. Please try again in a few minutes.")
            );
            break;
          default:
            appendBubble(log, "assistant", data.answer || askText("askAi.noAnswer", null, "(no answer)"));
        }
      } catch (err) {
        stopProgress();
        if (err && err.status === 401) {
          appendBubble(log, "error", askText("askAi.loginFirst", null, "Please log in to use Ask Granth."));
          if (AUTH && AUTH.clearSession) AUTH.clearSession();
          syncVisibility();
          return;
        }
        if (err && err.payload && err.payload.ask_ai_payment_required) {
          askForMoney(trimmed, mode);
          return;
        }
        appendBubble(
          log,
          "error",
          (err && err.message) || askText("askAi.unreachable", null, "Could not reach Ask Granth. Please try again.")
        );
      } finally {
        busy = false;
        syncComposer();
        if (isLoggedIn() && !input.disabled && !isMobileScreen()) input.focus({ preventScroll: true });
      }
    }

    /* ---- Opening and closing ---- */

    function isMobileScreen() {
      return (
        window.matchMedia("(max-width: 720px)").matches ||
        document.documentElement.classList.contains("saptarishi-native-app")
      );
    }

    function setPageLocked(locked) {
      const html = document.documentElement;
      const body = document.body;
      if (html) html.classList.toggle("ask-ai-lock", locked);
      if (body) body.classList.toggle("ask-ai-open", locked);
      try {
        if (global.SaptarishiAndroid && SaptarishiAndroid.setPullToRefreshEnabled) {
          SaptarishiAndroid.setPullToRefreshEnabled(!locked);
        }
      } catch (_) {}
    }

    function fitMobileViewport() {
      if (!root.classList.contains("ask-ai--open") || !isMobileScreen()) {
        root.style.removeProperty("--ask-ai-vv-top");
        root.style.removeProperty("--ask-ai-vv-height");
        return;
      }
      const vv = window.visualViewport;
      const height = Math.max(240, Math.round((vv && vv.height) || window.innerHeight || 0));
      const top = Math.max(0, Math.round((vv && vv.offsetTop) || 0));
      root.style.setProperty("--ask-ai-vv-top", `${top}px`);
      root.style.setProperty("--ask-ai-vv-height", `${height}px`);
    }

    function syncCloseLabel() {
      const I18N = global.SaptarishiI18n;
      const hindi = currentLang() === "hi";
      const closeLabel = I18N && I18N.t ? I18N.t("askAi.close") : "Close Ask Granth";
      closeBtn.setAttribute("aria-label", isMobileScreen() ? (hindi ? "वापस" : "Back") : closeLabel);
    }

    function setOpen(open) {
      if (open && !isLoggedIn()) {
        syncVisibility();
        return;
      }
      panel.hidden = !open;
      fab.setAttribute("aria-expanded", open ? "true" : "false");
      fab.hidden = open;
      root.classList.toggle("ask-ai--open", open);
      syncCloseLabel();
      if (!open) {
        setPageLocked(false);
        fitMobileViewport();
        return;
      }
      ensureMobileAskAiCss();
      setPageLocked(true);
      greetOnce();
      fitMobileViewport();
      scrollLogToEnd(log);
      window.setTimeout(() => {
        fitMobileViewport();
        scrollLogToEnd(log);
      }, 280);
    }

    /**
     * Open the box. ``houses`` (from a life area) picks the area so the user is not asked again;
     * ``topic`` names it. ``question`` is typed in for the user to send.
     */
    openBox = ({ houses, topic, question } = {}) => {
      setOpen(true);
      if (panel.hidden) return false;
      const wanted = (Array.isArray(houses) ? houses : []).map(Number).filter((h) => h >= 1 && h <= 12);
      const same = wanted.length && wanted.join(",") === area.houses.join(",") && (topic || "") === area.topic;
      if (wanted.length && !same && !busy && getCurrentBirthDetails()) {
        loadAreaTitles()
          .catch(() => null)
          .then(() => chooseArea(wanted, topic || ""));
      } else {
        guide();
      }
      if (question) input.value = String(question).slice(0, MAX_Q);
      if (!isMobileScreen() && !input.disabled) input.focus({ preventScroll: true });
      return true;
    };

    fab.addEventListener("click", () => openBox());
    closeBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
    });
    areaChange.addEventListener("click", changeArea);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !panel.hidden) setOpen(false);
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      sendQuestion(input.value, "granth");
    });
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        form.requestSubmit();
      }
    });

    global.addEventListener("saptarishi-auth-changed", syncVisibility);
    global.addEventListener("saptarishi-active-birth-changed", () => {
      if (!panel.hidden) guide();
      else syncComposer();
    });
    // The हिंदी | EN switch in the header changes the whole site's language;
    // later answers come back in that language.
    document.addEventListener("saptarishi-lang-change", () => {
      syncCloseLabel();
      syncComposer();
    });

    function onViewportChange() {
      if (!root.classList.contains("ask-ai--open")) return;
      fitMobileViewport();
    }
    ensureMobileAskAiCss();
    syncComposer();
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", onViewportChange);
      window.visualViewport.addEventListener("scroll", onViewportChange);
    }
    window.addEventListener("resize", onViewportChange);
    input.addEventListener("focus", () => {
      window.setTimeout(onViewportChange, 300);
    });
    input.addEventListener("blur", () => {
      window.setTimeout(onViewportChange, 200);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }

  global.SaptarishiAskAi = {
    mount,
    syncVisibility,
    /** Open the box; the user picks the area first. */
    open: () => openBox(),
    /** Open the box with a question typed in (the area is still picked first). */
    ask: (question) => openBox({ question }),
    /** Open the box for a life area: its houses are chosen already. */
    askAbout: (topic, houses) => openBox({ topic, houses }),
  };
})(window);
