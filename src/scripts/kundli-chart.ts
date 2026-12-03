export type ChartStyle = "north" | "south" | "east";
export type ChartPlacement = { sign: number; label: string };

const SIZE = 360;
const SVG_NS = "http://www.w3.org/2000/svg";

// North is indexed by house. South and East are indexed by sign.
const NORTH = [
  [180, 64],
  [82, 22],
  [29, 79],
  [84, 158],
  [29, 273],
  [82, 320],
  [180, 245],
  [278, 320],
  [331, 273],
  [276, 158],
  [331, 79],
  [278, 22],
];
const SOUTH = [
  [135, 19],
  [225, 19],
  [315, 19],
  [315, 109],
  [315, 199],
  [315, 289],
  [225, 289],
  [135, 289],
  [45, 289],
  [45, 199],
  [45, 109],
  [45, 19],
];
const EAST = [
  [180, 33],
  [86, 23],
  [29, 76],
  [60, 153],
  [29, 267],
  [86, 304],
  [180, 270],
  [331, 267],
  [274, 304],
  [300, 153],
  [325, 76],
  [274, 23],
];

const PLANET_ABBR: Record<string, string> = {
  Sun: "Su",
  Moon: "Mo",
  Mars: "Ma",
  Mercury: "Me",
  Jupiter: "Ju",
  Venus: "Ve",
  Saturn: "Sa",
  Rahu: "Ra",
  Ketu: "Ke",
};

const PLANET_ABBR_HI: Record<string, string> = {
  Sun: "सू",
  Moon: "चं",
  Mars: "मं",
  Mercury: "बु",
  Jupiter: "गु",
  Venus: "शु",
  Saturn: "श",
  Rahu: "रा",
  Ketu: "के",
};

export function grahaLabel(id: string, retrograde: boolean, lang: string): string {
  const abbr = lang === "hi" ? PLANET_ABBR_HI : PLANET_ABBR;
  return (abbr[id] ?? id.slice(0, 2)) + (retrograde ? "℞" : "");
}

export function drawKundliChart(
  style: ChartStyle,
  ascendant: number,
  placements: ChartPlacement[],
  title: string,
  lang: string,
): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${SIZE} ${SIZE}`);
  svg.setAttribute("width", String(SIZE));
  svg.setAttribute("height", String(SIZE));
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", title);
  svg.classList.add("kundli-chart");

  function add(tag: "path" | "text", attrs: Record<string, string | number>, label?: string) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
    if (label) node.textContent = label;
    svg.append(node);
  }

  const grid = {
    north: "M2 2L358 358M358 2L2 358M180 2L358 180L180 358L2 180Z",
    south: "M90 2V358M270 2V358M2 90H358M2 270H358M180 2V90M180 270V358M2 180H90M270 180H358",
    east: "M120 2V358M240 2V358M2 120H358M2 240H358M2 2L120 120M358 2L240 120M2 358L120 240M358 358L240 240",
  };
  add("path", {
    d: "M2 2H358V358H2Z " + grid[style],
    fill: "none",
    stroke: "currentColor",
    "stroke-width": 1.4,
  });

  const cells = { north: NORTH, south: SOUTH, east: EAST }[style];
  const signNumber = new Intl.NumberFormat(lang === "hi" ? "hi-IN" : "en-IN");
  for (const [index, cell] of cells.entries()) {
    const [x, y] = cell as [number, number];
    const sign = style === "north" ? (index + ascendant) % 12 : index;
    const labels = placements
      .filter((planet) => planet.sign === sign)
      .map((planet) => planet.label);
    const crowded = labels.length > 4;
    const crowdedBottom = crowded && style !== "south" && y > 245;
    const baseline = crowdedBottom ? y - (y > 290 ? 16 : 8) : y;
    const isLagna = sign === ascendant;
    const marker = lang === "hi" ? "लग्न" : "Asc";
    add(
      "text",
      { x, y: baseline, class: "chart-sign", "data-sign": sign, "text-anchor": "middle" },
      signNumber.format(sign + 1) + (isLagna ? ` · ${marker}` : ""),
    );
    // Two labels per line leave room for retrograde markers in the corner cells.
    for (let offset = 0; offset < labels.length; offset += 2) {
      add(
        "text",
        {
          x,
          y: baseline + 16 + (offset / 2) * (crowded ? 11 : 15),
          class: "chart-planet",
          "text-anchor": "middle",
        },
        labels.slice(offset, offset + 2).join(" "),
      );
    }
  }
  return svg;
}
