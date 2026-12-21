/** Render the backend's customary direction comparison as a schematic report. */
type Comparison = "aligns" | "different" | "uncertain" | "unavailable";
type Finding = {
  space_key: string;
  space_type: string;
  visual_zone: string | null;
  comparison: Comparison;
  measurement: { candidates: string[]; true_bearing: number | null; model?: string } | null;
  guidance?: string | null;
  remedy?: string | null;
  detail?: {
    reason: string;
    observation: string;
    mistake: string;
    faq_question: string;
    faq_answer: string;
  };
  recommendation?: {
    zones: string[];
    alternatives?: string[];
    avoid_directions?: string[];
    comparison: Comparison;
  } | null;
};
type Report = {
  property_type: string;
  findings: Finding[];
  summary?: Record<Comparison, number>;
  direction_summary?: Record<string, number>;
};

const directions: Record<string, [string, string]> = {
  N: ["North", "उत्तर"],
  NNE: ["North-northeast", "उत्तर-उत्तरपूर्व"],
  NE: ["Northeast", "उत्तर-पूर्व"],
  ENE: ["East-northeast", "पूर्व-उत्तरपूर्व"],
  E: ["East", "पूर्व"],
  ESE: ["East-southeast", "पूर्व-दक्षिणपूर्व"],
  SE: ["Southeast", "दक्षिण-पूर्व"],
  SSE: ["South-southeast", "दक्षिण-दक्षिणपूर्व"],
  S: ["South", "दक्षिण"],
  SSW: ["South-southwest", "दक्षिण-दक्षिणपश्चिम"],
  SW: ["Southwest", "दक्षिण-पश्चिम"],
  WSW: ["West-southwest", "पश्चिम-दक्षिणपश्चिम"],
  W: ["West", "पश्चिम"],
  WNW: ["West-northwest", "पश्चिम-उत्तरपश्चिम"],
  NW: ["Northwest", "उत्तर-पश्चिम"],
  NNW: ["North-northwest", "उत्तर-उत्तरपश्चिम"],
};
const statuses: Record<Comparison, [string, string]> = {
  aligns: ["Matches preference", "प्राथमिकता से मेल"],
  different: ["Different direction", "भिन्न दिशा"],
  uncertain: ["Direction uncertain", "दिशा अनिश्चित"],
  unavailable: ["Recorded arrangement", "दर्ज व्यवस्था"],
};

export function directionNames(zones: string[], hi: boolean): string {
  return zones.map((zone) => directions[zone]?.[hi ? 1 : 0] ?? zone).join(", ");
}

