// Copyright © 2018-2026 Raviramamangalam Group Pvt Ltd. All rights reserved.
/** Kundali page: compare 2–5 births (lord strength table). */
(function kundaliComparePage() {
  const C = typeof SAPTARISHI_CONSTANTS !== "undefined" ? SAPTARISHI_CONSTANTS : null;
  const CU = window.SaptarishiCommonUtils || null;
  if (!C) return;
  const panel = document.getElementById("kundali-compare-panel");
  if (!panel) return;

  const COMPARE_MIN_BIRTHS = Number(C.KUNDALI_COMPARE_MIN_BIRTHS) || 2;
  const COMPARE_MAX_BIRTHS = Number(C.KUNDALI_COMPARE_MAX_BIRTHS) || 5;
  /** Extra birth rows in the compare panel (birth 1 is always the main form above). */
  const COMPARE_MIN_EXTRA_ROWS = Math.max(1, COMPARE_MIN_BIRTHS - 1);
  const COMPARE_MAX_EXTRA_ROWS = COMPARE_MAX_BIRTHS - 1;
  const COMPARE_PLACE_OPTIONS = (CU && CU.placePresetOptions)
    ? CU.placePresetOptions()
    : [
        { value: "", label: "Select Place…" },
        ...((C.BIRTH_PLACE_PRESETS || []).map((place) => ({ value: place, label: place }))),
        { value: C.PLACE_CUSTOM_VALUE, label: "Other…" }
      ];

  const compareToggleBtn = document.getElementById("compare-toggle-btn");
  const compareForm = document.getElementById("kundali-compare-form");
  const compareBirthsHost = document.getElementById("compare-births");
  const compareAddBtn = document.getElementById("compare-add-btn");
  const compareShowBtn = document.getElementById("compare-show-btn");
  const mainLeadEl = document.querySelector("#saptarishi.main-shell > p.lead");
  const resultsEl = document.getElementById("results");
  const singleResultsEl = document.getElementById("kundali-single-results");
  const page = window.SaptarishiKundaliPage || {};
  const lord = window.SaptarishiLordComparison;

  function showStatus(message, isError, isLimitError) {
    if (typeof page.showStatus === "function") {
      page.showStatus(message, isError, isLimitError);
    }
  }

  function showLoading() {
    if (typeof page.showLoading === "function") page.showLoading();
  }

  function formatError(err) {
    if (typeof page.formatError === "function") return page.formatError(err);
    return { text: String(err?.message || err), limitReached: false };
  }

  function getApiOrigin() {
    if (typeof page.getApiOrigin === "function") return page.getApiOrigin();
    if (CU && CU.getApiOrigin) return CU.getApiOrigin(C);
    return String(C.PRODUCTION_API_ORIGIN).replace(/\/$/, "");
  }

  async function parseApiJsonResponse(response) {
    if (CU && CU.parseApiJsonResponse) {
      return CU.parseApiJsonResponse(response, {
        restartHint: `Restart Flask on port ${C.FLASK_PORT}.`
      });
    }
    const text = await response.text();
    return JSON.parse(text);
  }

  function normalizeCompareTime(timeS) {
    const raw = String(timeS || "").trim();
    if (/^\d{2}:\d{2}$/.test(raw)) return raw;
    if (/^\d{2}:\d{2}:\d{2}$/.test(raw)) return raw.slice(0, 5);
    return raw;
  }

  function setResultsView(mode) {
    if (singleResultsEl) singleResultsEl.hidden = mode === "compare";
  }

  function birthViewSelectKey(view) {
    if (typeof SaptarishiAuth !== "undefined" && SaptarishiAuth.openBirthViewKey) {
      return SaptarishiAuth.openBirthViewKey(view);
    }
    if (typeof SaptarishiAuth !== "undefined" && SaptarishiAuth.birthViewKey) {
      return SaptarishiAuth.birthViewKey(view);
    }
    if (!view || !view.name) return "";
    return String(view.name || "")
      .trim()
      .toLowerCase();
  }

  function birthViewOptionLabel(view) {
    if (!view) return "";
    if (view.name) return view.name;
    const when = [view.date, view.time].filter(Boolean).join(" ");
    return when || view.place || "Saved birth details";
  }

  function getSavedBirthViews() {
    if (typeof SaptarishiAuth === "undefined") return [];
    if (SaptarishiAuth.getOpenBirthViews) return SaptarishiAuth.getOpenBirthViews();
    if (SaptarishiAuth.getBirthViews) return SaptarishiAuth.getBirthViews();
    return [];
  }

  function populateCompareSavedSelect(selectEl, selectedKey) {
    if (!selectEl) return;
    const views = getSavedBirthViews();
    const previous = selectedKey || selectEl.value;
    selectEl.replaceChildren();
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = views.length ? "Select saved name…" : "No saved birth details yet";
    selectEl.appendChild(placeholder);
    views.forEach((view) => {
      const key = birthViewSelectKey(view);
      if (!key) return;
      const opt = document.createElement("option");
      opt.value = key;
      const owner = String(view.owner_name || "").trim();
      const detail = [view.date, view.place, owner].filter(Boolean).join(" · ");
      opt.textContent = detail
        ? `${birthViewOptionLabel(view)} (${detail})`
        : birthViewOptionLabel(view);
      selectEl.appendChild(opt);
    });
    if (previous && [...selectEl.options].some((o) => o.value === previous)) {
      selectEl.value = previous;
    }
  }

  function refreshCompareSavedDropdowns() {
    compareBirthsHost.querySelectorAll(".compare-saved-birth").forEach((selectEl) => {
      populateCompareSavedSelect(selectEl);
    });
  }

  function applySavedBirthToCompareRow(rowEl, view) {
    if (!rowEl || !view || typeof SaptarishiAuth === "undefined") return;
    SaptarishiAuth.applyDefaultBirthToForm(
      {
        placePreset: rowEl.querySelector(".compare-place-preset"),
        placeCustom: rowEl.querySelector(".compare-place-custom"),
        customWrap: rowEl.querySelector(".compare-custom-place-wrap"),
        birthDate: rowEl.querySelector(".compare-birth-date"),
        birthTime: rowEl.querySelector(".compare-birth-time"),
        birthName: rowEl.querySelector(".compare-birth-name"),
        placeCustomValue: C.PLACE_CUSTOM_VALUE
      },
      view
    );
  }

  function applyCompareSavedSelection(rowEl) {
    const selectEl = rowEl.querySelector(".compare-saved-birth");
    const saveWrap = rowEl.querySelector(".compare-save-wrap");
    const saveInput = rowEl.querySelector(".compare-save-birth");
    const key = String(selectEl?.value || "").trim();
    if (saveWrap) saveWrap.hidden = Boolean(key);
    if (saveInput && !key) saveInput.checked = true;
    if (!key) return;
    const view = getSavedBirthViews().find((entry) => birthViewSelectKey(entry) === key);
    if (view) applySavedBirthToCompareRow(rowEl, view);
  }

  function getCompareRowBirthInput(rowEl) {
    const selectEl = rowEl.querySelector(".compare-saved-birth");
    const key = String(selectEl?.value || "").trim();
    if (key) {
      const view = getSavedBirthViews().find((entry) => birthViewSelectKey(entry) === key);
      if (view) {
        return {
          name: String(view.name || "").trim(),
          date: String(view.date || "").trim(),
          time: String(view.time || "").trim(),
          place: String(view.place || "").trim(),
          save: false
        };
      }
    }
    const saveInput = rowEl.querySelector(".compare-save-birth");
    return {
      name: rowEl.querySelector(".compare-birth-name")?.value?.trim() || "",
      date: rowEl.querySelector(".compare-birth-date")?.value?.trim() || "",
      time: rowEl.querySelector(".compare-birth-time")?.value?.trim() || "",
      place: getPlaceFromCompareRow(rowEl),
      save: !saveInput || saveInput.checked
    };
  }

  function buildPlaceSelectElement(selectedValue) {
    const select = document.createElement("select");
    select.className = "compare-place-preset";
    for (const opt of COMPARE_PLACE_OPTIONS) {
      const option = document.createElement("option");
      option.value = opt.value;
      option.textContent = opt.label;
      if (opt.value === selectedValue) option.selected = true;
      select.appendChild(option);
    }
    return select;
  }

  function getPlaceFromCompareRow(rowEl) {
    const preset = rowEl.querySelector(".compare-place-preset");
    const custom = rowEl.querySelector(".compare-place-custom");
    if (CU && CU.getPlaceFromPresetOrCustom) {
      return CU.getPlaceFromPresetOrCustom(preset, custom, C.PLACE_CUSTOM_VALUE);
    }
    if (!preset) return "";
    return preset.value === C.PLACE_CUSTOM_VALUE ? (custom && custom.value.trim()) || "" : preset.value.trim();
  }

  function syncCompareCustomPlace(rowEl) {
    const preset = rowEl.querySelector(".compare-place-preset");
    const wrap = rowEl.querySelector(".compare-custom-place-wrap");
    const custom = rowEl.querySelector(".compare-place-custom");
    if (CU && CU.syncCustomPlaceVisibility) {
      CU.syncCustomPlaceVisibility(preset, wrap, custom, C.PLACE_CUSTOM_VALUE);
      return;
    }
    const isCustom = preset && preset.value === C.PLACE_CUSTOM_VALUE;
    if (wrap) wrap.hidden = !isCustom;
    if (!isCustom && custom) custom.value = "";
  }

  function createCompareBirthRow(index) {
    const row = document.createElement("div");
    row.className = "kundali-compare-birth search-form kundali-form";
    row.dataset.birthIndex = String(index);

    const savedField = document.createElement("div");
    savedField.className = "form-field compare-saved-wrap";
    const savedLabel = document.createElement("label");
    if (window.SaptarishiI18n) window.SaptarishiI18n.bind(savedLabel, "form.savedBirth");
    else savedLabel.textContent = "Saved birth details";
    const savedSelect = document.createElement("select");
    savedSelect.className = "compare-saved-birth";
    populateCompareSavedSelect(savedSelect);
    savedField.append(savedLabel, savedSelect);

    const nameField = document.createElement("div");
    nameField.className = "form-field compare-name-wrap";
    const nameLabel = document.createElement("label");
    if (window.SaptarishiI18n) window.SaptarishiI18n.bind(nameLabel, "form.name");
    else nameLabel.textContent = "Name";
    const nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.className = "compare-birth-name";
    nameInput.maxLength = 120;
    if (window.SaptarishiI18n) window.SaptarishiI18n.bind(nameInput, "form.enterName", "placeholder");
    else nameInput.placeholder = "Enter name";
    nameField.append(nameLabel, nameInput);

    const placeField = document.createElement("div");
    placeField.className = "form-field";
    const placeLabel = document.createElement("label");
    if (window.SaptarishiI18n) window.SaptarishiI18n.bind(placeLabel, "form.place");
    else placeLabel.textContent = "Place";
    placeField.appendChild(placeLabel);
    const placeSelect = buildPlaceSelectElement("");
    placeField.appendChild(placeSelect);

    const customWrap = document.createElement("div");
    customWrap.className = "form-field compare-custom-place-wrap";
    customWrap.hidden = true;
    const customLabel = document.createElement("label");
    if (window.SaptarishiI18n) window.SaptarishiI18n.bind(customLabel, "form.customPlace");
    else customLabel.textContent = "Custom Place";
    const customInput = document.createElement("input");
    customInput.type = "text";
    customInput.className = "compare-place-custom";
    customInput.maxLength = C.MAX_PLACE_QUERY_LENGTH;
    if (window.SaptarishiI18n) window.SaptarishiI18n.bind(customInput, "form.customPlaceholder", "placeholder");
    else customInput.placeholder = C.PLACE_CUSTOM_PLACEHOLDER || "Type city and country.";
    customWrap.append(customLabel, customInput);

    const dateField = document.createElement("div");
    dateField.className = "form-field";
    const dateLabel = document.createElement("label");
    if (window.SaptarishiI18n) window.SaptarishiI18n.bind(dateLabel, "form.date");
    else dateLabel.textContent = "Date";
    dateField.appendChild(dateLabel);
    const dateInput = document.createElement("input");
    dateInput.type = "date";
    dateInput.className = "compare-birth-date";
    dateInput.required = true;
    dateField.appendChild(dateInput);

    const timeField = document.createElement("div");
    timeField.className = "form-field";
    const timeLabel = document.createElement("label");
    if (window.SaptarishiI18n) window.SaptarishiI18n.bind(timeLabel, "form.time");
    else timeLabel.textContent = "Time";
    timeField.appendChild(timeLabel);
    const timeInput = document.createElement("input");
    timeInput.type = "time";
    timeInput.step = "1";
    timeInput.className = "compare-birth-time";
    timeField.appendChild(timeInput);

    const removeField = document.createElement("div");
    removeField.className = "form-field form-field--submit kundali-compare-birth__remove-wrap";
    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "btn-secondary";
    if (window.SaptarishiI18n) window.SaptarishiI18n.bind(removeBtn, "form.remove");
    else removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", () => {
      if (compareBirthsHost.querySelectorAll(".kundali-compare-birth").length <= COMPARE_MIN_EXTRA_ROWS) {
        showStatus(
          window.SaptarishiI18n
            ? window.SaptarishiI18n.tf("form.compareMin", { count: COMPARE_MIN_EXTRA_ROWS })
            : `At least ${COMPARE_MIN_EXTRA_ROWS} more birth is required for compare.`,
          true
        );
        return;
      }
      row.remove();
      renumberCompareBirths();
      updateCompareAddButton();
      updateCompareRemoveButtons();
    });
    removeField.appendChild(removeBtn);

    const saveField = document.createElement("div");
    saveField.className = "form-field form-field--save compare-save-wrap";
    const saveLabel = document.createElement("label");
    saveLabel.className = "save-birth-label";
    const saveInput = document.createElement("input");
    saveInput.type = "checkbox";
    saveInput.className = "save-birth-check compare-save-birth";
    saveInput.checked = true;
    const saveText = document.createElement("span");
    if (window.SaptarishiI18n) window.SaptarishiI18n.bind(saveText, "form.save");
    else saveText.textContent = "Save";
    saveLabel.append(saveInput, document.createTextNode(" "), saveText);
    saveField.appendChild(saveLabel);

    placeSelect.addEventListener("change", () => syncCompareCustomPlace(row));
    savedSelect.addEventListener("change", () => applyCompareSavedSelection(row));

    row.append(savedField, nameField, placeField, customWrap, dateField, timeField, saveField, removeField);
    if (CU && CU.enhanceBirthChooser) CU.enhanceBirthChooser(row);
    return row;
  }

  function updateCompareRemoveButtons() {
    const rows = compareBirthsHost.querySelectorAll(".kundali-compare-birth");
    const showRemove = rows.length > COMPARE_MIN_EXTRA_ROWS;
    rows.forEach((row) => {
      const wrap = row.querySelector(".kundali-compare-birth__remove-wrap");
      if (wrap) wrap.hidden = !showRemove;
    });
  }

  function renumberCompareBirths() {
    compareBirthsHost.querySelectorAll(".kundali-compare-birth").forEach((row, idx) => {
      row.dataset.birthIndex = String(idx + 1);
    });
  }

  function updateCompareAddButton() {
    if (!compareAddBtn) return;
    const count = compareBirthsHost.querySelectorAll(".kundali-compare-birth").length;
    compareAddBtn.disabled = count >= COMPARE_MAX_EXTRA_ROWS;
    compareAddBtn.textContent =
      count >= COMPARE_MAX_EXTRA_ROWS
        ? `+ Add More (max ${COMPARE_MAX_BIRTHS} births)`
        : "+ Add More";
  }

  function initCompareBirthRows() {
    compareBirthsHost.replaceChildren();
    compareBirthsHost.appendChild(createCompareBirthRow(1));
    updateCompareAddButton();
    updateCompareRemoveButtons();
  }

  function getMainBirthInput() {
    if (typeof page.getMainBirthInput === "function") {
      return page.getMainBirthInput();
    }
    return { date: "", time: "", place: "" };
  }

  function validateMainBirthForm() {
    if (typeof page.validateMainBirthForm === "function") {
      return page.validateMainBirthForm();
    }
    return "Enter birth details in the form above.";
  }

  function validateCompareBirthRow(rowEl, index) {
    const input = getCompareRowBirthInput(rowEl);
    const savedKey = String(rowEl.querySelector(".compare-saved-birth")?.value || "").trim();
    const prefix = `Birth ${index}: `;
    if (savedKey) {
      if (!input.date || !input.time || !input.place) {
        return `${prefix}saved birth details are incomplete.`;
      }
      return null;
    }
    if (CU && CU.validateBirthDetailsInput) {
      const preset = rowEl.querySelector(".compare-place-preset");
      return CU.validateBirthDetailsInput({
        requireName: input.save !== false,
        emptyNameMessage: "Enter a name for new birth details.",
        name: input.name,
        place: input.place,
        date: input.date,
        time: input.time,
        messagePrefix: prefix,
        allowCustom: preset && preset.value === C.PLACE_CUSTOM_VALUE
      });
    }
    if (!input.name && (input.save !== false)) return `${prefix}enter a name for new birth details.`;
    if (!input.place) return `${prefix}Select Place.`;
    if (!input.date || !input.time) return `${prefix}Select Day, Month, and Year.`;
    return null;
  }

  function collectCompareInputs() {
    const mainErr = validateMainBirthForm();
    if (mainErr) {
      return { error: `Birth 1 (form above): ${mainErr}`, inputs: [] };
    }
    const inputs = [getMainBirthInput()];
    const rows = [...compareBirthsHost.querySelectorAll(".kundali-compare-birth")];
    for (let i = 0; i < rows.length; i += 1) {
      const err = validateCompareBirthRow(rows[i], i + 2);
      if (err) return { error: err, inputs: [] };
      const rowInput = getCompareRowBirthInput(rows[i]);
      inputs.push({
        name: rowInput.name,
        date: rowInput.date,
        time: rowInput.time,
        place: rowInput.place,
        save: rowInput.save !== false
      });
    }
    if (inputs.length < COMPARE_MIN_BIRTHS) {
      return {
        error: `Add at least ${COMPARE_MIN_EXTRA_ROWS} more birth below to compare.`,
        inputs: []
      };
    }
    return { error: null, inputs };
  }

  async function fetchKundaliCompareReport(births) {
    const path = C.API_KUNDALI_COMPARE_PATH;
    const body = JSON.stringify({
      births: births.map((input) => ({
        name: input.name || "",
        date: input.date,
        time: normalizeCompareTime(input.time),
        place: input.place,
        save: input.save !== false
      })),
      house_system: C.DEFAULT_HOUSE_SYSTEM
    });
    if (typeof SaptarishiAuth !== "undefined" && SaptarishiAuth.apiFetch) {
      const payload = await SaptarishiAuth.apiFetch(path, {
        method: "POST",
        body
      });
      SaptarishiAuth.updateUserFromApiPayload(payload);
      return payload;
    }
    const response = await fetch(`${getApiOrigin()}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body
    });
    const payload = await parseApiJsonResponse(response);
    if (!response.ok) {
      throw new Error(payload.error || `HTTP ${response.status}`);
    }
    return payload;
  }

  async function handleCompareShow() {
    const collected = collectCompareInputs();
    if (collected.error) {
      showStatus(collected.error, true);
      return;
    }

    if (typeof SaptarishiAuth !== "undefined" && SaptarishiAuth.requireLoginForCharts) {
      const ok = await SaptarishiAuth.requireLoginForCharts({
        message: "Register or sign in to compare kundalis."
      });
      if (!ok) {
        showStatus(
          window.SaptarishiI18n ? window.SaptarishiI18n.t("form.compareSignIn") : "Register or sign in to compare kundalis.",
          true
        );
        return;
      }
    }

    showLoading();
    if (resultsEl) resultsEl.hidden = true;
    const lordSection = document.getElementById("lord-comparison-section");
    if (lordSection) lordSection.hidden = true;

    try {
      if (window.SaptarishiKundaliView?.ensurePlanetDatabase) {
        await window.SaptarishiKundaliView.ensurePlanetDatabase();
      }
      const payload = await fetchKundaliCompareReport(collected.inputs);
      const comparison = payload.lord_comparison_table || {};
      const lordRef = window.SaptarishiLordComparison;
      setResultsView("compare");
      if (lordRef) {
        lordRef.setChrome("compare");
        lordRef.renderTable(comparison);
      }
      if (!comparison.rows?.length) {
        if (resultsEl) resultsEl.hidden = true;
        showStatus(
          window.SaptarishiI18n ? window.SaptarishiI18n.t("form.compareEmpty") : "No lord strength data returned for these births.",
          true
        );
        return;
      }
      if (resultsEl) resultsEl.hidden = false;
      showStatus(
        payload.ui_status_message ||
          `Compared ${collected.inputs.length} births — lord strength table below.`
      );
    } catch (err) {
      const formatted = formatError(err);
      if (typeof SaptarishiAuth !== "undefined" && err.status === 401) {
        SaptarishiAuth.clearSession();
      }
      showStatus(formatted.text, true, formatted.limitReached);
      if (formatted.limitReached && typeof SaptarishiAuth !== "undefined") {
        await SaptarishiAuth.handlePremiumRequired(err);
      }
    }
  }

  function isCompareAdmin() {
    return (
      typeof SaptarishiAuth !== "undefined" &&
      typeof SaptarishiAuth.isAdmin === "function" &&
      SaptarishiAuth.isAdmin()
    );
  }

  function syncCompareToggleVisibility() {
    const admin = isCompareAdmin();
    if (compareToggleBtn) compareToggleBtn.hidden = !admin;
    if (!admin) {
      panel.hidden = true;
      if (compareToggleBtn) compareToggleBtn.setAttribute("aria-expanded", "false");
      if (mainLeadEl) mainLeadEl.hidden = false;
    }
  }

  syncCompareToggleVisibility();
  window.addEventListener("saptarishi-auth-changed", syncCompareToggleVisibility);

  if (compareToggleBtn) {
    compareToggleBtn.addEventListener("click", () => {
      if (!isCompareAdmin()) return;
      const show = panel.hidden;
      panel.hidden = !show;
      compareToggleBtn.setAttribute("aria-expanded", show ? "true" : "false");
      if (mainLeadEl) mainLeadEl.hidden = show;
      if (show) {
        if (!compareBirthsHost.childElementCount) initCompareBirthRows();
        refreshCompareSavedDropdowns();
        if (typeof page.refreshSavedViews === "function") page.refreshSavedViews();
      }
    });
  }

  if (compareAddBtn) {
    compareAddBtn.addEventListener("click", () => {
      const count = compareBirthsHost.querySelectorAll(".kundali-compare-birth").length;
      if (count >= COMPARE_MAX_EXTRA_ROWS) return;
      compareBirthsHost.appendChild(createCompareBirthRow(count + 1));
      renumberCompareBirths();
      updateCompareAddButton();
      updateCompareRemoveButtons();
    });
  }

  const runCompareShow = async (event) => {
    event.preventDefault();
    await handleCompareShow();
  };
  const guardedCompareShow =
    CU && CU.singleFlightSubmit ? CU.singleFlightSubmit(runCompareShow) : runCompareShow;

  if (compareShowBtn) {
    compareShowBtn.addEventListener("click", guardedCompareShow);
  }

  if (compareForm) {
    compareForm.addEventListener("submit", guardedCompareShow);
  }

  window.SaptarishiKundaliCompare = {
    refreshSavedDropdowns: refreshCompareSavedDropdowns
  };

})();
