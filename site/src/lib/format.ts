import type { TFunction } from "i18next";

/**
 * Format a timestamp into a localized "time ago" string ("5 minutes ago", "5 分钟前").
 * @param timestamp - ISO date string or Date object
 * @param locale - current UI language (i18n.language)
 */
export const formatTimeAgo = (
  timestamp: string | Date | null | undefined,
  locale: string,
  t: TFunction
): string => {
  if (!timestamp) return t("time.never");

  const diffMs = Date.now() - new Date(timestamp).getTime();
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  // Future dates and anything under a minute
  if (diffMinutes < 1) return t("time.justNow");

  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "always" });
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMinutes < 60) return rtf.format(-diffMinutes, "minute");
  if (diffHours < 24) return rtf.format(-diffHours, "hour");
  if (diffDays < 30) return rtf.format(-diffDays, "day");
  if (diffDays < 365) return rtf.format(-Math.floor(diffDays / 30), "month");
  return rtf.format(-Math.floor(diffDays / 365), "year");
};

/** Human readable byte count ("1.5 MB"), base 1024. */
export const formatBytes = (bytes: number): string => {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const v = bytes / 1024 ** i;
  return `${v >= 100 || i === 0 ? Math.round(v) : v.toFixed(1)} ${units[i]}`;
};

/** Compact remaining time ("45m", "5h", "3d") for a positive duration in ms. */
export const formatDuration = (ms: number): string => {
  const minutes = Math.max(1, Math.ceil(ms / 60_000));
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `${hours}h`;
  return `${Math.round(hours / 24)}d`;
};

const pad2 = (n: number) => String(n).padStart(2, "0");

function toDate(value: string | Date | number): Date {
  if (value instanceof Date) return value;
  if (typeof value === "number") return new Date(value);
  return new Date(value.includes("T") ? value : value.replace(" ", "T"));
}

/**
 * Locale-aware timestamp (24-hour "YYYY-MM-DD HH:mm:ss" in Chinese, clean 24-hour date/time in English).
 */
export const formatDateTime = (
  value: string | Date | number | null | undefined,
  locale: string
): string => {
  if (value === null || value === undefined || value === "") return "—";
  const d = toDate(value);
  if (Number.isNaN(d.getTime())) return "—";
  if (locale.startsWith("zh")) {
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
  }
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).format(d);
};

/** Compact 24-hour clock time ("HH:mm" or "HH:mm:ss") consistent across locales and charts. */
export const formatClockTime = (
  value: string | Date | number,
  withSeconds = false
): string => {
  const d = toDate(value);
  if (Number.isNaN(d.getTime())) return "—";
  return withSeconds
    ? `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`
    : `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
};