export function renderVastuReport(
  result: HTMLElement,
  data: Report,
  names: Map<string, string>,
  hi: boolean,
) {
  const t = (en: string, hindi: string) => (hi ? hindi : en);
  const node = (parent: HTMLElement, tag: string, value?: string, css?: string) => {
    const element = document.createElement(tag);
    if (value !== undefined) element.textContent = value;
    if (css) element.className = css;
    parent.append(element);
    return element;
  };
  const roomNames = new Map<string, string>();
  const counts = new Map<string, number>();
  for (const finding of data.findings) {
    const label = names.get(finding.space_key) ?? finding.space_type;
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  const seen = new Map<string, number>();
  for (const finding of data.findings) {
    const label = names.get(finding.space_key) ?? finding.space_type;
    const number = (seen.get(label) ?? 0) + 1;
    seen.set(label, number);
    roomNames.set(finding.space_key, (counts.get(label) ?? 0) > 1 ? `${label} ${number}` : label);
  }
  const name = (finding: Finding) => roomNames.get(finding.space_key) ?? finding.space_type;
  const status = (finding: Finding) => finding.comparison ?? "unavailable";
  const statusText = (comparison: Comparison) => statuses[comparison][hi ? 1 : 0];
  const report = node(result, "section", undefined, "vastu-report");
  node(report, "h2", t("Your recorded layout", "आपका दर्ज विन्यास"));

  const summary = node(report, "section", undefined, "vastu-summary");
  const hasRecommendations = data.findings.some((finding) => !!finding.recommendation);
  node(
    summary,
    "h3",
    hasRecommendations
      ? t("Direction comparison chart", "दिशा तुलना चार्ट")
      : t("Recorded area directions", "दर्ज क्षेत्रों की दिशाएँ"),
  );
  const chart = node(summary, "div", undefined, "vastu-chart");
  const chartEntries = hasRecommendations
    ? (Object.keys(statuses) as Comparison[]).map((key) => ({
        label: statusText(key),
        count: data.summary?.[key] ?? 0,
        color: key,
      }))
    : Object.entries(data.direction_summary ?? {}).map(([zone, count]) => ({
        label:
          zone === "unknown"
            ? t("Uncertain or unmeasured", "अनिश्चित या बिना माप")
            : directionNames([zone], hi),
        count,
        color: "unavailable",
      }));
  for (const { label, count, color } of chartEntries) {
    const item = node(chart, "div", undefined, "vastu-chart-item");
    node(item, "span", label);
    node(item, "strong", `${count} / ${data.findings.length}`);
    const track = node(item, "div", undefined, "vastu-chart-track");
    track.setAttribute("aria-hidden", "true");
    const fill = node(track, "div", undefined, `vastu-chart-fill ${color}`);
    fill.style.width = `${data.findings.length ? (count / data.findings.length) * 100 : 0}%`;
  }

  const panel = node(report, "figure", undefined, "vastu-zone-panel");
  node(panel, "h3", t("Directional floor plan", "दिशात्मक तल योजना"));
  node(
    panel,
    "p",
    t(
      "North is at the top. Room markers show your entered sectors; exact walls, room sizes and distances require a measured plan.",
      "उत्तर ऊपर है। कक्ष चिह्न आपके दर्ज दिशा क्षेत्र दर्शाते हैं; सटीक दीवारें, आकार और दूरियाँ मापी योजना से मिलती हैं।",
    ),
  );
  const sixteen = data.findings.some((finding) => finding.measurement?.model === "compass16");
  const grid = node(
    panel,
    "div",
    undefined,
    sixteen ? "vastu-zone-grid zones16" : "vastu-zone-grid",
  );
  const gridZones = sixteen
    ? [
        "NW",
        "NNW",
        "N",
        "NNE",
        "NE",
        "WNW",
        "C",
        "ENE",
        "W",
        "E",
        "WSW",
        "ESE",
        "SW",
        "SSW",
        "S",
        "SSE",
        "SE",
      ]
    : ["NW", "N", "NE", "W", "C", "E", "SW", "S", "SE"];
  for (const zone of gridZones) {
    const cell = node(grid, "section", undefined, `vastu-zone zone-${zone.toLowerCase()}`);
    const heading = node(
      cell,
      "h4",
      zone === "C" ? t("Centre", "ब्रह्मस्थान") : sixteen ? zone : directionNames([zone], hi),
    );
    if (zone !== "C" && sixteen) {
      heading.title = directionNames([zone], hi);
      heading.setAttribute("aria-label", directionNames([zone], hi));
    }
    if (zone === "C") {
      node(cell, "span", t("Reference point", "संदर्भ बिंदु"), "vastu-zone-center");
      continue;
    }
    for (const finding of data.findings.filter((item) => item.visual_zone === zone)) {
      const marker = node(cell, "span", name(finding), `vastu-zone-marker ${status(finding)}`);
      marker.setAttribute("title", statusText(status(finding)));
      node(marker, "small", statusText(status(finding)));
    }
  }
  const unknown = data.findings.filter((finding) => !finding.visual_zone);
  if (unknown.length) {
    const note = node(panel, "figcaption", undefined, "vastu-zone-unknown");
    node(note, "strong", t("Uncertain or unmeasured rooms", "अनिश्चित या बिना माप वाले कक्ष"));
    node(note, "p", unknown.map(name).join(", "));
  }

  const tableWrapper = node(report, "div", undefined, "vastu-table-wrapper");
  tableWrapper.tabIndex = 0;
  tableWrapper.setAttribute("role", "region");
  tableWrapper.setAttribute("aria-label", t("Room direction comparison", "कक्ष दिशा तुलना"));
  const table = node(tableWrapper, "table", undefined, "vastu-comparison-table");
  node(
    table,
    "caption",
    hasRecommendations
      ? t("Actual and recommended directions", "वर्तमान और अनुशंसित दिशाएँ")
      : t("Recorded area directions", "दर्ज क्षेत्रों की दिशाएँ"),
  );
  const headers = node(node(table, "thead"), "tr");
  for (const title of [
    t("Room", "कक्ष"),
    t("Recorded", "दर्ज दिशा"),
    ...(hasRecommendations ? [t("Recommended", "अनुशंसित"), t("Comparison", "तुलना")] : []),
  ]) {
    node(headers, "th", title).setAttribute("scope", "col");
  }
  const body = node(table, "tbody");
  for (const finding of data.findings) {
    const row = node(body, "tr");
    node(row, "th", name(finding)).setAttribute("scope", "row");
    node(
      row,
      "td",
      directionNames(finding.measurement?.candidates ?? [], hi) || t("Unknown", "अज्ञात"),
    );
    if (hasRecommendations) {
      node(row, "td", directionNames(finding.recommendation?.zones ?? [], hi) || "—");
      node(row, "td", statusText(status(finding)), `vastu-status ${status(finding)}`);
    }
  }

  node(report, "h3", t("Area guidance and practical options", "क्षेत्र मार्गदर्शन और व्यावहारिक विकल्प"));
  const cards = node(report, "div", undefined, "vastu-report-cards");
  for (const finding of data.findings) {
    const card = node(cards, "article", undefined, "vastu-report-card");
    card.id = `vastu-finding-${finding.space_key}`;
    node(card, "h4", name(finding));
    const rec = finding.recommendation;
    if (rec) node(card, "span", statusText(status(finding)), `vastu-status ${status(finding)}`);
    node(
      card,
      "p",
      `${t("Recorded direction", "दर्ज दिशा")} · ${directionNames(finding.measurement?.candidates ?? [], hi) || t("Unknown", "अज्ञात")}`,
    );
    if (rec) {
      node(
        card,
        "p",
        `${t("Recommended", "अनुशंसित दिशा")} · ${directionNames(rec.zones, hi)}`,
        "vastu-recommended",
      );
      if (rec.alternatives?.length)
        node(
          card,
          "p",
          `${t("Also acceptable", "अन्य उपयुक्त विकल्प")} · ${directionNames(rec.alternatives, hi)}`,
        );
      if (rec.avoid_directions?.length)
        node(
          card,
          "p",
          `${t("Better avoided", "किन दिशाओं से बचें")} · ${directionNames(rec.avoid_directions, hi)}`,
        );
    }
    if (finding.guidance) node(card, "p", finding.guidance);
    if (finding.detail?.reason) {
      node(card, "h5", t("Why", "क्यों"));
      node(card, "p", finding.detail.reason);
    }
    if (finding.detail?.observation) {
      node(card, "h5", t("What to note on your plan", "योजना में क्या दर्ज करें"));
      node(card, "p", finding.detail.observation);
    }
    if (finding.remedy) {
      node(card, "h5", t("If your layout cannot change", "यदि विन्यास बदलना संभव न हो"));
      node(card, "p", finding.remedy);
    }
    if (finding.detail?.mistake) {
      node(card, "h5", t("Common mistake", "आम भूल"));
      node(card, "p", finding.detail.mistake);
    }
    if (finding.detail?.faq_question && finding.detail.faq_answer) {
      const faq = node(card, "details");
      node(faq, "summary", finding.detail.faq_question);
      node(faq, "p", finding.detail.faq_answer);
    }
    const guide = node(
      card,
      "a",
      t("View area guidance", "क्षेत्र की विस्तृत जानकारी देखें"),
    ) as HTMLAnchorElement;
    guide.href = `${hi ? "/hi" : ""}/vastu/room-guide/?${new URLSearchParams({
      property: data.property_type,
      area: finding.space_type,
    })}`;
    guide.setAttribute("aria-label", `${guide.textContent}: ${name(finding)}`);
  }
  const print = document.createElement("button");
  print.type = "button";
  print.className = "secondary";
  print.textContent = t("Print visual report", "दृश्य रिपोर्ट प्रिंट करें");
  print.addEventListener("click", () => window.print());
  report.append(print);
}
