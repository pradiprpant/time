(function (global) {
  "use strict";

  const CITIES = Array.isArray(global.UN_CITIES) ? global.UN_CITIES : [];
  const CITY_BY_ID = new Map(CITIES.map((c) => [c.id, c]));

  const DEFAULT_CITY_IDS = [
    "los-angeles",
    "new-york",
    "london",
    "paris",
    "dubai",
    "mumbai",
    "singapore",
    "tokyo",
    "sydney"
  ];

  function getAllTimeZones() {
    if (typeof Intl !== "undefined" && typeof Intl.supportedValuesOf === "function") {
      try {
        return Intl.supportedValuesOf("timeZone").slice().sort();
      } catch (_err) {
        // Fallback below
      }
    }
    return Array.from(new Set(CITIES.map((c) => c.timeZone).concat(["UTC"]))).sort();
  }

  const ALL_TIMEZONES = getAllTimeZones();

  function formatTzLocation(tz) {
    const parts = tz.split("/");
    const region = parts[0] || "Timezone";
    const cityPart = parts.slice(1).join(" · ").replace(/_/g, " ") || tz;
    return {
      id: `tz:${tz}`,
      name: cityPart,
      country: `${region} (IANA Timezone)`,
      region,
      timeZone: tz,
      isRawTz: true
    };
  }

  function getLocationById(id) {
    if (!id) return null;
    if (CITY_BY_ID.has(id)) return CITY_BY_ID.get(id);
    if (typeof id === "string" && id.startsWith("tz:")) {
      const tz = id.slice(3);
      if (ALL_TIMEZONES.includes(tz)) {
        return formatTzLocation(tz);
      }
    }
    return null;
  }

  function searchLocations(query, excludeIds, limit) {
    const q = (query || "").trim().toLowerCase();
    const excludeSet = new Set(excludeIds || []);
    const maxItems = limit || 30;
    const results = [];
    const matchedTzIds = new Set();

    for (const city of CITIES) {
      if (excludeSet.has(city.id)) continue;
      if (
        !q ||
        city.name.toLowerCase().includes(q) ||
        city.country.toLowerCase().includes(q) ||
        city.region.toLowerCase().includes(q) ||
        city.timeZone.toLowerCase().includes(q)
      ) {
        results.push(city);
        matchedTzIds.add(`tz:${city.timeZone}`);
        if (results.length >= maxItems) return results;
      }
    }

    for (const tz of ALL_TIMEZONES) {
      const tzId = `tz:${tz}`;
      if (excludeSet.has(tzId) || matchedTzIds.has(tzId)) continue;
      const readable = tz.replace(/_/g, " ").toLowerCase();
      if (!q || tz.toLowerCase().includes(q) || readable.includes(q)) {
        results.push(formatTzLocation(tz));
        if (results.length >= maxItems) return results;
      }
    }

    return results;
  }

  function getPartsInTimeZone(date, timeZone) {
    const dtf = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23"
    });
    const parts = dtf.formatToParts(date);
    const map = {};
    for (const part of parts) {
      if (part.type !== "literal") map[part.type] = part.value;
    }
    return {
      year: Number(map.year),
      month: Number(map.month),
      day: Number(map.day),
      hour: Number(map.hour),
      minute: Number(map.minute),
      second: Number(map.second)
    };
  }

  function getOffsetMinutes(date, timeZone) {
    const p = getPartsInTimeZone(date, timeZone);
    const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
    const roundedUtc = Math.floor(date.getTime() / 1000) * 1000;
    return Math.round((asUtc - roundedUtc) / 60000);
  }

  function getDstStatus(date, timeZone) {
    const year = date.getUTCFullYear();
    const jan = new Date(Date.UTC(year, 0, 1, 12, 0, 0));
    const jul = new Date(Date.UTC(year, 6, 1, 12, 0, 0));
    const janOffset = getOffsetMinutes(jan, timeZone);
    const julOffset = getOffsetMinutes(jul, timeZone);

    const observesDst = janOffset !== julOffset;
    if (!observesDst) {
      return { observesDst: false, isDstActive: false, dstLabel: "" };
    }

    const standardOffset = Math.min(janOffset, julOffset);
    const currentOffset = getOffsetMinutes(date, timeZone);
    const isDstActive = currentOffset > standardOffset;
    return {
      observesDst: true,
      isDstActive,
      dstLabel: isDstActive ? "DST Active" : "Standard (DST)"
    };
  }

  function getTimeZoneNames(date, timeZone) {
    let tzShort = "";
    let tzLong = "";
    let utcOffset = "";
    try {
      const shortParts = new Intl.DateTimeFormat("en-US", {
        timeZone,
        timeZoneName: "short"
      }).formatToParts(date);
      const foundShort = shortParts.find((p) => p.type === "timeZoneName");
      tzShort = foundShort ? foundShort.value : "";

      const longParts = new Intl.DateTimeFormat("en-US", {
        timeZone,
        timeZoneName: "long"
      }).formatToParts(date);
      const foundLong = longParts.find((p) => p.type === "timeZoneName");
      tzLong = foundLong ? foundLong.value : "";

      const offsetParts = new Intl.DateTimeFormat("en-US", {
        timeZone,
        timeZoneName: "shortOffset"
      }).formatToParts(date);
      const foundOffset = offsetParts.find((p) => p.type === "timeZoneName");
      utcOffset = foundOffset ? foundOffset.value.replace("GMT", "UTC") : "";
      if (utcOffset === "UTC") utcOffset = "UTC+0";
    } catch (_err) {
      utcOffset = "";
    }
    return { tzShort, tzLong, utcOffset };
  }

  function getDayPhase(hour24) {
    if (hour24 >= 5 && hour24 < 11) return "morning";
    if (hour24 >= 11 && hour24 < 17) return "day";
    if (hour24 >= 17 && hour24 < 21) return "evening";
    return "night";
  }

  function getDayDiffLabel(cityParts, refParts) {
    const cityDay = Date.UTC(cityParts.year, cityParts.month - 1, cityParts.day);
    const refDay = Date.UTC(refParts.year, refParts.month - 1, refParts.day);
    const diffDays = Math.round((cityDay - refDay) / 86400000);
    if (diffDays === 0) return "Same day";
    if (diffDays === 1) return "+1 day";
    if (diffDays === -1) return "-1 day";
    return diffDays > 0 ? `+${diffDays} days` : `${diffDays} days`;
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function getCityTimeInfo(date, timeZone, use24Hour, referenceTimeZone) {
    const parts = getPartsInTimeZone(date, timeZone);
    const refTz = referenceTimeZone || Intl.DateTimeFormat().resolvedOptions().timeZone;
    const refParts = getPartsInTimeZone(date, refTz);

    let displayHour = parts.hour;
    let period = "";
    if (!use24Hour) {
      period = parts.hour >= 12 ? "PM" : "AM";
      displayHour = parts.hour % 12;
      if (displayHour === 0) displayHour = 12;
    }

    const timeMain = `${use24Hour ? pad2(displayHour) : displayHour}:${pad2(parts.minute)}`;
    const seconds = pad2(parts.second);

    const dateStr = new Intl.DateTimeFormat("en-US", {
      timeZone,
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric"
    }).format(date);

    const { tzShort, tzLong, utcOffset } = getTimeZoneNames(date, timeZone);
    const { observesDst, isDstActive, dstLabel } = getDstStatus(date, timeZone);
    const phase = getDayPhase(parts.hour);
    const dayDiffLabel = getDayDiffLabel(parts, refParts);

    return {
      timeMain,
      seconds,
      period,
      dateStr,
      tzShort,
      tzLong,
      utcOffset,
      observesDst,
      isDstActive,
      dstLabel,
      hour24: parts.hour,
      phase,
      dayDiffLabel
    };
  }

  /**
   * Converts a wall-clock YYYY-MM-DDTHH:mm(:ss) string in a specific IANA timezone into a UTC Date.
   */
  function dateFromZonedLocalValue(localStr, timeZone) {
    const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?/.exec((localStr || "").trim());
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const hour = Number(match[4]);
    const minute = Number(match[5]);
    const second = Number(match[6] || 0);

    const targetUtcGuess = Date.UTC(year, month - 1, day, hour, minute, second);
    let candidate = new Date(targetUtcGuess);

    for (let i = 0; i < 2; i += 1) {
      const actual = getPartsInTimeZone(candidate, timeZone);
      const actualAsUtc = Date.UTC(
        actual.year,
        actual.month - 1,
        actual.day,
        actual.hour,
        actual.minute,
        actual.second
      );
      const diff = targetUtcGuess - actualAsUtc;
      if (diff === 0) break;
      candidate = new Date(candidate.getTime() + diff);
    }

    return candidate;
  }

  function toZonedLocalValue(date, timeZone) {
    const p = getPartsInTimeZone(date, timeZone);
    return `${p.year}-${pad2(p.month)}-${pad2(p.day)}T${pad2(p.hour)}:${pad2(p.minute)}:${pad2(p.second)}`;
  }

  global.WorldClock = {
    CITIES,
    ALL_TIMEZONES,
    DEFAULT_CITY_IDS,
    getAllTimeZones,
    getLocationById,
    searchLocations,
    getCityTimeInfo,
    dateFromZonedLocalValue,
    toZonedLocalValue
  };
})(window);
