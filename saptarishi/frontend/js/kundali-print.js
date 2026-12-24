// Copyright © 2018-2026 Raviramamangalam Group Pvt Ltd. All rights reserved.
/**
 * Kundali PDF only: the D9, D10, D30 and D60 charts with each planet's place in them, every
 * column of the planets table, each planet's reading, and the transit chart. On screen these
 * sit behind the chart picker or are not shown, so they are built when the PDF is asked for.
 * Uses the shared helpers of kundali.js and life-areas.js, which calls ``render``.
 */
(function kundaliPrint(global) {
  const DIVISIONAL_KEYS = ["D9", "D10", "D30", "D60"];
  /** The planets table is too wide for A4, so it prints as two; each starts with the planet. */
  const TABLE_PARTS = [
    ["aspected_by", "planets_conjunction", "nakshatra", "house", "house_rashi", "house_lord", "degree"],
    [
      "dasha_age", "karakwaqt", "is_planet_in_6_8_12_house", "benefic_position",
      "graha_bala", "navatara", "is_planet_at_death_degree", "is_planet_lagna_lord_enemy"
    ]
  ];

  const byId = (id) => document.getElementById(id);
  const el = (...args) => global.SaptarishiLifeAreas.helpers.el(...args);

  function heading(key) {
    const row = el("div", "life-title-row");
    row.appendChild(el("h2", "life-title", uiText(key)));
    return row;
  }

  function chartBox(className, title, source) {
    const box = el("div", className);
    const host = el("div", "kundali-chart-host");
    box.append(el("div", "life-trikona-print__name", title), host);
    renderKundaliChart(buildNorthIndianChartFromPayload(source), host, { houseHits: false });
    return box;
  }

  function table(headers, rows) {
    const node = el("table", "kundali-print-table");
    const head = el("thead");
    const headRow = el("tr");
    headers.forEach((text) => headRow.appendChild(el("th", "", text)));
    head.appendChild(headRow);
    const body = el("tbody");
    body.append(...rows);
    node.append(head, body);
    return node;
  }

  /* ---- D9, D10, D30, D60 ---- */

  function rashiText(planet) {
    const english = toTitleCaseWords(planet.rashi_english || "");
    const sanskrit = toTitleCaseWords(planet.rashi_sanskrit || "");
    return chartText(sanskrit ? `${english} (${sanskrit})` : english);
  }

  function placeRow(name, charts) {
    const row = el("tr");
    row.appendChild(el("th", "", chartText(toTitleCaseWords(name))));
    charts.forEach((chart) => {
      const planet = chart.planets.find((item) => normalizeText(item.name) === name);
      const text = planet ? `${rashiText(planet)} · ${uiTextFmt("life.house", { house: planet.whole_sign_house })}` : "—";
      row.appendChild(el("td", "", text));
    });
    return row;
  }

  function renderDivisional(host, payload) {
    const all = Array.isArray(payload.divisional_charts) ? payload.divisional_charts : [];
    const charts = DIVISIONAL_KEYS.map((key) => all.find((chart) => chart?.key === key)).filter(
      (chart) => Array.isArray(chart?.planets) && chart.planets.length
    );
    host.replaceChildren();
    if (!charts.length) return;
    const grid = el("div", "life-trikona-print");
    charts.forEach((chart) => {
      const { source } = chartSourceForMainSelection(payload, chart.key);
      grid.appendChild(chartBox("life-trikona-print__item", uiText(`chart.${chart.key.toLowerCase()}`), source));
    });
    const names = charts[0].planets.map((planet) => normalizeText(planet.name));
    host.append(
      heading("print.divisional"),
      grid,
      table([uiText("col.planet"), ...charts.map((chart) => chart.key)], names.map((name) => placeRow(name, charts)))
    );
  }

  /* ---- Planets ---- */

  function planetTables(rows) {
    const drawn = document.createElement("tbody");
    renderPlanetsTableWithColors(drawn, rows, { allRows: lastKundaliPayload?.planets_table });
    const headers = [...document.querySelectorAll("#planets-table thead th")].map((th) => {
      const copy = th.cloneNode(true);
      copy.querySelectorAll("button").forEach((button) => button.remove());
      return copy.textContent.trim();
    });
    const indexOf = (key) => KUNDALI_PLANETS_TABLE_COLUMNS.findIndex((col) => (col.key || col.type) === key);
    // The house number alone: what each house stands for is a long list, and Houses covers it.
    [...drawn.rows].forEach((row, index) => {
      row.cells[indexOf("house")].textContent = houseFromTableRow(rows[index]).number;
    });
    return TABLE_PARTS.map((keys) => {
      const indexes = [0, ...keys.map(indexOf)];
      return table(
        indexes.map((index) => headers[index]),
        [...drawn.rows].map((source) => {
          const row = el("tr");
          indexes.forEach((index) => row.appendChild(source.cells[index].cloneNode(true)));
          return row;
        })
      );
    });
  }

  function renderPlanets(host, payload) {
    const rows = (payload.planets_table || []).filter((row) => normalizeText(row.planet));
    host.replaceChildren();
    if (!rows.length) return;
    const [placeTable, stateTable] = planetTables(rows);
    host.append(heading("print.planets"), placeTable);
    // Between the tables: it fills the room left when the second one starts a new page.
    const transit = transitChartSource(payload.planet_transit);
    if (transit) {
      host.appendChild(
        chartBox("life-trikona-print__item kundali-print-transit", transitMenuLabel(payload.planet_transit), transit)
      );
    }
    host.appendChild(stateTable);
    rows.forEach((row) => {
      const box = el("div", "kundali-print-planet");
      renderPlanetGridDescription(box, payload.planet_grid_descriptions, row.planet);
      // Its book results are already printed under the house it rules or sits in.
      box.querySelectorAll(".house-planets-sheet__pc").forEach((part) => part.remove());
      if (box.childElementCount) host.appendChild(box);
    });
  }

  function render(payload) {
    const charts = byId("kundali-print-charts");
    const planets = byId("kundali-print-planets");
    if (!payload || !charts || !planets) return;
    renderDivisional(charts, payload);
    renderPlanets(planets, payload);
  }

  global.SaptarishiKundaliPrint = { render };
})(window);
