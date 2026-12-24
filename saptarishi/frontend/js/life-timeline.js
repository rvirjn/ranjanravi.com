// Copyright © 2018-2026 Raviramamangalam Group Pvt Ltd. All rights reserved.
/**
 * Muhurta page "Your kundali timeline": every Future topic (career, marriage, child, land,
 * foreign, wealth) for the kundali last opened, one call to ``/api/future/all``.
 * Topics start closed and each one expands or shrinks like the life-area groups.
 */
(function lifeTimeline(global) {
  const AC = typeof SAPTARISHI_CONSTANTS !== "undefined" ? SAPTARISHI_CONSTANTS : null;
  if (!AC) return;

  const SYMBOLS = { career: "⚑", marriage: "♡", child: "✿", land: "⌂", foreign: "✈", wealth: "₹" };
  const opened = new Set();
  let birthKey = "";
  let data = null;
  let request = 0;

  const byId = (id) => document.getElementById(id);

  function i18n() {
    return global.SaptarishiI18n || null;
  }

  function t(key, fallback) {
    const I18N = i18n();
    const text = I18N && I18N.t ? I18N.t(key) : "";
    return text && text !== key ? text : fallback;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null && text !== "") node.textContent = text;
    return node;
  }

  /** Hindi helpers live in kundali.js; fall back to the English text. */
  function hi(fnName, value) {
    const fn = global[fnName];
    if (typeof fn !== "function") return value;
    return fn(value) || value;
  }

  function eventLabel(event) {
    const key = String(event?.key || "");
    return t(`future.${key}`, String(event?.name || key));
  }

  function setStatus(text) {
    const status = byId("life-timeline-status");
    if (!status) return;
    status.textContent = text || "";
    status.hidden = !text;
  }

  function windowRow(row, index) {
    const item = el("div", "life-row life-timeline__window");
    if (row.score_color === "high") item.classList.add("life-tone--strong");
    else if (row.score_color === "low") item.classList.add("life-tone--weak");
    else item.classList.add("life-tone--medium");

    const line = el("div", "life-timeline__line");
    line.appendChild(el("span", "life-row__num", String(row.rank || index + 1)));
    const main = el("div", "life-row__main");
    const top = el("div", "life-row__top");
    top.append(
      el("span", "life-row__name", hi("futureTimingRangeHi", String(row.range || ""))),
      el("span", "life-row__pct", `${hi("futureTimingScoreHi", String(row.score_label || ""))} · ${row.score ?? ""}`)
    );
    const dasha = [row.mahadasha, row.antardasha, row.pratyantardasha]
      .map((name) => hi("futureTimingPlanetHi", String(name || "")) || "—")
      .join(" – ");
    main.append(top, el("div", "life-timeline__dasha", dasha));

    const notes = [];
    if (index === 0) notes.push(t("future.best", "Best favourable window"));
    if (row.is_current) notes.push(t("future.runningNow", "Running now"));
    if (row.transit?.confirmed) notes.push(t("future.transit", "Transit confirmed"));
    if (notes.length) main.appendChild(el("div", "life-timeline__notes", notes.join(" · ")));

    const why = Array.isArray(row.why) ? row.why.slice(0, 4) : [];
    if (why.length) {
      const list = el("ul", "life-timeline__why");
      why.forEach((reason) => list.appendChild(el("li", "", hi("futureTimingLineHi", String(reason)))));
      main.appendChild(list);
    }
    line.appendChild(main);
    item.appendChild(line);
    return item;
  }

  function topicCard(topic) {
    const key = String(topic?.event?.key || "");
    const windows = Array.isArray(topic?.windows) ? topic.windows : [];
    const card = el("section", "life-card life-group life-timeline__topic");
    const head = el("button", "life-group__head");
    head.type = "button";
    const symbol = el("span", "life-group__symbol", SYMBOLS[key] || "✦");
    symbol.setAttribute("aria-hidden", "true");
    const text = el("span", "life-group__text");
    const note = windows.length
      ? `${t("future.best", "Best favourable window")}: ${hi("futureTimingRangeHi", String(windows[0].range || ""))}`
      : hi("futureTimingLineHi", String(topic.empty_reason || ""));
    text.append(el("span", "life-group__title", eventLabel(topic.event)), el("span", "life-group__note", note));
    head.append(symbol, text, el("span", "life-chevron"));

    const body = el("div", "life-group__body");
    if (windows.length) windows.forEach((row, index) => body.appendChild(windowRow(row, index)));
    else body.appendChild(el("p", "life-empty life-timeline__empty", hi("futureTimingLineHi", String(topic.empty_reason || ""))));

    const setOpen = (open) => {
      body.hidden = !open;
      head.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) opened.add(key);
      else opened.delete(key);
    };
    head.addEventListener("click", () => {
      setOpen(body.hidden);
      syncExpandAll();
    });
    setOpen(opened.has(key));
    card._setOpen = setOpen;
    card.append(head, body);
    return card;
  }

  function cards() {
    return Array.from(document.querySelectorAll("#life-timeline-groups .life-timeline__topic"));
  }

  function syncExpandAll() {
    const button = byId("life-timeline-expand");
    if (!button) return;
    const list = cards();
    const allOpen = list.length > 0 && list.every((card) => card.querySelector(".life-group__body")?.hidden === false);
    button.textContent = allOpen ? t("tiles.collapseAll", "Collapse all") : t("tiles.expandAll", "Expand all");
    button.setAttribute("aria-pressed", allOpen ? "true" : "false");
    button.hidden = !list.length;
  }

  function render() {
    const host = byId("life-timeline-groups");
    if (!host) return;
    const events = Array.isArray(data?.events) ? data.events : [];
    host.replaceChildren(...events.map(topicCard));
    syncExpandAll();
  }

  function bindOnce() {
    const button = byId("life-timeline-expand");
    if (!button || button.dataset.bound === "1") return;
    button.dataset.bound = "1";
    button.addEventListener("click", () => {
      const list = cards();
      const open = !list.every((card) => card.querySelector(".life-group__body")?.hidden === false);
      list.forEach((card) => card._setOpen(open));
      syncExpandAll();
    });
  }

  /** The heading carries the kundali's name in brackets. */
  function setName(name) {
    const slot = byId("life-timeline-name");
    if (!slot) return;
    slot.textContent = name ? `(${name})` : "";
    slot.hidden = !name;
  }

  /** No timeline to show: point to the kundali when the page has a note for it, else hide. */
  function hide(reason) {
    const root = byId("life-timeline");
    if (!root) return;
    const prompt = byId("life-timeline-prompt");
    if (!prompt) {
      root.hidden = true;
      return;
    }
    request++;
    birthKey = "";
    data = null;
    byId("life-timeline-groups")?.replaceChildren();
    syncExpandAll();
    setStatus("");
    const text = byId("life-timeline-prompt-text");
    if (text) {
      text.textContent =
        reason === "locked"
          ? t("timeline.locked", "Unlock this kundali to see its best times here.")
          : reason === "login"
            ? t("timeline.login", "Log in and open your kundali to see its best times here.")
            : t("timeline.noBirth", "Open a kundali to see its best times here.");
    }
    prompt.hidden = false;
    root.hidden = false;
  }

  /** ``birth`` is ``{date, time, place, name}`` of the kundali just drawn. */
  async function load(birth) {
    const root = byId("life-timeline");
    const AUTH = global.SaptarishiAuth;
    if (!root || !AUTH || typeof AUTH.apiFetch !== "function") return;
    setName(birth?.name || "");
    if (!(AUTH.getToken && AUTH.getToken())) {
      hide("login");
      return;
    }
    if (!birth || !birth.date || !birth.time || !birth.place) {
      hide("birth");
      return;
    }
    bindOnce();
    const prompt = byId("life-timeline-prompt");
    if (prompt) prompt.hidden = true;
    const key = [birth.date, birth.time, birth.place, birth.name].join("|");
    root.hidden = false;
    if (key === birthKey && data) {
      render();
      return;
    }
    // Already loading this birth (the login event can fire again meanwhile).
    if (key === birthKey) return;
    birthKey = key;
    data = null;
    opened.clear();
    byId("life-timeline-groups")?.replaceChildren();
    syncExpandAll();
    setStatus(t("timeline.loading", "Loading timeline…"));
    const mine = ++request;
    const params = new URLSearchParams({
      date: birth.date,
      time: birth.time,
      place: birth.place,
      name: birth.name || ""
    });
    try {
      const payload = await AUTH.apiFetch(`${AC.API_FUTURE_ALL_PATH || "/api/future/all"}?${params}`);
      if (mine !== request) return;
      data = payload;
      setStatus("");
      render();
    } catch (err) {
      if (mine !== request) return;
      birthKey = "";
      // A birth that is not open yet is handled by the kundali itself; show nothing here.
      if (err && (err.premiumRequired || err.loginRequired)) {
        hide(err.premiumRequired ? "locked" : "login");
        return;
      }
      setStatus(t("timeline.failed", "Could not load the timeline. Open the kundali again to retry."));
    }
  }

  document.addEventListener("saptarishi-lang-change", () => {
    if (data) render();
  });

  /** The Muhurta page shows the timeline of the kundali last opened on any page. */
  function loadActiveBirth() {
    const CU = global.SaptarishiCommonUtils;
    load(CU && typeof CU.getActiveBirth === "function" ? CU.getActiveBirth() : null);
  }

  if (byId("life-timeline")?.dataset.birth === "active") {
    loadActiveBirth();
    global.addEventListener("saptarishi-active-birth-changed", loadActiveBirth);
    global.addEventListener("saptarishi-auth-changed", loadActiveBirth);
  }

  global.SaptarishiLifeTimeline = { load, hide };
})(window);
