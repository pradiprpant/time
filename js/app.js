(function () {
  "use strict";

  const {
    UNIT_ORDER,
    toDateTimeLocalValue,
    fromDateTimeLocalValue,
    calculateDateDifference,
    shiftDate,
    formatFullDateTime,
    formatRelativeFromNow,
    formatShiftSummary
  } = window.DateMath;

  const {
    CITIES,
    ALL_TIMEZONES,
    DEFAULT_CITY_IDS,
    getLocationById,
    searchLocations,
    getCityTimeInfo,
    dateFromZonedLocalValue,
    toZonedLocalValue
  } = window.WorldClock;

  const { getDesktopApi, loadPins, savePins, loadPrefs, savePrefs, hydrateFromDesktop } = window.AppStorage;

  const state = {
    prefs: loadPrefs(DEFAULT_CITY_IDS),
    pins: loadPins(),
    pinFilter: "all",
    clearConfirmArmed: false,
    diffUnits: new Set(UNIT_ORDER),
    shiftOperation: "add",
    futureDate: null
  };

  // DOM References
  const els = {
    headerPinCount: document.getElementById("header-pin-count"),
    btnThemeToggle: document.getElementById("btn-theme-toggle"),
    themeToggleLabel: document.getElementById("theme-toggle-label"),
    btn12h: document.getElementById("btn-format-12h"),
    btn24h: document.getElementById("btn-format-24h"),

    diffStartInput: document.getElementById("diff-start-input"),
    diffEndInput: document.getElementById("diff-end-input"),
    diffStartNow: document.getElementById("diff-start-now"),
    diffEndNow: document.getElementById("diff-end-now"),
    diffSwapBtn: document.getElementById("diff-swap-btn"),
    diffUnitPills: document.getElementById("diff-unit-pills"),
    diffDirectionBadge: document.getElementById("diff-direction-badge"),
    diffRemainderNote: document.getElementById("diff-remainder-note"),
    diffBreakdownGrid: document.getElementById("diff-breakdown-grid"),
    diffTotalsStrip: document.getElementById("diff-totals-strip"),
    diffPinLabel: document.getElementById("diff-pin-label"),
    diffCopyBtn: document.getElementById("diff-copy-btn"),
    diffPinBtn: document.getElementById("diff-pin-btn"),

    shiftBaseInput: document.getElementById("shift-base-input"),
    shiftBaseNow: document.getElementById("shift-base-now"),
    shiftOpAdd: document.getElementById("shift-op-add"),
    shiftOpSub: document.getElementById("shift-op-sub"),
    shiftYears: document.getElementById("shift-years"),
    shiftMonths: document.getElementById("shift-months"),
    shiftDays: document.getElementById("shift-days"),
    shiftHours: document.getElementById("shift-hours"),
    shiftMinutes: document.getElementById("shift-minutes"),
    shiftSeconds: document.getElementById("shift-seconds"),
    shiftResetBtn: document.getElementById("shift-reset-btn"),
    shiftSummaryBadge: document.getElementById("shift-summary-badge"),
    shiftRelativeNote: document.getElementById("shift-relative-note"),
    shiftResultMain: document.getElementById("shift-result-main"),
    shiftResultSub: document.getElementById("shift-result-sub"),
    shiftPinLabel: document.getElementById("shift-pin-label"),
    shiftCopyBtn: document.getElementById("shift-copy-btn"),
    shiftPinBtn: document.getElementById("shift-pin-btn"),

    wcModeLive: document.getElementById("wc-mode-live"),
    wcModeFuture: document.getElementById("wc-mode-future"),
    wcStatusPill: document.getElementById("wc-status-pill"),
    wcCitySelect: document.getElementById("wc-city-select"),
    wcPinSnapshotBtn: document.getElementById("wc-pin-snapshot-btn"),
    wcFutureDrawer: document.getElementById("wc-future-drawer"),
    wcFutureInput: document.getElementById("wc-future-input"),
    wcRefTzSelect: document.getElementById("wc-ref-tz-select"),
    wcBackLiveBtn: document.getElementById("wc-back-live-btn"),
    worldClocksGrid: document.getElementById("world-clocks-grid"),

    pinsClearBtn: document.getElementById("pins-clear-btn"),
    pinFilterPills: document.getElementById("pin-filter-pills"),
    pinnedList: document.getElementById("pinned-list"),
    toastRegion: document.getElementById("toast-region")
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    els.toastRegion.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 2400);
  }

  function copyText(text) {
    const api = getDesktopApi();
    if (api && typeof api.copy_text === "function") {
      Promise.resolve(api.copy_text(text)).then(
        (ok) => {
          if (ok) showToast("Copied to clipboard");
          else fallbackCopy(text);
        },
        () => fallbackCopy(text)
      );
      return;
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast("Copied to clipboard"),
        () => fallbackCopy(text)
      );
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
      showToast("Copied to clipboard");
    } catch (_err) {
      showToast("Copy unavailable");
    }
    area.remove();
  }

  function persistPrefs() {
    savePrefs(state.prefs);
  }

  function createPinId() {
    return "pin_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
  }

  function addPin(pinData) {
    const pin = Object.assign(
      {
        id: createPinId(),
        createdAt: new Date().toISOString()
      },
      pinData
    );
    state.pins.unshift(pin);
    savePins(state.pins);
    renderPins();
    showToast("Result pinned & saved");
  }

  // =========================================================================
  // THEME & GLOBAL FORMAT TOGGLES
  // =========================================================================
  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
    if (els.btnThemeToggle) {
      els.btnThemeToggle.setAttribute("aria-pressed", String(isDark));
      const moon = els.btnThemeToggle.querySelector(".icon-moon");
      const sun = els.btnThemeToggle.querySelector(".icon-sun");
      if (moon) moon.classList.toggle("hidden", isDark);
      if (sun) sun.classList.toggle("hidden", !isDark);
      if (els.themeToggleLabel) {
        els.themeToggleLabel.textContent = isDark ? "Light" : "Dark";
      }
    }
    const api = getDesktopApi();
    if (api && typeof api.set_theme === "function") {
      try {
        api.set_theme(isDark ? "dark" : "light");
      } catch (_err) {
        // Ignore bridge errors
      }
    }
  }

  function toggleTheme() {
    state.prefs.theme = state.prefs.theme === "dark" ? "light" : "dark";
    persistPrefs();
    applyTheme(state.prefs.theme);
  }

  function syncFormatUI() {
    els.btn12h.classList.toggle("active", !state.prefs.use24Hour);
    els.btn24h.classList.toggle("active", state.prefs.use24Hour);
  }

  function setUse24Hour(use24) {
    state.prefs.use24Hour = use24;
    persistPrefs();
    syncFormatUI();
    renderShiftResult();
    renderWorldClocks();
  }

  // =========================================================================
  // DATE DIFFERENCE CALCULATOR
  // =========================================================================
  function getDiffDates() {
    const start = fromDateTimeLocalValue(els.diffStartInput.value);
    const end = fromDateTimeLocalValue(els.diffEndInput.value);
    return { start, end };
  }

  function syncDiffUnitPills() {
    const buttons = els.diffUnitPills.querySelectorAll(".unit-pill");
    buttons.forEach((btn) => {
      const unit = btn.dataset.unit;
      const active = state.diffUnits.has(unit);
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  function renderDiffResult() {
    const { start, end } = getDiffDates();
    if (!start || !end) {
      els.diffDirectionBadge.textContent = "Enter both dates";
      els.diffRemainderNote.textContent = "";
      els.diffBreakdownGrid.innerHTML = "";
      els.diffTotalsStrip.innerHTML = "";
      return null;
    }

    const res = calculateDateDifference(start, end, Array.from(state.diffUnits));

    if (res.direction === "same") {
      els.diffDirectionBadge.textContent = "Exact same moment";
    } else if (res.direction === "future") {
      els.diffDirectionBadge.textContent = "End is ahead of Start";
    } else {
      els.diffDirectionBadge.textContent = "End is before Start (elapsed)";
    }

    els.diffRemainderNote.textContent = res.hasRemainder
      ? `+ ${res.remainingSeconds}s unshown remainder`
      : "Exact across selected units";

    els.diffBreakdownGrid.innerHTML = res.breakdown
      .map(
        (item) => `
        <div class="diff-stat-chip">
          <span class="diff-stat-value">${item.value.toLocaleString()}</span>
          <span class="diff-stat-label">${item.label}</span>
        </div>`
      )
      .join("");

    els.diffTotalsStrip.innerHTML = `
      <span>Total days: <strong>${res.totals.totalDays.toFixed(2)}</strong></span>
      <span>Total hours: <strong>${res.totals.totalHours.toFixed(1)}</strong></span>
      <span>Total minutes: <strong>${Math.round(res.totals.totalMinutes).toLocaleString()}</strong></span>
      <span>Total seconds: <strong>${res.totals.totalSeconds.toLocaleString()}</strong></span>
    `;

    return { start, end, res };
  }

  // =========================================================================
  // ADD / SUBTRACT CALCULATOR
  // =========================================================================
  function getShiftUnits() {
    return {
      years: Math.max(0, Math.floor(Number(els.shiftYears.value) || 0)),
      months: Math.max(0, Math.floor(Number(els.shiftMonths.value) || 0)),
      days: Math.max(0, Math.floor(Number(els.shiftDays.value) || 0)),
      hours: Math.max(0, Math.floor(Number(els.shiftHours.value) || 0)),
      minutes: Math.max(0, Math.floor(Number(els.shiftMinutes.value) || 0)),
      seconds: Math.max(0, Math.floor(Number(els.shiftSeconds.value) || 0))
    };
  }

  function setShiftOperation(op) {
    state.shiftOperation = op === "subtract" ? "subtract" : "add";
    els.shiftOpAdd.classList.toggle("active", state.shiftOperation === "add");
    els.shiftOpSub.classList.toggle("active", state.shiftOperation === "subtract");
    renderShiftResult();
  }

  function renderShiftResult() {
    const base = fromDateTimeLocalValue(els.shiftBaseInput.value);
    if (!base) {
      els.shiftSummaryBadge.textContent = "Enter start date";
      els.shiftRelativeNote.textContent = "";
      els.shiftResultMain.textContent = "—";
      els.shiftResultSub.textContent = "";
      return null;
    }

    const units = getShiftUnits();
    const target = shiftDate(base, units, state.shiftOperation);
    const summary = formatShiftSummary(units, state.shiftOperation);
    const formatted = formatFullDateTime(target, state.prefs.use24Hour);

    els.shiftSummaryBadge.textContent = summary;
    els.shiftRelativeNote.textContent = formatRelativeFromNow(target);
    els.shiftResultMain.textContent = formatted;
    els.shiftResultSub.textContent = `From ${formatFullDateTime(base, state.prefs.use24Hour)}`;

    return { base, units, target, summary, formatted };
  }

  // =========================================================================
  // WORLD CLOCKS & NATIVE UN CITY / TIMEZONE DROPDOWN
  // =========================================================================
  function populateCitySelect() {
    const activeSet = new Set(state.prefs.cities);
    els.wcCitySelect.innerHTML = '<option value="">+ Add UN city or IANA timezone...</option>';

    const cityGroup = document.createElement("optgroup");
    cityGroup.label = "Major UN Cities (193 Countries)";
    CITIES.forEach((city) => {
      if (activeSet.has(city.id)) return;
      const opt = document.createElement("option");
      opt.value = city.id;
      opt.textContent = `${city.name}, ${city.country} (${city.timeZone})`;
      cityGroup.appendChild(opt);
    });
    if (cityGroup.children.length > 0) {
      els.wcCitySelect.appendChild(cityGroup);
    }

    const tzGroup = document.createElement("optgroup");
    tzGroup.label = "All IANA Timezones";
    ALL_TIMEZONES.forEach((tz) => {
      const tzId = `tz:${tz}`;
      if (activeSet.has(tzId)) return;
      const opt = document.createElement("option");
      opt.value = tzId;
      opt.textContent = tz;
      tzGroup.appendChild(opt);
    });
    if (tzGroup.children.length > 0) {
      els.wcCitySelect.appendChild(tzGroup);
    }
  }

  function addLocationById(locId) {
    const loc = getLocationById(locId);
    if (!loc) return;
    if (!state.prefs.cities.includes(loc.id)) {
      state.prefs.cities.push(loc.id);
      persistPrefs();
      populateCitySelect();
      renderWorldClocks();
      showToast(`Added ${loc.name}`);
    }
    els.wcCitySelect.value = "";
  }

  function populateRefTzSelect() {
    const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    els.wcRefTzSelect.innerHTML = "";

    const localOpt = document.createElement("option");
    localOpt.value = localTz;
    localOpt.textContent = `Local (${localTz})`;
    els.wcRefTzSelect.appendChild(localOpt);

    const utcOpt = document.createElement("option");
    utcOpt.value = "UTC";
    utcOpt.textContent = "UTC (Coordinated Universal Time)";
    els.wcRefTzSelect.appendChild(utcOpt);

    const cityGroup = document.createElement("optgroup");
    cityGroup.label = "Major UN Cities";
    const seenCityTz = new Set([localTz, "UTC"]);
    CITIES.forEach((city) => {
      if (seenCityTz.has(city.timeZone)) return;
      seenCityTz.add(city.timeZone);
      const opt = document.createElement("option");
      opt.value = city.timeZone;
      opt.textContent = `${city.name}, ${city.country} (${city.timeZone})`;
      cityGroup.appendChild(opt);
    });
    els.wcRefTzSelect.appendChild(cityGroup);

    const tzGroup = document.createElement("optgroup");
    tzGroup.label = "All IANA Timezones";
    ALL_TIMEZONES.forEach((tz) => {
      if (tz === localTz || tz === "UTC") return;
      const opt = document.createElement("option");
      opt.value = tz;
      opt.textContent = tz;
      tzGroup.appendChild(opt);
    });
    els.wcRefTzSelect.appendChild(tzGroup);

    const hasSaved = Array.from(els.wcRefTzSelect.options).some(
      (o) => o.value === state.prefs.refTimeZone
    );
    els.wcRefTzSelect.value = hasSaved ? state.prefs.refTimeZone : localTz;
    state.prefs.refTimeZone = els.wcRefTzSelect.value;
  }

  function getActiveWorldMoment() {
    if (state.prefs.worldMode === "future" && state.futureDate) {
      return state.futureDate;
    }
    return new Date();
  }

  function syncWorldModeUI() {
    const isFuture = state.prefs.worldMode === "future";
    els.wcModeLive.classList.toggle("active", !isFuture);
    els.wcModeFuture.classList.toggle("active", isFuture);
    els.wcFutureDrawer.classList.toggle("hidden", !isFuture);

    if (isFuture && state.futureDate) {
      els.wcStatusPill.textContent = `Preview: ${formatFullDateTime(state.futureDate, state.prefs.use24Hour)}`;
    } else {
      els.wcStatusPill.textContent = "Live ticking";
    }
  }

  function setWorldMode(mode, explicitDate) {
    state.prefs.worldMode = mode === "future" ? "future" : "live";
    if (state.prefs.worldMode === "future") {
      if (explicitDate) {
        state.futureDate = explicitDate;
      } else if (!state.futureDate) {
        state.futureDate = shiftDate(new Date(), { hours: 3 }, "add");
      }
      state.prefs.futureIso = state.futureDate.toISOString();
      els.wcFutureInput.value = toZonedLocalValue(state.futureDate, state.prefs.refTimeZone);
    } else {
      state.prefs.futureIso = null;
    }
    persistPrefs();
    syncWorldModeUI();
    renderWorldClocks();
  }

  function renderWorldClocks() {
    const moment = getActiveWorldMoment();
    const isFuture = state.prefs.worldMode === "future";
    if (isFuture) {
      els.wcStatusPill.textContent = `Preview: ${formatFullDateTime(moment, state.prefs.use24Hour)}`;
    }

    const cardsHtml = state.prefs.cities
      .map((cityId) => {
        const city = getLocationById(cityId);
        if (!city) return "";
        const info = getCityTimeInfo(
          moment,
          city.timeZone,
          state.prefs.use24Hour,
          state.prefs.refTimeZone
        );

        const dstPill = info.isDstActive
          ? '<span class="meta-pill meta-pill-dst" title="Daylight Saving Time is currently active">DST Active</span>'
          : info.observesDst
          ? '<span class="meta-pill meta-pill-std" title="Observes DST during summer months">Standard (DST)</span>'
          : "";

        return `
        <article class="city-card phase-${info.phase}" data-city-id="${escapeHtml(city.id)}">
          <div class="city-card-top">
            <div>
              <h3 class="city-name">${escapeHtml(city.name)}</h3>
              <p class="city-country">${escapeHtml(city.country)}</p>
            </div>
            <div class="city-card-actions">
              <button type="button" class="icon-btn" data-pin-city="${escapeHtml(city.id)}" title="Pin ${escapeHtml(city.name)} time" aria-label="Pin ${escapeHtml(city.name)} time">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M12 17v5"></path>
                  <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"></path>
                </svg>
              </button>
              <button type="button" class="icon-btn" data-remove-city="${escapeHtml(city.id)}" title="Remove ${escapeHtml(city.name)}" aria-label="Remove ${escapeHtml(city.name)}">×</button>
            </div>
          </div>

          <div class="city-time-row">
            <span class="city-time-main">${info.timeMain}</span>
            <span class="city-time-seconds">:${info.seconds}</span>
            ${info.period ? `<span class="city-time-period">${info.period}</span>` : ""}
          </div>

          <div class="city-date-line">${escapeHtml(info.dateStr)}</div>
          ${info.tzLong ? `<div class="city-tz-long">${escapeHtml(info.tzLong)}</div>` : ""}

          <div class="city-meta-row">
            <span class="meta-pill">${escapeHtml(info.utcOffset)}${info.tzShort && info.tzShort !== info.utcOffset ? ` · ${escapeHtml(info.tzShort)}` : ""}</span>
            ${dstPill}
            <span class="meta-pill meta-pill-day">${escapeHtml(info.dayDiffLabel)}</span>
          </div>
        </article>`;
      })
      .join("");

    els.worldClocksGrid.innerHTML = cardsHtml;
  }

  // =========================================================================
  // PINNED RESULTS PANEL
  // =========================================================================
  function renderPins() {
    els.headerPinCount.textContent = String(state.pins.length);
    els.pinsClearBtn.classList.toggle("hidden", state.pins.length === 0);

    if (!state.clearConfirmArmed) {
      els.pinsClearBtn.textContent = "Clear all";
    }

    const filtered =
      state.pinFilter === "all"
        ? state.pins
        : state.pins.filter((p) => p.type === state.pinFilter);

    if (filtered.length === 0) {
      els.pinnedList.innerHTML = `
        <div class="pin-empty">
          <strong>${state.pins.length === 0 ? "No pinned results yet" : "No matches in this filter"}</strong>
          Pin any date difference, time shift, or world clock snapshot to keep it handy across sessions.
        </div>`;
      return;
    }

    const tagLabels = {
      diff: "Date Diff",
      shift: "Date Shift",
      clock: "World Clock"
    };

    els.pinnedList.innerHTML = filtered
      .map((pin) => {
        const created = new Date(pin.createdAt);
        const createdText = Number.isNaN(created.getTime())
          ? ""
          : created.toLocaleDateString(undefined, { month: "short", day: "numeric" });

        return `
        <article class="pin-item type-${pin.type}" data-pin-id="${pin.id}">
          <div class="pin-item-top">
            <span class="pin-type-tag tag-${pin.type}">${tagLabels[pin.type] || "Saved"}</span>
            <span class="pin-timestamp">${createdText}</span>
          </div>
          <input
            type="text"
            class="pin-title-input"
            value="${escapeHtml(pin.title)}"
            data-rename-pin="${pin.id}"
            aria-label="Edit pinned item title"
          />
          <div class="pin-result-text">${escapeHtml(pin.resultText)}</div>
          <div class="pin-detail-text">${escapeHtml(pin.detailText)}</div>
          <div class="pin-actions">
            <button type="button" class="btn-tiny" data-restore-pin="${pin.id}">Restore</button>
            <button type="button" class="btn-tiny" data-copy-pin="${pin.id}">Copy</button>
            <button type="button" class="btn-tiny btn-danger-soft" data-delete-pin="${pin.id}">Unpin</button>
          </div>
        </article>`;
      })
      .join("");
  }

  function restorePin(pin) {
    if (pin.type === "diff" && pin.payload) {
      els.diffStartInput.value = pin.payload.startLocal;
      els.diffEndInput.value = pin.payload.endLocal;
      state.diffUnits = new Set(
        Array.isArray(pin.payload.units) && pin.payload.units.length > 0
          ? pin.payload.units
          : UNIT_ORDER
      );
      syncDiffUnitPills();
      renderDiffResult();
      document.getElementById("date-math-section").scrollIntoView({ behavior: "smooth" });
      showToast("Restored into Date Difference");
    } else if (pin.type === "shift" && pin.payload) {
      els.shiftBaseInput.value = pin.payload.baseLocal;
      setShiftOperation(pin.payload.operation);
      const u = pin.payload.units || {};
      els.shiftYears.value = u.years || 0;
      els.shiftMonths.value = u.months || 0;
      els.shiftDays.value = u.days || 0;
      els.shiftHours.value = u.hours || 0;
      els.shiftMinutes.value = u.minutes || 0;
      els.shiftSeconds.value = u.seconds || 0;
      renderShiftResult();
      document.getElementById("date-math-section").scrollIntoView({ behavior: "smooth" });
      showToast("Restored into Add / Subtract");
    } else if (pin.type === "clock" && pin.payload) {
      if (Array.isArray(pin.payload.cities) && pin.payload.cities.length > 0) {
        const merged = Array.from(new Set([...pin.payload.cities, ...state.prefs.cities]));
        state.prefs.cities = merged;
        populateCitySelect();
      }
      if (pin.payload.momentIso) {
        const restoredDate = new Date(pin.payload.momentIso);
        if (!Number.isNaN(restoredDate.getTime())) {
          setWorldMode("future", restoredDate);
        }
      } else {
        setWorldMode("live");
      }
      document.getElementById("world-clock-section").scrollIntoView({ behavior: "smooth" });
      showToast("Restored into World Clocks");
    }
  }

  // =========================================================================
  // EVENT WIRING
  // =========================================================================
  function bindEvents() {
    els.btnThemeToggle.addEventListener("click", toggleTheme);
    els.btn12h.addEventListener("click", () => setUse24Hour(false));
    els.btn24h.addEventListener("click", () => setUse24Hour(true));

    // Date Difference events
    els.diffStartInput.addEventListener("input", renderDiffResult);
    els.diffEndInput.addEventListener("input", renderDiffResult);
    els.diffStartNow.addEventListener("click", () => {
      els.diffStartInput.value = toDateTimeLocalValue(new Date());
      renderDiffResult();
    });
    els.diffEndNow.addEventListener("click", () => {
      els.diffEndInput.value = toDateTimeLocalValue(new Date());
      renderDiffResult();
    });
    els.diffSwapBtn.addEventListener("click", () => {
      const tmp = els.diffStartInput.value;
      els.diffStartInput.value = els.diffEndInput.value;
      els.diffEndInput.value = tmp;
      renderDiffResult();
    });

    els.diffUnitPills.addEventListener("click", (e) => {
      const btn = e.target.closest(".unit-pill");
      if (!btn) return;
      const unit = btn.dataset.unit;
      if (state.diffUnits.has(unit)) {
        if (state.diffUnits.size === 1) {
          showToast("Keep at least one unit selected");
          return;
        }
        state.diffUnits.delete(unit);
      } else {
        state.diffUnits.add(unit);
      }
      syncDiffUnitPills();
      renderDiffResult();
    });

    document.querySelectorAll("[data-diff-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const preset = btn.dataset.diffPreset;
        if (preset === "all") state.diffUnits = new Set(UNIT_ORDER);
        else if (preset === "date") state.diffUnits = new Set(["years", "months", "days"]);
        else if (preset === "time") state.diffUnits = new Set(["hours", "minutes", "seconds"]);
        syncDiffUnitPills();
        renderDiffResult();
      });
    });

    els.diffCopyBtn.addEventListener("click", () => {
      const calc = renderDiffResult();
      if (!calc) return;
      copyText(
        `${calc.res.summaryText} (${formatFullDateTime(calc.start, state.prefs.use24Hour)} → ${formatFullDateTime(calc.end, state.prefs.use24Hour)})`
      );
    });

    els.diffPinBtn.addEventListener("click", () => {
      const calc = renderDiffResult();
      if (!calc) return;
      const customLabel = els.diffPinLabel.value.trim();
      const defaultTitle = `Diff (${calc.res.orderedActive.join(", ")})`;
      addPin({
        type: "diff",
        title: customLabel || defaultTitle,
        resultText: calc.res.summaryText,
        detailText: `${formatFullDateTime(calc.start, state.prefs.use24Hour)} → ${formatFullDateTime(calc.end, state.prefs.use24Hour)}`,
        payload: {
          startLocal: els.diffStartInput.value,
          endLocal: els.diffEndInput.value,
          units: Array.from(state.diffUnits)
        }
      });
      els.diffPinLabel.value = "";
    });

    // Add / Subtract events
    els.shiftOpAdd.addEventListener("click", () => setShiftOperation("add"));
    els.shiftOpSub.addEventListener("click", () => setShiftOperation("subtract"));
    els.shiftBaseNow.addEventListener("click", () => {
      els.shiftBaseInput.value = toDateTimeLocalValue(new Date());
      renderShiftResult();
    });

    [
      els.shiftBaseInput,
      els.shiftYears,
      els.shiftMonths,
      els.shiftDays,
      els.shiftHours,
      els.shiftMinutes,
      els.shiftSeconds
    ].forEach((input) => input.addEventListener("input", renderShiftResult));

    document.querySelectorAll("[data-quick-shift]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [unit, amountStr] = btn.dataset.quickShift.split(":");
        const amount = Number(amountStr) || 0;
        const map = {
          years: els.shiftYears,
          months: els.shiftMonths,
          days: els.shiftDays,
          hours: els.shiftHours,
          minutes: els.shiftMinutes,
          seconds: els.shiftSeconds
        };
        if (map[unit]) {
          map[unit].value = String((Number(map[unit].value) || 0) + amount);
          renderShiftResult();
        }
      });
    });

    els.shiftResetBtn.addEventListener("click", () => {
      els.shiftYears.value = "0";
      els.shiftMonths.value = "0";
      els.shiftDays.value = "0";
      els.shiftHours.value = "0";
      els.shiftMinutes.value = "0";
      els.shiftSeconds.value = "0";
      renderShiftResult();
    });

    els.shiftCopyBtn.addEventListener("click", () => {
      const calc = renderShiftResult();
      if (!calc) return;
      copyText(`${calc.formatted} (${calc.summary} from ${formatFullDateTime(calc.base, state.prefs.use24Hour)})`);
    });

    els.shiftPinBtn.addEventListener("click", () => {
      const calc = renderShiftResult();
      if (!calc) return;
      const customLabel = els.shiftPinLabel.value.trim();
      addPin({
        type: "shift",
        title: customLabel || calc.summary,
        resultText: calc.formatted,
        detailText: `${calc.summary} · Base: ${formatFullDateTime(calc.base, state.prefs.use24Hour)}`,
        payload: {
          baseLocal: els.shiftBaseInput.value,
          operation: state.shiftOperation,
          units: calc.units
        }
      });
      els.shiftPinLabel.value = "";
    });

    // World Clock events
    els.wcModeLive.addEventListener("click", () => setWorldMode("live"));
    els.wcModeFuture.addEventListener("click", () => setWorldMode("future"));
    els.wcBackLiveBtn.addEventListener("click", () => setWorldMode("live"));

    els.wcFutureInput.addEventListener("input", () => {
      const parsed = dateFromZonedLocalValue(els.wcFutureInput.value, state.prefs.refTimeZone);
      if (parsed) {
        state.futureDate = parsed;
        state.prefs.futureIso = parsed.toISOString();
        persistPrefs();
        renderWorldClocks();
      }
    });

    els.wcRefTzSelect.addEventListener("change", () => {
      state.prefs.refTimeZone = els.wcRefTzSelect.value;
      if (state.prefs.worldMode === "future" && state.futureDate) {
        els.wcFutureInput.value = toZonedLocalValue(state.futureDate, state.prefs.refTimeZone);
      }
      persistPrefs();
      renderWorldClocks();
    });

    document.querySelectorAll("[data-wc-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [unit, valStr] = btn.dataset.wcJump.split(":");
        const base = state.futureDate || new Date();
        const jumped = shiftDate(base, { [unit]: Number(valStr) || 0 }, "add");
        setWorldMode("future", jumped);
      });
    });

    // Native UN City & IANA Timezone dropdown event
    els.wcCitySelect.addEventListener("change", () => {
      const locId = els.wcCitySelect.value;
      if (locId) {
        addLocationById(locId);
      }
    });

    els.worldClocksGrid.addEventListener("click", (e) => {
      const removeBtn = e.target.closest("[data-remove-city]");
      if (removeBtn) {
        const cityId = removeBtn.dataset.removeCity;
        if (state.prefs.cities.length <= 1) {
          showToast("Keep at least one city displayed");
          return;
        }
        state.prefs.cities = state.prefs.cities.filter((id) => id !== cityId);
        persistPrefs();
        populateCitySelect();
        renderWorldClocks();
        return;
      }

      const pinBtn = e.target.closest("[data-pin-city]");
      if (pinBtn) {
        const cityId = pinBtn.dataset.pinCity;
        const city = getLocationById(cityId);
        if (!city) return;
        const moment = getActiveWorldMoment();
        const info = getCityTimeInfo(
          moment,
          city.timeZone,
          state.prefs.use24Hour,
          state.prefs.refTimeZone
        );
        const modeLabel = state.prefs.worldMode === "future" ? "Future time" : "Snapshot";
        const dstNote = info.isDstActive ? " · DST Active" : "";
        addPin({
          type: "clock",
          title: `${city.name} (${modeLabel})`,
          resultText: `${info.timeMain}:${info.seconds}${info.period ? " " + info.period : ""} · ${info.dateStr}`,
          detailText: `${city.country} · ${info.utcOffset}${dstNote} (${info.dayDiffLabel})`,
          payload: {
            cities: [city.id],
            momentIso: moment.toISOString()
          }
        });
      }
    });

    els.wcPinSnapshotBtn.addEventListener("click", () => {
      const moment = getActiveWorldMoment();
      const previewCities = state.prefs.cities.slice(0, 4);
      const lines = previewCities
        .map((id) => {
          const c = getLocationById(id);
          if (!c) return null;
          const info = getCityTimeInfo(moment, c.timeZone, state.prefs.use24Hour, state.prefs.refTimeZone);
          return `${c.name} ${info.timeMain}${info.period ? " " + info.period : ""}`;
        })
        .filter(Boolean);

      const extraCount = Math.max(0, state.prefs.cities.length - previewCities.length);
      const detail = lines.join(" · ") + (extraCount > 0 ? ` (+${extraCount} more)` : "");
      const modeLabel = state.prefs.worldMode === "future" ? "Future World Clock" : "Live Clock Snapshot";

      addPin({
        type: "clock",
        title: modeLabel,
        resultText: formatFullDateTime(moment, state.prefs.use24Hour),
        detailText: detail,
        payload: {
          cities: state.prefs.cities.slice(),
          momentIso: moment.toISOString()
        }
      });
    });

    // Pinned panel events
    els.pinFilterPills.addEventListener("click", (e) => {
      const pill = e.target.closest(".filter-pill");
      if (!pill) return;
      state.pinFilter = pill.dataset.filter;
      els.pinFilterPills.querySelectorAll(".filter-pill").forEach((b) => {
        b.classList.toggle("active", b === pill);
      });
      renderPins();
    });

    els.pinsClearBtn.addEventListener("click", () => {
      if (!state.clearConfirmArmed) {
        state.clearConfirmArmed = true;
        els.pinsClearBtn.textContent = "Confirm clear?";
        setTimeout(() => {
          if (state.clearConfirmArmed) {
            state.clearConfirmArmed = false;
            renderPins();
          }
        }, 3000);
        return;
      }
      state.clearConfirmArmed = false;
      state.pins = [];
      savePins(state.pins);
      renderPins();
      showToast("Cleared all pinned results");
    });

    els.pinnedList.addEventListener("click", (e) => {
      const deleteBtn = e.target.closest("[data-delete-pin]");
      if (deleteBtn) {
        const id = deleteBtn.dataset.deletePin;
        state.pins = state.pins.filter((p) => p.id !== id);
        savePins(state.pins);
        renderPins();
        showToast("Unpinned");
        return;
      }

      const copyBtn = e.target.closest("[data-copy-pin]");
      if (copyBtn) {
        const id = copyBtn.dataset.copyPin;
        const pin = state.pins.find((p) => p.id === id);
        if (pin) copyText(`${pin.title}: ${pin.resultText} (${pin.detailText})`);
        return;
      }

      const restoreBtn = e.target.closest("[data-restore-pin]");
      if (restoreBtn) {
        const id = restoreBtn.dataset.restorePin;
        const pin = state.pins.find((p) => p.id === id);
        if (pin) restorePin(pin);
      }
    });

    els.pinnedList.addEventListener("change", (e) => {
      const renameInput = e.target.closest("[data-rename-pin]");
      if (!renameInput) return;
      const id = renameInput.dataset.renamePin;
      const pin = state.pins.find((p) => p.id === id);
      if (pin) {
        pin.title = renameInput.value.trim() || "Saved result";
        savePins(state.pins);
      }
    });
  }

  // =========================================================================
  // INITIALIZE
  // =========================================================================
  function init() {
    applyTheme(state.prefs.theme);

    const now = new Date();
    const exampleEnd = shiftDate(now, { years: 1, months: 2, days: 15, hours: 4 }, "add");

    els.diffStartInput.value = toDateTimeLocalValue(now);
    els.diffEndInput.value = toDateTimeLocalValue(exampleEnd);
    els.shiftBaseInput.value = toDateTimeLocalValue(now);

    if (state.prefs.worldMode === "future" && state.prefs.futureIso) {
      const parsedFuture = new Date(state.prefs.futureIso);
      state.futureDate = Number.isNaN(parsedFuture.getTime())
        ? shiftDate(now, { hours: 3 }, "add")
        : parsedFuture;
    }

    syncFormatUI();
    syncDiffUnitPills();
    populateCitySelect();
    populateRefTzSelect();

    if (state.prefs.worldMode === "future" && state.futureDate) {
      els.wcFutureInput.value = toZonedLocalValue(state.futureDate, state.prefs.refTimeZone);
    }

    syncWorldModeUI();
    renderDiffResult();
    renderShiftResult();
    renderWorldClocks();
    renderPins();
    bindEvents();

    hydrateFromDesktop(DEFAULT_CITY_IDS, (hydrated) => {
      if (hydrated) {
        state.pins = hydrated.pins;
        state.prefs = hydrated.prefs;
        if (state.prefs.worldMode === "future" && state.prefs.futureIso) {
          const parsedFuture = new Date(state.prefs.futureIso);
          state.futureDate = Number.isNaN(parsedFuture.getTime())
            ? shiftDate(new Date(), { hours: 3 }, "add")
            : parsedFuture;
        } else {
          state.futureDate = null;
        }
        applyTheme(state.prefs.theme);
        syncFormatUI();
        populateCitySelect();
        populateRefTzSelect();
        if (state.prefs.worldMode === "future" && state.futureDate) {
          els.wcFutureInput.value = toZonedLocalValue(state.futureDate, state.prefs.refTimeZone);
        }
        syncWorldModeUI();
        renderShiftResult();
        renderWorldClocks();
        renderPins();
      } else {
        // First desktop launch: sync native titlebar with initial theme
        applyTheme(state.prefs.theme);
      }
    });

    setInterval(() => {
      if (state.prefs.worldMode === "live") {
        renderWorldClocks();
      }
    }, 1000);
  }

  init();
})();
