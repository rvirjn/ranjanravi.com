// Copyright © 2018-2026 Raviramamangalam Group Pvt Ltd. All rights reserved.
/**
 * Kundali page: the Navatara and Karak Marak menus. Each has folder tabs (Good / Take care / Bad,
 * Karak / Marak / Other) over a card of rows; a row opens with the details and what to do.
 * Groups, reasons and remedies come from the API (``navatara_menu``, ``karak_menu``).
 * Uses the shared helpers of kundali.js and life-areas.js, which calls ``render``.
 */
(function taraKarak(global) {
  const GROUP_TONES = { good: "strong", care: "medium", bad: "weak", karak: "strong", marak: "weak", other: "none" };
  const CARE_REASONS = {
    rulling_planet_in_6_8_12_houses: "tara.careHouse",
    rulling_planet_is_lagna_lord_enemy: "tara.careEnemy",
    rulling_planet_is_lagna_lord_neutral: "tara.careNeutral"
  };
  const ROLE_TEXTS = {
    "yog karak": "karak.whyYog",
    karak: "karak.whyKarak",
    "prabal marak": "karak.whyPrabal",
    marak: "karak.whyMarak",
    badhak: "karak.whyBadhak"
  };
  const NAKSHATRA_LINES = [
    ["remedy", "karak.whatToDo"],
    ["mantra", "remedy.col.mantraWord"],
    ["lucky_day", "remedy.col.day"],
    ["lucky_time", "remedy.col.time"],
    ["lucky_colors", "remedy.col.colors"],
    ["lucky_number", "remedy.col.number"],
    ["deity", "remedy.col.deity"],
    ["directions", "remedy.col.directions"],
    ["tree", "remedy.col.tree"],
    ["animal", "remedy.col.animal"],
    ["symbol", "remedy.col.symbol"]
  ];

  const byId = (id) => document.getElementById(id);
  let payload = null;
  let rows = [];
  const openTab = {};
  const openRows = new Set();

  function el(...args) {
    return global.SaptarishiLifeAreas.helpers.el(...args);
  }

  function planetName(planet) {
    return chartText(toTitleCaseWords(planet));
  }

  function names(list) {
    return list.map(planetName).join(", ");
  }

  function roleNames(roles) {
    return roles.map((role) => chartText(toTitleCaseWords(role))).join(", ");
  }

  /* ---- Rows and tabs, shared by both menus ---- */

  function setOpen(row, open) {
    if (open && !row.panel.childElementCount) row.fill(row.panel);
    row.panel.hidden = !open;
    row.button.setAttribute("aria-expanded", open ? "true" : "false");
    row.wrap.classList.toggle("life-row--open", open);
    if (open) openRows.add(row.key);
    else openRows.delete(row.key);
  }

  function createRow({ key, tone, label, name, aside, notes, score, fill }) {
    const wrap = el("div", `life-row life-row--card life-tone--${tone}`);
    const button = el("button", "life-row__btn");
    button.type = "button";
    const main = el("span", "life-row__main");
    const nameLine = el("span", "life-row__name", name);
    if (aside) nameLine.append(" ", el("span", "life-row__aside", aside));
    main.append(el("span", "life-row__label", label), nameLine);
    notes.filter(Boolean).forEach((note) => main.appendChild(el("span", "life-row__label", note)));
    button.appendChild(main);
    if (score) button.appendChild(score);
    const toggle = el("span", "life-row__toggle");
    toggle.setAttribute("aria-hidden", "true");
    toggle.appendChild(el("span", "life-chevron"));
    button.appendChild(toggle);

    const panel = el("div", "life-row__panel");
    panel.id = `life-read-${key}`;
    button.setAttribute("aria-controls", panel.id);
    wrap.append(button, panel);
    const row = { key, wrap, button, panel, fill };
    button.addEventListener("click", () => setOpen(row, panel.hidden));
    rows.push(row);
    setOpen(row, openRows.has(key));
    return wrap;
  }

  /** Folder tabs over one card for each group; only the chosen group's card shows. */
  function drawMenu({ menu, jump, sectionId, groups, itemsOf, rowOf, textKey }) {
    const section = byId(sectionId);
    if (!section) return;
    section.hidden = !groups.length;
    global.SaptarishiJumpBar.setHidden(jump, !groups.length);
    // Green and red numbers on the sticky menu; Take care and Other are left out.
    [["good", "strong"], ["bad", "weak"]].forEach(([kind, tone]) => {
      const group = groups.find((entry) => GROUP_TONES[entry.key] === tone);
      global.SaptarishiJumpBar.setBadge(jump, group ? itemsOf(group).length : 0, kind);
    });
    const host = section.querySelector(".life-menu");
    if (!groups.length) {
      host.replaceChildren();
      return;
    }
    if (!groups.some((group) => group.key === openTab[menu])) openTab[menu] = groups[0].key;

    const tabs = el("div", "life-tabs life-trikona-tabs");
    tabs.setAttribute("role", "group");
    tabs.setAttribute("aria-label", section.querySelector(".result-heading").textContent);
    const cards = groups.map((group) => {
      const card = el("div", `life-card life-menu-card life-tone--${GROUP_TONES[group.key]}`);
      const head = el("div", "life-card__head");
      head.appendChild(el("h3", "life-card__title", uiText(`${textKey}.${group.key}Title`)));
      card.append(head, ...itemsOf(group).map((item) => rowOf(item, group.key)));
      return card;
    });
    const show = (key) => {
      openTab[menu] = key;
      groups.forEach((group, index) => {
        const on = group.key === key;
        cards[index].hidden = !on;
        tabs.children[index].classList.toggle("life-tabs__item--active", on);
        tabs.children[index].setAttribute("aria-pressed", on ? "true" : "false");
      });
    };
    groups.forEach((group) => {
      const label = `${uiText(`${textKey}.${group.key}`)} (${itemsOf(group).length})`;
      const tab = el("button", `life-tabs__item life-trikona-tab life-tone--${GROUP_TONES[group.key]}`, label);
      tab.type = "button";
      tab.dataset.group = group.key;
      tab.addEventListener("click", () => show(group.key));
      tabs.appendChild(tab);
    });
    host.replaceChildren(tabs, ...cards);
    show(openTab[menu]);
  }

  /* ---- Navatara ---- */

  function nakshatraBlock(star) {
    const box = el("div", "life-match-remedy");
    box.appendChild(el("p", "life-match-remedy__title", formatTableCellForDisplay("nakshatra", star.nakshatra)));
    const list = el("dl", "life-match-remedy__list");
    NAKSHATRA_LINES.forEach(([key, labelKey]) => {
      if (!star[key]) return;
      list.append(
        el("dt", "life-match-remedy__label", uiText(labelKey)),
        el(
          "dd",
          "life-match-remedy__value",
          window.SaptarishiI18n.nakshatraText(star[key]) || formatTableCellForDisplay(key, star[key])
        )
      );
    });
    box.appendChild(list);
    return box;
  }

  function taraRow(tara, group) {
    const ruler = planetName(tara.ruling_planet);
    return createRow({
      key: `tara-${tara.number}`,
      tone: GROUP_TONES[group],
      label: uiTextFmt("tara.label", { number: tara.number, planet: ruler }),
      name: chartText(formatNavataraName(tara.name)),
      aside: tara.nakshatras.map((star) => formatTableCellForDisplay("nakshatra", star.nakshatra)).join(", "),
      notes: [
        chartText(formatNavataraAbout(tara.result)),
        tara.planets.length ? uiTextFmt("tara.planets", { planets: names(tara.planets) }) : ""
      ],
      fill: (panel) => {
        const reason = CARE_REASONS[tara.care_reason];
        if (reason) {
          panel.appendChild(
            el("p", "life-intro", uiTextFmt(reason, { planet: ruler, house: tara.ruling_planet_house }))
          );
        }
        tara.nakshatras.forEach((star) => panel.appendChild(nakshatraBlock(star)));
      }
    });
  }

  /* ---- Karak Marak ---- */

  function planetScore(item) {
    const { tone, percentText, TONE_WORDS } = global.SaptarishiLifeAreas.helpers;
    const strength = tone(item.strength_percent);
    // The strength keeps its own colour: a strong marak planet is still strong.
    const score = el("span", `life-row__score life-tone--${strength}`);
    score.appendChild(el("span", "life-row__pct", percentText(item.strength_percent)));
    if (TONE_WORDS[strength]) score.appendChild(el("span", "life-row__tone", uiText(TONE_WORDS[strength])));
    return score;
  }

  function planetFacts(item) {
    const grid = el("div", "life-grid");
    [
      ["karak.sitsIn", item.house ? uiTextFmt("life.house", { house: item.house }) : ""],
      ["karak.rashi", chartText(item.rashi)],
      ["remedy.col.navatara", chartText(formatNavataraName(item.navatara))],
      ["karak.dashaAge", item.dasha_age]
    ].forEach(([labelKey, value]) => {
      const cell = el("div", "life-grid__cell");
      cell.append(el("div", "life-grid__label", uiText(labelKey)), el("div", "life-grid__value", value || "—"));
      grid.appendChild(cell);
    });
    return grid;
  }

  function planetReasons(item) {
    const lines = item.roles.map((role) => uiTextFmt(ROLE_TEXTS[role.key], { houses: role.houses.join(", ") }));
    if (item.also.length) lines.push(uiTextFmt("karak.also", { roles: roleNames(item.also) }));
    if (!item.roles.length) {
      lines.push(
        item.houses_ruled.length
          ? uiTextFmt("karak.whyOther", { houses: item.houses_ruled.join(", ") })
          : uiText("karak.whyNode")
      );
    }
    return lines.map((line) => el("p", "life-intro", line));
  }

  function planetRow(item, group) {
    return createRow({
      key: `${group}-${item.planet}`,
      tone: GROUP_TONES[group],
      label: item.roles.length ? roleNames(item.roles.map((role) => role.key)) : uiText("karak.noRole"),
      name: planetName(item.planet),
      notes: [item.also.length ? uiTextFmt("karak.alsoShort", { roles: roleNames(item.also) }) : ""],
      score: planetScore(item),
      fill: (panel) => {
        panel.append(...planetReasons(item), planetFacts(item));
        const remedy = matchRemedyBlock(item.remedy);
        if (!remedy) return;
        bindUiText(remedy.querySelector(".life-match-remedy__title"), "karak.whatToDo");
        panel.appendChild(remedy);
      }
    });
  }

  function render(nextPayload) {
    if (nextPayload !== payload) openRows.clear();
    payload = nextPayload;
    rows = [];
    const navatara = payload?.navatara_menu;
    drawMenu({
      menu: "navatara",
      jump: "navatara",
      sectionId: "navatara-section",
      groups: navatara?.groups || [],
      itemsOf: (group) => group.taras,
      rowOf: taraRow,
      textKey: "tara"
    });
    const from = byId("navatara-from");
    if (from && navatara) {
      from.textContent = uiTextFmt("tara.from", {
        nakshatra: formatTableCellForDisplay("nakshatra", navatara.birth_nakshatra)
      });
    }
    drawMenu({
      menu: "karak",
      jump: "karak",
      sectionId: "karak-section",
      groups: payload?.karak_menu?.groups || [],
      itemsOf: (group) => group.planets,
      rowOf: planetRow,
      textKey: "karak"
    });
  }

  /** The printed kundali carries every row, so build the ones not opened yet. */
  function preparePrint() {
    rows.forEach((row) => {
      if (!row.panel.childElementCount) row.fill(row.panel);
    });
  }

  global.SaptarishiTaraKarak = { render, preparePrint };
})(window);
