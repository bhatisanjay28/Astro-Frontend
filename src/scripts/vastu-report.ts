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
  evidence_status?: "VERIFIED" | "DISPUTED" | "UNSOURCED";
  school?: string | null;
  references?: { title: string; url?: string }[];
  recommendation?: {
    zones: string[];
    basis: string;
    remedy: string;
    comparison: Comparison;
  } | null;
  observations: {
    explanation: string;
    practical: string;
    sources: { work_key: string; title: string; locator: string }[];
  }[];
};
type Report = {
  release_version: string;
  findings: Finding[];
  summary?: Record<Comparison, number>;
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
  unavailable: ["No sourced direction verdict", "स्रोतयुक्त दिशा निर्णय नहीं"],
};
const sourcePaths: Record<string, string> = {
  "brihat-samhita": "learn-brihat-samhita",
  "agni-purana": "learn-agni-purana",
  manasara: "learn-manasara",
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
  node(report, "h2", t("Your Vastu room report", "आपकी वास्तु कक्ष रिपोर्ट"));
  node(report, "p", `${t("Guidance edition", "मार्गदर्शन संस्करण")} · ${data.release_version}`);

  const summary = node(report, "section", undefined, "vastu-summary");
  node(summary, "h3", t("Direction comparison chart", "दिशा तुलना चार्ट"));
  const chart = node(summary, "div", undefined, "vastu-chart");
  for (const key of Object.keys(statuses) as Comparison[]) {
    const count = data.summary?.[key] ?? 0;
    const item = node(chart, "div", undefined, "vastu-chart-item");
    node(item, "span", statusText(key));
    node(item, "strong", `${count} / ${data.findings.length}`);
    const track = node(item, "div", undefined, "vastu-chart-track");
    track.setAttribute("aria-hidden", "true");
    const fill = node(track, "div", undefined, `vastu-chart-fill ${key}`);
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
  node(table, "caption", t("Actual and recommended directions", "वर्तमान और अनुशंसित दिशाएँ"));
  const headers = node(node(table, "thead"), "tr");
  for (const title of [
    t("Room", "कक्ष"),
    t("Recorded", "दर्ज दिशा"),
    t("Recommended", "अनुशंसित"),
    t("Comparison", "तुलना"),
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
    node(row, "td", directionNames(finding.recommendation?.zones ?? [], hi) || "—");
    node(row, "td", statusText(status(finding)), `vastu-status ${status(finding)}`);
  }

  node(report, "h3", t("Room recommendations and remedies", "कक्ष अनुशंसाएँ और उपाय"));
  const cards = node(report, "div", undefined, "vastu-report-cards");
  for (const finding of data.findings) {
    const card = node(cards, "article", undefined, "vastu-report-card");
    card.id = `vastu-finding-${finding.space_key}`;
    node(card, "h4", name(finding));
    const rec = finding.recommendation;
    node(card, "span", statusText(status(finding)), `vastu-status ${status(finding)}`);
    if (finding.evidence_status)
      node(
        card,
        "p",
        finding.evidence_status === "VERIFIED"
          ? t("Verified traditional rule", "स्रोत सत्यापित पारंपरिक नियम")
          : finding.evidence_status === "DISPUTED"
            ? t("Different traditional views", "परंपराओं में मतभेद")
            : t("Needs sourced rule", "स्रोतयुक्त नियम आवश्यक"),
        "vastu-basis",
      );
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
      node(card, "p", hi ? "शास्त्रीय आवासीय और राजप्रासाद विन्यास" : rec.basis, "vastu-basis");
    }
    if (finding.guidance) node(card, "p", finding.guidance);
    if (!rec && finding.remedy) {
      node(card, "h5", t("Practical observation", "व्यावहारिक सुझाव"));
      node(card, "p", finding.remedy);
    }
    if (finding.references?.length) {
      node(card, "h5", t("References", "संदर्भ"));
      for (const source of finding.references) {
        if (source.url?.startsWith("/vastu/")) {
          const a = document.createElement("a");
          a.href = `${hi ? "/hi" : ""}${source.url}`;
          a.textContent = source.title;
          card.append(a, document.createElement("br"));
        } else {
          node(card, "p", source.title, "vastu-basis");
        }
      }
    }
    if (rec) {
      node(
        card,
        "h5",
        rec.comparison === "aligns"
          ? t("Maintain this arrangement", "इस व्यवस्था को बनाए रखें")
          : t("Practical remedy", "व्यावहारिक उपाय"),
      );
      node(card, "p", rec.remedy);
    }
    for (const obs of finding.observations) {
      node(card, "h5", t("Classical text comparison", "शास्त्रीय ग्रंथ तुलना"));
      node(card, "p", obs.explanation);
      node(card, "p", obs.practical);
      for (const source of obs.sources) {
        const path = sourcePaths[source.work_key];
        if (path) {
          const link = document.createElement("a");
          link.href = `${hi ? "/hi" : ""}/vastu/${path}/`;
          link.textContent = `${source.title} ${source.locator}`;
          card.append(link, document.createElement("br"));
        }
      }
    }
  }
  const print = document.createElement("button");
  print.type = "button";
  print.className = "secondary";
  print.textContent = t("Print visual report", "दृश्य रिपोर्ट प्रिंट करें");
  print.addEventListener("click", () => window.print());
  report.append(print);
}
