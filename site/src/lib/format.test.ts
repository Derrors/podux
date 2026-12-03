import { describe, expect, it } from "vitest";
import { formatClockTime, formatDateTime } from "./format";

describe("formatDateTime", () => {
  it("formats local dates as 24-hour YYYY-MM-DD HH:mm:ss in Chinese", () => {
    const midnight = new Date(2026, 10, 5, 0, 5, 9);
    expect(formatDateTime(midnight, "zh")).toBe("2026-11-05 00:05:09");
    expect(formatDateTime(midnight, "zh-CN")).toBe("2026-11-05 00:05:09");
  });

  it("formats midnight using h23 (00:xx, never 24:xx) in English", () => {
    const midnight = new Date(2026, 10, 5, 0, 5, 9);
    const out = formatDateTime(midnight, "en");
    expect(out).toContain("00:05:09");
    expect(out).not.toContain("24:");
    expect(out).not.toMatch(/AM|PM/i);
  });

  it("parses PocketBase space-separated UTC timestamps", () => {
    const out = formatDateTime("2026-11-22 10:15:00.000Z", "zh");
    expect(out).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
  });

  it("returns an em dash for empty or invalid input", () => {
    expect(formatDateTime("", "zh")).toBe("—");
    expect(formatDateTime(null, "en")).toBe("—");
    expect(formatDateTime(undefined, "en")).toBe("—");
    expect(formatDateTime("not-a-date", "zh")).toBe("—");
  });
});

describe("formatClockTime", () => {
  it("formats 24-hour HH:mm and HH:mm:ss including midnight", () => {
    const d = new Date(2026, 0, 1, 0, 7, 4);
    expect(formatClockTime(d)).toBe("00:07");
    expect(formatClockTime(d, true)).toBe("00:07:04");
  });

  it("returns an em dash for invalid values", () => {
    expect(formatClockTime("invalid")).toBe("—");
  });
});
