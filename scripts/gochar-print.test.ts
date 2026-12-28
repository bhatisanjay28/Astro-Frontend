import { describe, expect, test } from "bun:test";
import type { GocharData, GocharEvent } from "../src/lib/gochar";
import {
  buildPrintSummary,
  parsePrintScope,
  printBackUrl,
  printScopeUrl,
} from "../src/lib/gochar-print";

const event = (id: string, planet: string, label: string): GocharEvent => ({
  id,
  planet,
  planet_label: planet,
  kind: "sign_ingress",
  annual: true,
  start_utc: "2027-03-01T00:00:00Z",
  end_utc: null,
  start_ist: "2027-03-01T05:30:00+05:30",
  end_ist: null,
  date_label: "1 Mar 2027, 05:30",
  end_label: null,
  label,
  detail: "Published movement",
  facts: {},
});

const data: GocharData = {
  year: 2027,
  lang: "en",
  revision: "verified-edition",
  edition: { year: 2027, archive: false, is_fallback: false },
  publishedYears: [2027],
  events: [event("a", "jupiter", "Jupiter movement"), event("b", "venus", "Venus movement")],
  copy: { "lib.template.year_hero": "Edition {year}", "ui.gochar.note.method": "Verified method" },
  edition_copy: {},
  planet_labels: { jupiter: "Jupiter" },
  sign_labels: { aries: "Aries" },
};

describe("Gochar print scope", () => {
  test("accepts only known scopes and matching slugs", () => {
    expect(parsePrintScope(new URLSearchParams())).toEqual({ mode: "year" });
    expect(parsePrintScope(new URLSearchParams("scope=planet&slug=jupiter"))).toEqual({
      mode: "planet",
      slug: "jupiter",
    });
    expect(parsePrintScope(new URLSearchParams("scope=sign&slug=aries"))).toEqual({
      mode: "sign",
      slug: "aries",
    });
    expect(parsePrintScope(new URLSearchParams("scope=eclipses"))).toEqual({ mode: "eclipses" });
    expect(parsePrintScope(new URLSearchParams("scope=planet&slug=aries"))).toBeNull();
    expect(parsePrintScope(new URLSearchParams("scope=all&slug=jupiter"))).toBeNull();
    expect(parsePrintScope(new URLSearchParams("scope=all&scope=planet"))).toBeNull();
  });

  test("preserves a scope across localized print links, but leaves the source route usable", () => {
    const scope = { mode: "sign", slug: "aries" } as const;
    expect(printScopeUrl("hi", 2027, scope)).toBe("/hi/gochar/2027/print/?scope=sign&slug=aries");
    expect(printBackUrl("hi", 2027, scope)).toBe("/hi/gochar/2027/moon-sign/aries/");
    expect(printScopeUrl("en", 2027, { mode: "year" })).toBe("/gochar/2027/print/");
  });

  test("restricts planet scope and calculates activity from the scoped timeline", () => {
    const summary = buildPrintSummary(data, { mode: "planet", slug: "jupiter" });
    expect(summary.title).toBe("Jupiter transit summary 2027");
    expect(summary.sourceNote).toBe("Verified method");
    const timeline = summary.sections.find(
      (section) => section.heading === "Dated transit timeline",
    );
    expect(timeline?.rows).toEqual([
      ["1 Mar 2027, 05:30", "Jupiter movement", "Published movement"],
    ]);
    const monthly = summary.sections.find(
      (section) => section.heading === "Month-by-month activity",
    );
    expect(monthly?.rows).toHaveLength(12);
    expect(monthly?.rows[2]).toEqual(["March", "1"]);
  });

  test("uses backend scoped events as authoritative and localizes the title", () => {
    const summary = buildPrintSummary(
      { ...data, lang: "hi", sign_labels: { aries: "मेष" } },
      { mode: "sign", slug: "aries" },
      [data.events[1]],
    );
    expect(summary.title).toContain("मेष चंद्र राशि");
    expect(
      summary.sections.find((section) => section.heading === "तिथि अनुसार गोचर")?.rows[0][1],
    ).toBe("Venus movement");
    expect(
      summary.sections.some((section) =>
        section.rows.some((row) => row.includes("Jupiter movement")),
      ),
    ).toBe(false);
  });
});
