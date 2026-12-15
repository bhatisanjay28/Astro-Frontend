/**
 * Unit tests for the pure date helpers behind the sitemap lastmod rules
 * (S38). They must resolve dates in IST (Asia/Kolkata, fixed UTC+5:30) exactly
 * like the backend's ist.ts, because a UTC-naive implementation stamps the
 * wrong day for every build that finishes between 18:30 UTC and midnight UTC.
 * The entry builder itself needs the backend API, so only the pure helpers
 * are tested here: bun test scripts/sitemap-entries.test.ts
 */
import { describe, expect, test } from "bun:test";
import { istDateKey, periodLastmod, toDateOnly } from "../src/lib/sitemap-entries";

const utc = (iso: string): Date => new Date(iso);

describe("istDateKey", () => {
  test("shifts a UTC instant to the IST calendar date (fixed +05:30)", () => {
    // 18:29 UTC is still 23:59 of the same IST day; 18:31 UTC is 00:10 of the next.
    expect(istDateKey(utc("2026-03-15T18:29:00Z"))).toBe("2026-03-15");
    expect(istDateKey(utc("2026-03-15T18:31:00Z"))).toBe("2026-03-16");
  });
});

describe("periodLastmod — follows the backend periodDateKey, resolved in IST", () => {
  test("daily → the build date", () => {
    expect(periodLastmod("daily", utc("2026-07-04T12:00:00Z"))).toBe("2026-07-04");
  });

  test("yesterday → the previous IST day; tomorrow → the next", () => {
    expect(periodLastmod("yesterday", utc("2026-07-04T12:00:00Z"))).toBe("2026-07-03");
    expect(periodLastmod("tomorrow", utc("2026-07-04T12:00:00Z"))).toBe("2026-07-05");
  });

  test("weekly → that week's Monday, and the IST day decides the week", () => {
    // Sunday 2026-03-15 19:00Z = IST Monday 2026-03-16 00:30 → Monday 03-16.
    // A UTC-naive computation would return the previous Monday 2026-03-09.
    expect(periodLastmod("weekly", utc("2026-03-15T19:00:00Z"))).toBe("2026-03-16");
    // Midweek stays in the same Monday week.
    expect(periodLastmod("weekly", utc("2026-03-18T10:00:00Z"))).toBe("2026-03-16");
  });

  test("monthly → the 1st of the IST month", () => {
    expect(periodLastmod("monthly", utc("2026-07-04T12:00:00Z"))).toBe("2026-07-01");
  });

  test("yearly → 1 January of the IST year", () => {
    expect(periodLastmod("yearly", utc("2026-07-04T12:00:00Z"))).toBe("2026-01-01");
  });

  test("IST midnight boundary flips the daily key while UTC still reads the old day", () => {
    expect(periodLastmod("daily", utc("2026-03-15T18:29:00Z"))).toBe("2026-03-15");
    expect(periodLastmod("daily", utc("2026-03-15T18:31:00Z"))).toBe("2026-03-16");
  });

  test("year boundary: UTC is still in December when IST is already in January", () => {
    // 2026-12-31 20:00Z = IST 2027-01-01 01:30.
    expect(periodLastmod("daily", utc("2026-12-31T20:00:00Z"))).toBe("2027-01-01");
    expect(periodLastmod("monthly", utc("2026-12-31T20:00:00Z"))).toBe("2027-01-01");
    expect(periodLastmod("yearly", utc("2026-12-31T20:00:00Z"))).toBe("2027-01-01");
    expect(periodLastmod("yesterday", utc("2026-12-31T20:00:00Z"))).toBe("2026-12-31");
    // Friday 2027-01-01 (IST) → Monday on-or-before is 2026-12-28.
    expect(periodLastmod("weekly", utc("2027-01-01T04:00:00Z"))).toBe("2026-12-28");
  });
});

describe("toDateOnly", () => {
  test("keeps the YYYY-MM-DD part of an ISO timestamp", () => {
    expect(toDateOnly("2026-01-02T03:04:05.000Z")).toBe("2026-01-02");
  });

  test("returns undefined for missing or non-date values", () => {
    expect(toDateOnly(undefined)).toBeUndefined();
    expect(toDateOnly(null)).toBeUndefined();
    expect(toDateOnly("")).toBeUndefined();
    expect(toDateOnly("not-a-date")).toBeUndefined();
  });
});
