(function (global) {
  "use strict";

  const PINS_KEY = "pastel_chrono_pins_v1";
  const PREFS_KEY = "pastel_chrono_prefs_v1";

  let cachedPins = null;
  let cachedPrefs = null;

  function getDesktopApi() {
    return global.pywebview && global.pywebview.api ? global.pywebview.api : null;
  }

  function normalizePrefs(parsed, defaultCities) {
    const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    const defaults = {
      theme: "light",
      use24Hour: false,
      cities: Array.isArray(defaultCities) ? defaultCities.slice() : [],
      worldMode: "live",
      futureIso: null,
      refTimeZone: localTz
    };

    if (!parsed || typeof parsed !== "object") return defaults;
    return {
      theme: parsed.theme === "dark" ? "dark" : "light",
      use24Hour: Boolean(parsed.use24Hour),
      cities: Array.isArray(parsed.cities) && parsed.cities.length > 0 ? parsed.cities : defaults.cities,
      worldMode: parsed.worldMode === "future" ? "future" : "live",
      futureIso: typeof parsed.futureIso === "string" ? parsed.futureIso : null,
      refTimeZone: typeof parsed.refTimeZone === "string" ? parsed.refTimeZone : localTz
    };
  }

  function mirrorToDesktop() {
    const api = getDesktopApi();
    if (!api || typeof api.save_state !== "function") return;
    try {
      api.save_state({
        pins: Array.isArray(cachedPins) ? cachedPins : loadPins(),
        prefs: cachedPrefs || {}
      });
    } catch (_err) {
      // Ignore bridge errors
    }
  }

  function loadPins() {
    try {
      const raw = global.localStorage.getItem(PINS_KEY);
      if (!raw) {
        cachedPins = [];
        return [];
      }
      const parsed = JSON.parse(raw);
      cachedPins = Array.isArray(parsed) ? parsed : [];
      return cachedPins;
    } catch (_err) {
      cachedPins = [];
      return [];
    }
  }

  function savePins(pins) {
    cachedPins = Array.isArray(pins) ? pins : [];
    try {
      global.localStorage.setItem(PINS_KEY, JSON.stringify(cachedPins));
    } catch (_err) {
      // Ignore storage quota / privacy mode failures
    }
    mirrorToDesktop();
  }

  function loadPrefs(defaultCities) {
    try {
      const raw = global.localStorage.getItem(PREFS_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      cachedPrefs = normalizePrefs(parsed, defaultCities);
      return cachedPrefs;
    } catch (_err) {
      cachedPrefs = normalizePrefs(null, defaultCities);
      return cachedPrefs;
    }
  }

  function savePrefs(prefs) {
    cachedPrefs = prefs;
    try {
      global.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch (_err) {
      // Ignore storage failures
    }
    mirrorToDesktop();
  }

  function hydrateFromDesktop(defaultCities, onHydrated) {
    function runHydration() {
      const api = getDesktopApi();
      if (!api || typeof api.load_state !== "function") return;
      Promise.resolve(api.load_state())
        .then((saved) => {
          if (saved && typeof saved === "object") {
            const pins = Array.isArray(saved.pins) ? saved.pins : [];
            const prefs = normalizePrefs(saved.prefs, defaultCities);
            cachedPins = pins;
            cachedPrefs = prefs;
            try {
              global.localStorage.setItem(PINS_KEY, JSON.stringify(pins));
              global.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
            } catch (_err) {
              // Ignore
            }
            if (typeof onHydrated === "function") {
              onHydrated({ pins, prefs });
            }
          } else if (typeof onHydrated === "function") {
            onHydrated(null);
          }
        })
        .catch(() => {
          // Ignore hydration failure
        });
    }

    if (getDesktopApi()) {
      runHydration();
    } else {
      global.addEventListener("pywebviewready", runHydration, { once: true });
    }
  }

  global.AppStorage = {
    getDesktopApi,
    loadPins,
    savePins,
    loadPrefs,
    savePrefs,
    hydrateFromDesktop
  };
})(window);
