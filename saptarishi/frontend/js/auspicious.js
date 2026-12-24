// Copyright © 2018-2026 Raviramamangalam Group Pvt Ltd. All rights reserved.
/** Auspicious page (loaded after kundali.js on auspicious.html). */
(function auspiciousPage() {
  const AC = typeof SAPTARISHI_CONSTANTS !== "undefined" ? SAPTARISHI_CONSTANTS : null;
  const CU = window.SaptarishiCommonUtils || null;
  if (!AC) return;

  const optionsView = document.getElementById("auspicious-options-view");
  const rangeView = document.getElementById("auspicious-range-view");
  const optionsGrid = optionsView && optionsView.querySelector(".auspicious-grid");
  const backBtn = document.getElementById("auspicious-back-btn");
  const MUHURTA_KEYS = {
    "Baby Birth": "muhurta.baby",
    Marriage: "muhurta.marriage",
    "Buy Home": "muhurta.home",
    "Buy Vehicle": "muhurta.vehicle",
    Travelling: "muhurta.travel",
    "Business Start": "muhurta.business",
    Naming: "muhurta.naming",
    "Job Joining": "muhurta.job",
    Mundan: "muhurta.mundan"
  };
  const selectedTitleEl = document.getElementById("auspicious-selected-title");
  const leadOptionEl = document.getElementById("auspicious-lead-option");
  const auspiciousForm = document.getElementById("auspicious-form");
  const auspiciousStatusEl = document.getElementById("status");
  const auspiciousResultsEl = document.getElementById("results");
  const auspiciousScanResultsEl = document.getElementById("auspicious-scan-results");
  const auspiciousPlacePreset = document.getElementById("place-preset");
  const auspiciousCustomWrap = document.getElementById("custom-place-wrap");
  const auspiciousPlaceCustom = document.getElementById("place-custom");
  const dateFrom = document.getElementById("date-from");
  const dateTo = document.getElementById("date-to");
  let selectedOption = "";

  function formatDateInputValue(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function addMonthsToDate(date, months) {
    const result = new Date(date.getTime());
    result.setMonth(result.getMonth() + months);
    return result;
  }

  function setDefaultAuspiciousDateRange() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (dateFrom && !dateFrom.value) {
      dateFrom.value = formatDateInputValue(today);
    }
    if (dateTo && !dateTo.value) {
      dateTo.value = formatDateInputValue(addMonthsToDate(today, 1));
    }
    if (CU && CU.refreshBirthChooserDisplays && auspiciousForm) {
      CU.refreshBirthChooserDisplays(auspiciousForm);
    }
  }

  function getFlaskApiOrigin() {
    if (CU && CU.getApiOrigin) return CU.getApiOrigin(AC);
    return String(AC.PRODUCTION_API_ORIGIN).replace(/\/$/, "");
  }

  function showAuspiciousStatus(message, isError, isLimitError) {
    if (CU && CU.setStatusMessage) {
      CU.setStatusMessage(auspiciousStatusEl, message, isError, isLimitError);
      return;
    }
    if (!auspiciousStatusEl) return;
    const text = message || "";
    auspiciousStatusEl.textContent = text;
    auspiciousStatusEl.hidden = !text;
    auspiciousStatusEl.classList.toggle("error", Boolean(isError));
    auspiciousStatusEl.classList.toggle("status--limit", Boolean(isLimitError));
  }

  function showAuspiciousLoading() {
    if (CU && CU.startStatusLoading) {
      CU.startStatusLoading(auspiciousStatusEl, showAuspiciousStatus);
      return;
    }
    showAuspiciousStatus("Loading…");
  }

  function stripPerIpWording(message) {
    if (CU && CU.removePerIpText) return CU.removePerIpText(message);
    return String(message || "").replace(/\s*\(\d+\s+per\s+IP\s+address\)/gi, "");
  }

  function formatAuspiciousLoadError(err) {
    if (CU && CU.formatApiLoadError) {
      return CU.formatApiLoadError(err, {
        failurePrefix: "Failed to load auspicious times",
        limitReachedFallback: "Free auspicious limit reached."
      });
    }
    const msg = stripPerIpWording(err?.message || "Request failed");
    return { text: `Failed to load auspicious times: ${msg}`, limitReached: false };
  }

  function getPlaceFromForm() {
    if (CU && CU.getPlaceFromPresetOrCustom) {
      return CU.getPlaceFromPresetOrCustom(
        auspiciousPlacePreset,
        auspiciousPlaceCustom,
        AC.PLACE_CUSTOM_VALUE
      );
    }
    if (!auspiciousPlacePreset) return "";
    if (auspiciousPlacePreset.value === AC.PLACE_CUSTOM_VALUE) {
      return (auspiciousPlaceCustom && auspiciousPlaceCustom.value.trim()) || "";
    }
    return auspiciousPlacePreset.value.trim();
  }

  async function parseApiJsonResponse(response) {
    const text = await response.text();
    try {
      return JSON.parse(text);
    } catch {
      const hint =
        `API returned HTML (HTTP ${response.status}). ` +
        `Restart the Flask container on port ${AC.FLASK_PORT} after code updates.`;
      throw new Error(hint);
    }
  }

  function inclusiveDaySpan(fromIso, toIso) {
    const from = new Date(`${fromIso}T00:00:00`);
    const to = new Date(`${toIso}T00:00:00`);
    if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) return null;
    return Math.floor((to - from) / 86400000) + 1;
  }

  function validateAuspiciousFormInput(place) {
    if (CU && CU.validateBirthPlaceValue) {
      const placeErr = CU.validateBirthPlaceValue(place, {
        allowCustom: auspiciousPlacePreset && auspiciousPlacePreset.value === AC.PLACE_CUSTOM_VALUE
      });
      if (placeErr) return placeErr;
    } else if (!place) {
      return "Select Place.";
    }
    if (!dateFrom.value || !dateTo.value) return "From and to dates are required.";
    if (dateTo.value < dateFrom.value) return "To date must be on or after from date.";
    const maxDays = Number(AC.AUSPICIOUS_MAX_RANGE_DAYS) || 365 * 2;
    const span = inclusiveDaySpan(dateFrom.value, dateTo.value);
    if (span != null && span > maxDays) {
      return `Date range is limited to 2 years (max ${maxDays} days). Shorten From/To and try again.`;
    }
    return null;
  }

  function syncCustomPlaceFieldVisibility() {
    if (CU && CU.syncCustomPlaceVisibility) {
      CU.syncCustomPlaceVisibility(
        auspiciousPlacePreset,
        auspiciousCustomWrap,
        auspiciousPlaceCustom,
        AC.PLACE_CUSTOM_VALUE
      );
      return;
    }
    const isCustom = auspiciousPlacePreset.value === AC.PLACE_CUSTOM_VALUE;
    if (auspiciousCustomWrap) auspiciousCustomWrap.hidden = !isCustom;
    if (!isCustom && auspiciousPlaceCustom) auspiciousPlaceCustom.value = "";
  }

  async function fetchAuspiciousJsonFromApi(dateFromValue, dateToValue, place, rankBy) {
    const params = new URLSearchParams({
      date_from: dateFromValue,
      date_to: dateToValue,
      place,
      house_system: AC.DEFAULT_HOUSE_SYSTEM
    });
    if (rankBy === "yoga" || rankBy === "charts") params.set("rank_by", rankBy);
    const path = `${AC.API_AUSPICIOUS_PATH}?${params}`;
    if (typeof SaptarishiAuth !== "undefined") {
      if (SaptarishiAuth.fetchAuspicious) {
        return SaptarishiAuth.fetchAuspicious(
          path,
          dateFromValue,
          dateToValue,
          place
        );
      }
      const payload = await SaptarishiAuth.apiFetch(path);
      SaptarishiAuth.updateUserFromApiPayload(payload);
      return payload;
    }
    const response = await fetch(`${getFlaskApiOrigin()}${path}`);
    const payload = await parseApiJsonResponse(response);
    if (!response.ok) {
      throw new Error(payload.error || `HTTP ${response.status}`);
    }
    return payload;
  }

  let lastAuspiciousPayload = null;

  function muhurtaLabel(option) {
    const key = MUHURTA_KEYS[option];
    const I18N = window.SaptarishiI18n;
    if (key && I18N && I18N.t) return I18N.t(key);
    return option || (I18N && I18N.t ? I18N.t("muhurta.crumb") : "Muhurta");
  }

  function renderAuspiciousResponseIntoPage(payload) {
    lastAuspiciousPayload = payload || null;
    const rankBy = String(payload?.rank_by || "").trim().toLowerCase();
    const focusResult = rankBy === "yoga";
    const summaryRenderer = window.SaptarishiKundaliView?.renderSummaryTable;
    if (summaryRenderer && !focusResult) {
      summaryRenderer(document.querySelector("#summary-table tbody"), payload.summary_table);
    }
    if (auspiciousScanResultsEl) auspiciousScanResultsEl.hidden = focusResult;
    const lord = window.SaptarishiLordComparison;
    if (lord) {
      lord.setChrome(rankBy === "yoga" || rankBy === "charts" ? rankBy : "top");
      lord.renderTable(payload.lord_comparison_table || {});
    }

    if (auspiciousResultsEl) auspiciousResultsEl.hidden = false;
    if (rangeView) rangeView.classList.add("is-showing-results");
    showAuspiciousStatus("");
  }

  async function handleAuspiciousFormSubmit(event) {
    event.preventDefault();
    const currentOption =
      selectedOption ||
      (auspiciousForm && auspiciousForm.dataset.option) ||
      (selectedTitleEl && selectedTitleEl.textContent) ||
      "";
    if (String(currentOption).trim() !== "Baby Birth") {
      if (auspiciousResultsEl) auspiciousResultsEl.hidden = true;
      const lordSection = document.getElementById("lord-comparison-section");
      if (lordSection) lordSection.hidden = true;
      showAuspiciousStatus("Feature not implemented. Coming soon…");
      return;
    }

    const place = getPlaceFromForm();
    const validationError = validateAuspiciousFormInput(place);
    if (validationError) {
      showAuspiciousStatus(validationError, true);
      return;
    }

    if (typeof SaptarishiAuth !== "undefined" && SaptarishiAuth.requireLoginForCharts) {
      const ok = await SaptarishiAuth.requireLoginForCharts({
        message: "Register or sign in to run an auspicious scan."
      });
      if (!ok) {
        showAuspiciousStatus("Register or sign in to run an auspicious scan.", true);
        return;
      }
    }

    showAuspiciousLoading();
    if (auspiciousResultsEl) auspiciousResultsEl.hidden = true;
    const lordSection = document.getElementById("lord-comparison-section");
    if (lordSection) lordSection.hidden = true;
    const submitId = event.submitter && event.submitter.id;
    const rankBy = submitId === "submit-charts-btn"
      ? "charts"
      : submitId === "submit-yoga-btn"
        ? "yoga"
        : "strength";
    const dateToValue = rankBy === "charts" ? dateFrom.value : dateTo.value;

    try {
      const payload = await fetchAuspiciousJsonFromApi(
        dateFrom.value,
        dateToValue,
        place,
        rankBy
      );
      renderAuspiciousResponseIntoPage(payload);
    } catch (err) {
      const formatted = formatAuspiciousLoadError(err);
      if (typeof SaptarishiAuth !== "undefined" && err.status === 401) {
        SaptarishiAuth.clearSession();
      }
      showAuspiciousStatus(formatted.text, true, formatted.limitReached);
      if (formatted.limitReached && typeof SaptarishiAuth !== "undefined") {
        const ready = await SaptarishiAuth.handlePremiumRequired(err);
        if (ready && SaptarishiAuth.requireAuth && SaptarishiAuth.requireAuth()) {
          showAuspiciousLoading();
          try {
            const payload = await fetchAuspiciousJsonFromApi(
              dateFrom.value,
              dateToValue,
              place,
              rankBy
            );
            renderAuspiciousResponseIntoPage(payload);
            return;
          } catch (retryErr) {
            const retryFormatted = formatAuspiciousLoadError(retryErr);
            showAuspiciousStatus(retryFormatted.text, true, retryFormatted.limitReached);
          }
        }
      }
    }
  }

  function clearAuspiciousResults() {
    showAuspiciousStatus("");
    if (auspiciousResultsEl) auspiciousResultsEl.hidden = true;
    const lordSection = document.getElementById("lord-comparison-section");
    if (lordSection) lordSection.hidden = true;
    if (rangeView) rangeView.classList.remove("is-showing-results");
  }

  function showOptionsView() {
    selectedOption = "";
    if (auspiciousForm) delete auspiciousForm.dataset.option;
    if (optionsView) optionsView.hidden = false;
    if (rangeView) rangeView.hidden = true;
    if (optionsGrid) {
      optionsGrid.querySelectorAll(".feature-tile").forEach((tile) => {
        tile.classList.remove("feature-tile--active");
        tile.setAttribute("aria-pressed", "false");
      });
    }
    clearAuspiciousResults();
  }

  function syncRangeFormForOption() {
    const babyBirth = selectedOption === "Baby Birth";
    const yogaBtn = document.getElementById("submit-yoga-btn");
    const chartsBtn = document.getElementById("submit-charts-btn");
    if (yogaBtn) yogaBtn.hidden = !babyBirth;
    if (chartsBtn) chartsBtn.hidden = !babyBirth;
  }

  function showRangeView(optionLabel) {
    selectedOption = optionLabel || "";
    if (selectedTitleEl) selectedTitleEl.textContent = muhurtaLabel(selectedOption);
    if (leadOptionEl) leadOptionEl.textContent = muhurtaLabel(selectedOption);
    if (auspiciousForm) auspiciousForm.dataset.option = selectedOption;
    syncRangeFormForOption();
    if (optionsView) optionsView.hidden = true;
    if (rangeView) rangeView.hidden = false;
    clearAuspiciousResults();
    setDefaultAuspiciousDateRange();
    if (auspiciousPlacePreset) auspiciousPlacePreset.focus();
  }

  function handleOptionTileClick(event) {
    const tile = event.target.closest(".feature-tile");
    if (!tile || !optionsGrid || !optionsGrid.contains(tile)) return;
    const label = (tile.getAttribute("data-option") || tile.textContent || "").trim();
    if (!label) return;

    optionsGrid.querySelectorAll(".feature-tile").forEach((btn) => {
      const active = btn === tile;
      btn.classList.toggle("feature-tile--active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    showRangeView(label);
  }

  if (optionsGrid) {
    optionsGrid.querySelectorAll(".feature-tile").forEach((tile) => {
      tile.setAttribute("aria-pressed", "false");
    });
    optionsGrid.addEventListener("click", handleOptionTileClick);
  }

  if (backBtn) {
    backBtn.addEventListener("click", showOptionsView);
  }

  if (auspiciousPlacePreset) {
    auspiciousPlacePreset.addEventListener("change", syncCustomPlaceFieldVisibility);
  }

  if (auspiciousForm) {
    auspiciousForm.addEventListener(
      "submit",
      CU && CU.singleFlightSubmit ? CU.singleFlightSubmit(handleAuspiciousFormSubmit) : handleAuspiciousFormSubmit
    );
  }

  setDefaultAuspiciousDateRange();

  if (window.SaptarishiKundaliView) {
    window.SaptarishiKundaliView.ensurePlanetDatabase().catch(() => {});
  }

  document.addEventListener("saptarishi-lang-change", () => {
    if (selectedOption && selectedTitleEl) selectedTitleEl.textContent = muhurtaLabel(selectedOption);
    if (selectedOption && leadOptionEl) leadOptionEl.textContent = muhurtaLabel(selectedOption);
    if (selectedOption) syncRangeFormForOption();
    if (!lastAuspiciousPayload || !auspiciousResultsEl || auspiciousResultsEl.hidden) return;
    renderAuspiciousResponseIntoPage(lastAuspiciousPayload);
  });
})();
