// Copyright © 2018-2026 Raviramamangalam Group Pvt Ltd. All rights reserved.
/**
 * Kundali page: Houses / Yogas / Doshas tabs. The Houses tab reads the houses by trikona
 * (Dharma 1-5-9, Artha 2-6-10, Kama 3-7-11, Moksha 4-8-12): the chart with those three houses
 * joined by a triangle, and one row per house.
 * House titles, percentages and book quotes come from the API (``life_areas``).
 * Uses the shared helpers of kundali.js, which calls ``render`` once a chart is loaded.
 */
(function lifeAreas(global) {
  const GRID_COLUMNS = [
    ["life.planet", (col) => col.key === "planet"],
    ["life.aspect", (col) => col.type === "aspected_by"],
    ["life.conjunction", (col) => col.key === "planets_conjunction"],
    ["life.nakshatra", (col) => col.key === "nakshatra"],
    ["life.rashi", (col) => col.key === "house_rashi"]
  ];
  const TRIKONAS = [
    { key: "dharma", name: "Dharma", nameHi: "धर्म", houses: [1, 5, 9] },
    { key: "artha", name: "Artha", nameHi: "अर्थ", houses: [2, 6, 10] },
    { key: "kama", name: "Kama", nameHi: "काम", houses: [3, 7, 11] },
    { key: "moksha", name: "Moksha", nameHi: "मोक्ष", houses: [4, 8, 12] }
  ];
  const SVG_NS = "http://www.w3.org/2000/svg";

  let payload = null;
  let rowsByHouse = {};
  let state = null;

  const byId = (id) => document.getElementById(id);

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null && text !== "") node.textContent = text;
    return node;
  }

  function title(entry) {
    return String((summaryLangHi() && entry.title_hi) || entry.title || "");
  }

  function tone(percent) {
    if (typeof percent !== "number") return "none";
    if (percent >= 40) return "strong";
    return percent >= 20 ? "medium" : "weak";
  }

  function percentText(percent) {
    return typeof percent === "number" ? `${percent}%` : "—";
  }

  function allRows() {
    return Array.isArray(payload?.planets_table) ? payload.planets_table : [];
  }

  function isAdverse(house) {
    const rows = rowsByHouse[house] || [];
    return housePlanetsTileIsAdverse(rows, pickHouseTileRepresentativeRow(rows), allRows());
  }

  function houseRashi(house) {
    const entry = houseGridDescriptionEntry(payload?.house_grid_descriptions, house);
    const raw = String(entry?.columns?.house_rashi || "").trim();
    return raw ? chartText(raw) : "";
  }

  /* ---- One house: basis, strength, planets, and the results found in books ---- */

  function strengthChips(house) {
    const sample = (rowsByHouse[house] || [])[0];
    const breakdown = sample?.house_status_strength_breakdown;
    if (!breakdown || typeof breakdown.total_percent !== "number") return null;
    const parts = [[breakdown.house_lord, breakdown.house_lord_strength_percent, ""]];
    (breakdown.aspected_by || []).forEach((row) => parts.push([row.planet, row.strength_percent, row.display]));
    (breakdown.sitting || []).forEach((row) => parts.push([row.planet, row.strength_percent, ""]));
    const known = parts.filter(([planet, percent]) => planet && typeof percent === "number");
    if (!known.length) return null;
    const wrap = el("div", "life-chips");
    known.forEach(([planet, percent, display], index) => {
      if (index) wrap.appendChild(el("span", "", "+"));
      const chip = el("span", `life-chip life-chip--${tone(percent)}`, `${chartText(toTitleCaseWords(planet))} ${percent}`);
      if (display) chip.title = chartText(display);
      wrap.appendChild(chip);
    });
    const total = el("span", "life-chips__total");
    const divisor = Number(breakdown.house_divisor);
    total.append(divisor > 1 ? `÷ ${divisor} = ` : "= ", el("b", "", percentText(breakdown.total_percent)));
    wrap.appendChild(total);
    return wrap;
  }

  function planetGrid(planet, houseAspect) {
    const found = planetTableRowByName(allRows(), planet);
    if (!found) return null;
    const row = withHouseAspectedBy(found, houseAspect);
    const grid = el("div", "life-grid");
    GRID_COLUMNS.forEach(([labelKey, match]) => {
      const col = KUNDALI_PLANETS_TABLE_COLUMNS.find(match);
      const value = chartText(planetsTableRowDisplayForColumn(row, col)) || "—";
      const cell = el("div", "life-grid__cell");
      if (labelKey === "life.planet") cell.classList.add(`life-grid__cell--${tone(row.strength_percent)}`);
      cell.append(el("div", "life-grid__label", uiText(labelKey)), el("div", "life-grid__value", value));
      grid.appendChild(cell);
    });
    return grid;
  }

  /** The same book result can follow from several placements: list them once, above that result. */
  function groupByResult(items) {
    const groups = new Map();
    items.filter(hasBookResult).forEach((item) => {
      const key = String(item.impact).trim();
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(item);
    });
    return [...groups.values()];
  }

  function appendResults(parent, section, kind) {
    const groups = groupByResult(Array.isArray(section[kind]) ? section[kind] : []);
    if (!groups.length) return false;
    parent.appendChild(
      el("div", `life-result-heading life-result-heading--${kind}`, chartText(planetProsConsHeading(section, kind)))
    );
    const list = el("ol", "life-points");
    groups.forEach((items) => {
      const li = el("li", "life-point");
      const body = el("div", "life-point__body");
      items.forEach((item) => body.appendChild(el("div", "", chartText(String(item.text || "").trim()))));
      appendProsConsImpact(body, items[0]);
      appendProsConsSources(body, items[0]);
      li.appendChild(body);
      list.appendChild(li);
    });
    parent.appendChild(list);
    return true;
  }

  function houseReading(house, name) {
    const block = el("div", "life-read");
    const rows = rowsByHouse[house] || [];
    const descriptions = payload?.house_grid_descriptions;
    const sections = houseGridDescriptionEntry(descriptions, house)?.sections || [];
    const houseAspect = houseAspectedByFromHouseContext(rows, descriptions, house);

    const basis = el("div", "life-basis");
    const rashi = houseRashi(house);
    basis.append(
      `${uiText("life.basis")} `,
      el("b", "", rashi ? uiTextFmt("life.houseRashi", { house, rashi }) : uiTextFmt("life.house", { house })),
      ` · ${name}`
    );
    // No book sources here: which house rules a life area comes from the app's own data.
    block.appendChild(basis);

    const chips = strengthChips(house);
    if (chips) block.appendChild(chips);

    const intro = sections.find((section) => section?.kind === "intro");
    if (intro?.text) block.appendChild(el("p", "life-intro", chartText(String(intro.text).trim())));

    let found = false;
    sections.filter((section) => section?.kind === "planet").forEach((section) => {
      const role = normalizeText(section.role);
      if (role === "house lord" || role === "sitting in this house") {
        const grid = planetGrid(section.planet, houseAspect);
        if (grid) block.appendChild(grid);
      }
      ["pros", "cons"].forEach((kind) => {
        found = appendResults(block, section, kind) || found;
      });
    });
    if (!found) block.appendChild(el("p", "life-empty", uiText("life.noResult")));

    return block;
  }

  function remedyOptions(house) {
    const lord = houseLordNameFromRow(pickHouseTileRepresentativeRow(rowsByHouse[house] || []));
    return { house, planet: lord ? normalizeText(lord) : "" };
  }

  /** Open Ask Granth with this topic's houses already chosen, so the user only types the question. */
  function askAi(topic, houses) {
    if (global.SaptarishiAskAi?.askAbout?.(topic, houses)) return;
    const auth = typeof SaptarishiAuth !== "undefined" ? SaptarishiAuth : null;
    if (auth?.ensureAuth) auth.ensureAuth({ tab: "login", required: false });
  }

  function buildPanel(row) {
    const panel = row.panel;
    if (panel.childElementCount) return;
    row.houses.forEach(({ house }) => panel.appendChild(houseReading(house, row.name)));

    const weak = row.houses.map((item) => item.house).filter(isAdverse);
    weak.forEach((house) => {
      const options = remedyOptions(house);
      const lord = options.planet ? toTitleCaseWords(options.planet) : "";
      appendAdverseSheetRemedyHint(panel, {
        kind: "house",
        label: chartText(lord ? `House ${house} Lord ${lord}` : `House ${house}`),
        ...options
      });
    });

    const actions = el("div", "life-actions");
    const ask = el("button", "life-btn life-btn--ask", uiTextFmt("life.askAbout", { topic: row.name }));
    ask.type = "button";
    ask.addEventListener("click", () => askAi(row.name, row.houses.map((item) => item.house)));
    actions.appendChild(ask);
    panel.appendChild(actions);
  }

  /* ---- Rows ---- */

  let rows = [];

  function setRowOpen(row, open) {
    if (open) buildPanel(row);
    row.panel.hidden = !open;
    row.button.setAttribute("aria-expanded", open ? "true" : "false");
    row.wrap.classList.toggle("life-row--open", open);
    if (open) state.open.add(row.key);
    else state.open.delete(row.key);
  }

  function englishOrdinal(number) {
    const teen = number % 100;
    if (teen >= 11 && teen <= 13) return `${number}th`;
    return `${number}${{ 1: "st", 2: "nd", 3: "rd" }[number % 10] || "th"}`;
  }

  const TONE_WORDS = { strong: "life.toneStrong", medium: "life.toneMedium", weak: "life.toneWeak" };

  /** ``houses`` is ``[{house, sources}]``; the row is labelled "1st house" above the name. */
  function createRow({ key, name, percent, houses, number }) {
    const wrap = el("div", `life-row life-row--card life-tone--${tone(percent)}`);
    const button = el("button", "life-row__btn");
    button.type = "button";

    const main = el("span", "life-row__main");
    const label = uiTextFmt("life.houseNth", { nth: englishOrdinal(number), house: number });
    main.append(el("span", "life-row__label", label), el("span", "life-row__name", name));
    button.appendChild(main);

    const score = el("span", "life-row__score");
    const value = el("span", "life-row__pct", percentText(percent));
    score.appendChild(value);
    const word = TONE_WORDS[tone(percent)];
    if (word) score.appendChild(el("span", "life-row__tone", uiText(word)));
    button.appendChild(score);

    const toggle = el("span", "life-row__toggle");
    toggle.setAttribute("aria-hidden", "true");
    toggle.appendChild(el("span", "life-chevron"));
    button.appendChild(toggle);

    const panel = el("div", "life-row__panel");
    panel.id = `life-read-${key}`;
    button.setAttribute("aria-controls", panel.id);
    wrap.append(button, panel);

    const row = { key, name, houses, wrap, button, panel };
    button.addEventListener("click", () => {
      // The apps open a house by clicking its row, which may sit in another trikona.
      if (!wrap.getClientRects().length) setTrikona(trikonaOfHouse(number).key);
      setRowOpen(row, panel.hidden);
    });
    rows.push(row);
    setRowOpen(row, state.open.has(key));
    return wrap;
  }

  /* ---- Trikona: tabs and the chart with the triangle ---- */

  function trikonaOfHouse(house) {
    return TRIKONAS.find((trikona) => trikona.houses.includes(Number(house))) || TRIKONAS[0];
  }

  function currentTrikona() {
    return TRIKONAS.find((trikona) => trikona.key === state?.trikona) || TRIKONAS[0];
  }

  function trikonaTheme(trikona) {
    return uiText(`life.trikona.${trikona.key}`);
  }

  function svgEl(tag, attrs) {
    const node = document.createElementNS(SVG_NS, tag);
    Object.entries(attrs).forEach(([name, value]) => node.setAttribute(name, String(value)));
    return node;
  }

  function centroid(points) {
    const sum = points.reduce((acc, p) => [acc[0] + p[0], acc[1] + p[1]], [0, 0]);
    return [sum[0] / points.length, sum[1] / points.length];
  }

  function housePoints(house) {
    return String(BIRTH_LAGNA_HOUSE_POLYGONS[house] || "")
      .trim()
      .split(/\s+/)
      .map((point) => point.split(",").map(Number));
  }

  /** The triangle's corners: the middle of each of the three houses. */
  function trikonaCorners(houses) {
    return houses.map((house) => centroid(housePoints(house)));
  }

  /** The birth chart with only this trikona's three houses filled in. */
  function drawTrikonaChart(trikona, host = byId("life-trikona-chart")) {
    if (!host) return;
    const chart = buildNorthIndianChartFromPayload(payload?.kundali_chart || payload);
    if (!chart || !Array.isArray(chart.cells)) {
      host.replaceChildren();
      return;
    }
    renderKundaliChart({ ...chart, cells: chart.cells.filter((cell) => trikona.houses.includes(cell.house)) }, host, {
      houseHits: false
    });
    const svg = host.querySelector("svg");
    if (!svg) return;
    svg.setAttribute(
      "aria-label",
      `${trikona.name}: ${uiTextFmt("life.house", { house: trikona.houses.join(", ") })}`
    );

    const fills = svgEl("g", { class: "life-trikona-fills" });
    const outlines = svgEl("g", { class: "life-trikona-outlines" });
    trikona.houses.forEach((house) => {
      const points = BIRTH_LAGNA_HOUSE_POLYGONS[house];
      fills.appendChild(svgEl("polygon", { points }));
      outlines.appendChild(svgEl("polygon", { points }));
    });
    const corners = trikonaCorners(trikona.houses);
    const link = svgEl("g", { class: "life-trikona-link" });
    link.appendChild(svgEl("polygon", { points: corners.map((p) => p.join(",")).join(" ") }));

    svg.querySelector(".kundali-chart-frame")?.after(fills);
    const labels = svg.querySelector(".kundali-chart-labels");
    svg.insertBefore(outlines, labels);
    // Under the planets: where the triangle runs through a house's middle, the planets stay on top.
    svg.insertBefore(link, labels);
  }

  /** The printed kundali has no tabs, so it shows all four trikonas. */
  function drawPrintTrikonas() {
    const box = byId("life-trikona-print");
    if (!box) return;
    box.replaceChildren(
      ...TRIKONAS.map((trikona) => {
        const item = el("div", "life-trikona-print__item");
        const name = summaryLangHi() ? trikona.nameHi : trikona.name;
        const host = el("div", "kundali-chart-host life-trikona-chart");
        item.append(el("div", "life-trikona-print__name", `${name} · ${trikonaTheme(trikona)}`), host);
        drawTrikonaChart(trikona, host);
        return item;
      })
    );
  }

  function setTrikona(key) {
    state.trikona = key;
    const trikona = currentTrikona();
    byId("life-trikona-tabs").querySelectorAll(".life-trikona-tab").forEach((button) => {
      const on = button.dataset.trikona === trikona.key;
      button.classList.toggle("life-tabs__item--active", on);
      button.setAttribute("aria-pressed", on ? "true" : "false");
    });
    const heading = byId("house-planets-tiles").querySelector(".life-card__title");
    if (heading) heading.textContent = trikonaTheme(trikona);
    rows.forEach((row) => {
      row.wrap.hidden = !trikona.houses.includes(row.houses[0].house);
    });
    drawTrikonaChart(trikona);
  }

  function buildTrikonaTabs() {
    const hindi = summaryLangHi();
    byId("life-trikona-tabs").replaceChildren(
      ...TRIKONAS.map((trikona) => {
        const button = el("button", "life-tabs__item life-trikona-tab");
        button.type = "button";
        button.dataset.trikona = trikona.key;
        const name = hindi ? trikona.nameHi : trikona.name;
        button.textContent = name;
        button.setAttribute("aria-label", `${name}: ${trikonaTheme(trikona)}`);
        button.addEventListener("click", () => setTrikona(trikona.key));
        return button;
      })
    );
  }

  /* ---- Jump bar (js/jump-bar.js): Kundali, Houses, Yogas, Doshas, Karak Marak, Navatara, Mahadasha ---- */

  const jumpBar = global.SaptarishiJumpBar;

  /** The Mahadasha item follows its section, which kundali.js shows once the dasha is drawn. */
  function syncDashaItem() {
    const section = byId("planet-active-dasha-section");
    jumpBar.setHidden("dasha", !section || section.hidden);
  }

  function bindJumpBar() {
    jumpBar.bind();
    const dasha = byId("planet-active-dasha-section");
    if (dasha && "MutationObserver" in global) {
      new MutationObserver(syncDashaItem).observe(dasha, { attributes: true, attributeFilter: ["hidden"] });
    }
    syncDashaItem();
  }

  function bindControls() {
    const root = byId("life-areas");
    if (root.dataset.bound === "1") return;
    root.dataset.bound = "1";
    bindJumpBar();
  }

  /** The 12 houses; a payload without ``life_areas`` still lists them. */
  function houseEntries() {
    const listed = payload?.life_areas?.houses;
    if (Array.isArray(listed) && listed.length) return listed;
    return Object.keys(rowsByHouse).map((house) => {
      const sample = rowsByHouse[house][0];
      const name = formatHouseForList(houseFromTableRow(sample).for);
      return { house: Number(house), title: name, percent: sample.house_status_strength_percent, sources: [] };
    });
  }

  function render(nextPayload) {
    const housesHost = byId("house-planets-tiles");
    if (!housesHost) return;
    if (nextPayload !== payload || !state) {
      state = { trikona: state?.trikona || TRIKONAS[0].key, open: new Set() };
    }
    payload = nextPayload;
    rowsByHouse = groupPlanetsTableRowsByHouse(allRows());
    rows = [];
    bindControls();

    const entries = houseEntries().filter((entry) => rowsByHouse[entry.house]?.length);
    const head = el("div", "life-card__head");
    head.appendChild(el("h3", "life-card__title"));
    housesHost.replaceChildren(
      head,
      ...entries.map((entry) => {
        const wrap = createRow({
          key: `house-${entry.house}`,
          name: title(entry),
          percent: entry.percent,
          houses: [{ house: entry.house, sources: entry.sources || [] }],
          number: entry.house
        });
        wrap.querySelector(".life-row__btn").dataset.house = String(entry.house);
        return wrap;
      })
    );
    buildTrikonaTabs();
    setTrikona(state.trikona);
    global.SaptarishiTaraKarak?.render(payload);
    jumpBar.coveredTop();
  }

  /** Show the yoga and dosha counts on the jump bar once those lists are drawn. */
  function syncTabs(nextPayload) {
    [["yog", nextPayload?.kundali_yog?.yogas], ["dosh", nextPayload?.kundali_dosh?.dosh]].forEach(([tab, items]) => {
      const count = (Array.isArray(items) ? items : []).filter((item) => item?.present).length;
      jumpBar.setHidden(tab, !count);
      jumpBar.setBadge(tab, count);
    });
    syncDashaItem();
    if (!jumped && new URLSearchParams(global.location.search).get("section") === "yoga") {
      jumped = true;
      showYoga();
    }
  }

  let jumped = false;

  /** The Yoga menu opens the kundali with ``?section=yoga``: go straight to the yogas, with no glide. */
  function showYoga() {
    global.requestAnimationFrame(() => {
      const yogas = byId("kundali-yog-section");
      jumpBar.jumpTo(yogas && !yogas.hidden ? "yog" : "houses", "instant");
    });
  }

  /** The printed kundali carries every house reading, so build the ones not opened yet. */
  function preparePrint() {
    if (!payload) return;
    drawPrintTrikonas();
    rows.forEach(buildPanel);
    global.SaptarishiTaraKarak?.preparePrint();
    global.SaptarishiKundaliPrint?.render(payload);
  }
  global.addEventListener("beforeprint", preparePrint);

  global.SaptarishiLifeAreas = {
    render,
    syncTabs,
    preparePrint,
    helpers: { el, tone, percentText, TONE_WORDS }
  };
})(window);
