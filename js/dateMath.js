(function (global) {
  "use strict";

  const UNIT_ORDER = ["years", "months", "days", "hours", "minutes", "seconds"];
  const UNIT_LABELS = {
    years: ["year", "years"],
    months: ["month", "months"],
    days: ["day", "days"],
    hours: ["hour", "hours"],
    minutes: ["minute", "minutes"],
    seconds: ["second", "seconds"]
  };

  const MS_PER_SECOND = 1000;
  const MS_PER_MINUTE = 60 * MS_PER_SECOND;
  const MS_PER_HOUR = 60 * MS_PER_MINUTE;
  const MS_PER_DAY = 24 * MS_PER_HOUR;

  function daysInMonth(year, monthIndex) {
    return new Date(year, monthIndex + 1, 0).getDate();
  }

  /**
   * Adds deltaMonths to a Date, clamping day-of-month to the target month's length
   * (e.g. Jan 31 + 1 month -> Feb 28/29) while preserving time of day.
   */
  function addMonthsClamped(date, deltaMonths) {
    const result = new Date(date.getTime());
    const originalDay = result.getDate();
    const targetMonthTotal = result.getMonth() + deltaMonths;
    const targetYear = result.getFullYear() + Math.floor(targetMonthTotal / 12);
    const normalizedMonth = ((targetMonthTotal % 12) + 12) % 12;
    const maxDay = daysInMonth(targetYear, normalizedMonth);

    result.setDate(1);
    result.setFullYear(targetYear, normalizedMonth, Math.min(originalDay, maxDay));
    return result;
  }

  function addYearsClamped(date, deltaYears) {
    return addMonthsClamped(date, deltaYears * 12);
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function toDateTimeLocalValue(date) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "";
    return (
      date.getFullYear() +
      "-" +
      pad2(date.getMonth() + 1) +
      "-" +
      pad2(date.getDate()) +
      "T" +
      pad2(date.getHours()) +
      ":" +
      pad2(date.getMinutes()) +
      ":" +
      pad2(date.getSeconds())
    );
  }

  function fromDateTimeLocalValue(str) {
    if (!str || typeof str !== "string") return null;
    const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?/.exec(str.trim());
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    const hour = Number(match[4]);
    const minute = Number(match[5]);
    const second = Number(match[6] || 0);
    const d = new Date(year, month, day, hour, minute, second, 0);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  function pluralize(unit, value) {
    const pair = UNIT_LABELS[unit];
    if (!pair) return unit;
    return value === 1 ? pair[0] : pair[1];
  }

  /**
   * Computes calendar-aware cascading difference across user-selected units.
   */
  function calculateDateDifference(startDate, endDate, selectedUnits) {
    const startMs = startDate.getTime();
    const endMs = endDate.getTime();
    let direction = "same";
    if (endMs > startMs) direction = "future";
    else if (endMs < startMs) direction = "past";

    const earlier = startMs <= endMs ? new Date(startMs) : new Date(endMs);
    const later = startMs <= endMs ? new Date(endMs) : new Date(startMs);

    const activeSet = new Set(
      Array.isArray(selectedUnits) && selectedUnits.length > 0 ? selectedUnits : UNIT_ORDER
    );
    const orderedActive = UNIT_ORDER.filter((u) => activeSet.has(u));

    let cursor = new Date(earlier.getTime());
    const breakdown = [];

    if (activeSet.has("years")) {
      let years = later.getFullYear() - cursor.getFullYear();
      let candidate = addYearsClamped(cursor, years);
      if (candidate.getTime() > later.getTime()) {
        years -= 1;
        candidate = addYearsClamped(cursor, years);
      }
      years = Math.max(0, years);
      cursor = candidate;
      breakdown.push({ unit: "years", value: years, label: pluralize("years", years) });
    }

    if (activeSet.has("months")) {
      let months =
        (later.getFullYear() - cursor.getFullYear()) * 12 +
        (later.getMonth() - cursor.getMonth());
      let candidate = addMonthsClamped(cursor, months);
      if (candidate.getTime() > later.getTime()) {
        months -= 1;
        candidate = addMonthsClamped(cursor, months);
      }
      months = Math.max(0, months);
      cursor = candidate;
      breakdown.push({ unit: "months", value: months, label: pluralize("months", months) });
    }

    let remainingMs = Math.max(0, later.getTime() - cursor.getTime());

    if (activeSet.has("days")) {
      const days = Math.floor(remainingMs / MS_PER_DAY);
      remainingMs -= days * MS_PER_DAY;
      breakdown.push({ unit: "days", value: days, label: pluralize("days", days) });
    }

    if (activeSet.has("hours")) {
      const hours = Math.floor(remainingMs / MS_PER_HOUR);
      remainingMs -= hours * MS_PER_HOUR;
      breakdown.push({ unit: "hours", value: hours, label: pluralize("hours", hours) });
    }

    if (activeSet.has("minutes")) {
      const minutes = Math.floor(remainingMs / MS_PER_MINUTE);
      remainingMs -= minutes * MS_PER_MINUTE;
      breakdown.push({ unit: "minutes", value: minutes, label: pluralize("minutes", minutes) });
    }

    if (activeSet.has("seconds")) {
      const seconds = Math.floor(remainingMs / MS_PER_SECOND);
      remainingMs -= seconds * MS_PER_SECOND;
      breakdown.push({ unit: "seconds", value: seconds, label: pluralize("seconds", seconds) });
    }

    const totalMs = Math.abs(endMs - startMs);
    const totals = {
      totalDays: totalMs / MS_PER_DAY,
      totalHours: totalMs / MS_PER_HOUR,
      totalMinutes: totalMs / MS_PER_MINUTE,
      totalSeconds: Math.floor(totalMs / MS_PER_SECOND)
    };

    const hasRemainder = remainingMs >= 1000;
    const summaryText = breakdown.map((item) => `${item.value} ${item.label}`).join(", ");

    return {
      direction,
      orderedActive,
      breakdown,
      hasRemainder,
      remainingSeconds: Math.floor(remainingMs / 1000),
      totals,
      summaryText
    };
  }

  /**
   * Adds or subtracts any combination of years, months, days, hours, minutes, seconds.
   */
  function shiftDate(baseDate, units, operation) {
    const sign = operation === "subtract" ? -1 : 1;
    const years = Math.max(0, Number(units.years) || 0) * sign;
    const months = Math.max(0, Number(units.months) || 0) * sign;
    const days = Math.max(0, Number(units.days) || 0) * sign;
    const hours = Math.max(0, Number(units.hours) || 0) * sign;
    const minutes = Math.max(0, Number(units.minutes) || 0) * sign;
    const seconds = Math.max(0, Number(units.seconds) || 0) * sign;

    let result = new Date(baseDate.getTime());

    if (years !== 0 || months !== 0) {
      result = addMonthsClamped(result, years * 12 + months);
    }

    if (days !== 0) {
      result.setDate(result.getDate() + days);
    }

    const msDelta = hours * MS_PER_HOUR + minutes * MS_PER_MINUTE + seconds * MS_PER_SECOND;
    if (msDelta !== 0) {
      result = new Date(result.getTime() + msDelta);
    }

    return result;
  }

  function formatFullDateTime(date, use24Hour) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "Invalid date";
    return new Intl.DateTimeFormat(undefined, {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: !use24Hour
    }).format(date);
  }

  function formatRelativeFromNow(targetDate, nowDate) {
    const now = nowDate || new Date();
    const diffSec = Math.round((targetDate.getTime() - now.getTime()) / 1000);
    const absSec = Math.abs(diffSec);

    if (absSec < 5) return "right now";
    const suffix = diffSec >= 0 ? "from now" : "ago";

    if (absSec < 60) return `${absSec}s ${suffix}`;
    const absMin = Math.round(absSec / 60);
    if (absMin < 60) return `${absMin}m ${suffix}`;
    const absHours = Math.round(absSec / 3600);
    if (absHours < 48) return `${absHours}h ${suffix}`;
    const absDays = Math.round(absSec / 86400);
    if (absDays < 60) return `${absDays}d ${suffix}`;
    const absMonths = Math.round(absDays / 30.4375);
    if (absMonths < 24) return `${absMonths}mo ${suffix}`;
    const absYears = (absDays / 365.25).toFixed(1);
    return `${absYears}y ${suffix}`;
  }

  function formatShiftSummary(units, operation) {
    const active = UNIT_ORDER.filter((u) => (Number(units[u]) || 0) > 0).map((u) => {
      const val = Math.floor(Number(units[u]));
      return `${val} ${pluralize(u, val)}`;
    });
    if (active.length === 0) return "No offset applied";
    const verb = operation === "subtract" ? "Subtracted" : "Added";
    return `${verb} ${active.join(", ")}`;
  }

  global.DateMath = {
    UNIT_ORDER,
    addMonthsClamped,
    addYearsClamped,
    toDateTimeLocalValue,
    fromDateTimeLocalValue,
    calculateDateDifference,
    shiftDate,
    formatFullDateTime,
    formatRelativeFromNow,
    formatShiftSummary
  };
})(window);
