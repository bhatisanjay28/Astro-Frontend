import { KUNDLI, KUNDLI_REPORT } from "../lib/i18n/kundli";
import "./date-time-picker";
import { takeKundliHandoff } from "./kundli-handoff";
import "./place-picker";
import { drawKundliChart, grahaLabel } from "./kundli-chart";
import {
  chartStyle,
  type DashaPeriod,
  type Division,
  type KundliData,
  type KundliResponse,
  readKundliBirth,
  requestKundli,
} from "./kundli-request";

function node<K extends keyof HTMLElementTagNameMap>(tag: K, value?: string) {
  const element = document.createElement(tag);
  if (value !== undefined) element.textContent = value;
  return element;
}

function facts(container: HTMLElement, rows: Array<[string, string]>) {
  container.replaceChildren(
    ...rows.map(([label, value]) => {
      const item = node("div");
      item.append(node("dt", label), node("dd", value));
      return item;
    }),
  );
}

function knownGraha(id: string | undefined, label: string, names: Record<string, string>) {
  return id || Object.keys(names).find((key) => names[key] === label) || label;
}

export function installKundliReport(page: HTMLElement, form: HTMLFormElement) {
  const lang = page.dataset.lang === "hi" ? "hi" : "en";
  const t = KUNDLI[lang];
  const copy = KUNDLI_REPORT[lang];
  const api = page.dataset.api!;
  const select = form.querySelector<HTMLSelectElement>("#k-style")!;
  const nameInput = form.querySelector<HTMLInputElement>("#k-name")!;
  const occurrence = form.querySelector<HTMLSelectElement>("#k-occurrence")!;
  const occurrenceLabel = form.querySelector<HTMLElement>("[data-k-occurrence]")!;
  const button = form.querySelector<HTMLButtonElement>('[type="submit"]')!;
  const status = page.querySelector<HTMLElement>("[data-k-status]")!;
  const error = page.querySelector<HTMLElement>("[data-k-error]")!;
  const output = page.querySelector<HTMLElement>("[data-k-out]")!;
  const figureNodes = Array.from(output.querySelectorAll<HTMLElement>("[data-chart-wrap]"));
  const precision = new Intl.NumberFormat(t.locale, { maximumFractionDigits: 4 });
  let last: KundliData | undefined;

  function renderCharts(data: KundliData) {
    const style = chartStyle(select.value);
    const styleName = select.selectedOptions[0]?.textContent;
    for (const figure of figureNodes) {
      const division = figure.dataset.chartWrap as Division;
      const asc = division === "D1" ? data.lagna.signIndex : data.divisionals?.Lagna?.[division];
      const canvas = figure.querySelector<HTMLElement>("[data-chart-svg]")!;
      const ascendantLabel = figure.querySelector<HTMLElement>("[data-chart-ascendant]")!;
      if (asc === undefined) {
        canvas.replaceChildren(node("p", copy.unavailable));
        ascendantLabel.textContent = "";
        continue;
      }
      const placements = data.grahas.flatMap((planet) => {
        const id = knownGraha(planet.id, planet.planet, t.planetNames);
        const sign = division === "D1" ? planet.signIndex : data.divisionals?.[id]?.[division];
        return sign === undefined
          ? []
          : [
              {
                sign,
                label: grahaLabel(id, planet.retrograde, lang),
                name: planet.planet,
              },
            ];
      });
      ascendantLabel.textContent = `${t.sumLagna} ${t.signNames[asc]}`;
      const description = [
        copy.divisions[division],
        styleName,
        ascendantLabel.textContent,
        ...placements.map((p) => `${p.name} ${t.signNames[p.sign]}`),
      ].join(". ");
      canvas.replaceChildren(drawKundliChart(style, asc, placements, description, lang));
    }
  }

  function renderTimeline(periods: DashaPeriod[], timezone: string) {
    const date = new Intl.DateTimeFormat(t.locale, {
      timeZone: timezone,
      dateStyle: "medium",
      timeStyle: "short",
    });
    function periodLabel(period: DashaPeriod, level: number) {
      const label = node("strong", `${period.lord} ${copy.levels[level]}`);
      const start = node("time", date.format(new Date(period.start)));
      const end = node("time", date.format(new Date(period.end)));
      start.dateTime = period.start;
      end.dateTime = period.end;
      const range = node("span");
      range.className = "kl-period-range";
      range.append(start, " – ", end);
      return [label, range];
    }

    function disclosure(period: DashaPeriod, level: 0 | 1) {
      const details = node("details");
      const summary = node("summary");
      summary.append(...periodLabel(period, level));
      details.append(summary);
      if (level === 0) {
        const children = node("div");
        children.className = "kl-subperiods";
        children.append(...(period.antardashas ?? []).map((antar) => disclosure(antar, 1)));
        if (!children.childElementCount) children.append(node("p", copy.unavailable));
        details.append(children);
      } else {
        const list = node("ul");
        for (const child of period.pratyantardashas ?? []) {
          const row = node("li");
          row.append(...periodLabel(child, 2));
          list.append(row);
        }
        details.append(list);
      }
      return details;
    }

    output
      .querySelector("[data-dasha]")!
      .replaceChildren(...periods.map((period) => disclosure(period, 0)));
  }

  function renderDoshas(data: KundliData) {
    const { manglik, kaal_sarp: kaal, sade_sati: sati } = data;
    const date = new Intl.DateTimeFormat(t.locale, {
      timeZone: data.birth.timezone,
      dateStyle: "medium",
    });
    const windowText = (window: { start: string; end: string }) =>
      `${date.format(new Date(window.start))}${t.ssTo}${date.format(new Date(window.end))}`;
    const houses = manglik.mars_houses;
    const notes = [
      [
        t.dMangal,
        manglik.cancelled ? t.vMangCancel : manglik.is_manglik ? t.vPresent : t.vNot,
        houses
          ? lang === "hi"
            ? `मंगल के भाव · लग्न ${houses.lagna}, चंद्र ${houses.moon}, शुक्र ${houses.venus}`
            : `Mars house from Lagna ${houses.lagna}, Moon ${houses.moon}, Venus ${houses.venus}`
          : "",
      ],
      [t.dKaal, kaal.present ? (kaal.type ?? t.vPresent) : t.vNot, ""],
      [
        t.dSadeSati,
        sati.retrograde_gap
          ? t.ssPaused
          : sati.in_sade_sati
            ? t.ssRunPre + sati.phase + t.ssRunPost
            : t.ssNotRun,
        sati.current
          ? t.ssWinPre + windowText(sati.current) + t.ssWinPost
          : sati.next
            ? t.ssNextPre + windowText(sati.next) + t.ssNextPost
            : "",
      ],
    ];
    output.querySelector("[data-doshas]")!.replaceChildren(
      ...notes.map(([title, verdict, detail]) => {
        const article = node("article");
        article.append(node("h4", title), node("p", verdict));
        if (detail) article.append(node("p", detail));
        return article;
      }),
    );
  }

  function render(data: KundliData, meta: KundliResponse["meta"]) {
    renderCharts(data);
    const birthTime = new Intl.DateTimeFormat(t.locale, {
      timeZone: data.birth.timezone,
      timeStyle: "long",
    }).format(new Date(data.birth.datetime_utc));
    facts(output.querySelector("[data-summary]")!, [
      [t.sumLagna, data.lagna.sign + " · " + data.lagna.nakshatra + t.padaLbl + data.lagna.pada],
      [t.sumBirth, `${data.birth.date} · ${birthTime} · ${data.birth.timezone}`],
      [t.sumDasha, data.dasha.current ? data.dasha.current.mahadasha_lord : copy.unavailable],
    ]);

    const planets = data.grahas.map((graha) => {
      const id = knownGraha(graha.id, graha.planet, t.planetNames);
      const varga = data.divisionals?.[id]?.D9;
      const combustion = graha.combustion;
      const state =
        combustion === null
          ? copy.notApplicable
          : !combustion
            ? copy.unavailable
            : `${combustion.combust ? copy.combust : copy.clear} · ${precision.format(combustion.separation_deg)}° / ${combustion.orb_deg}°`;
      const row = node("tr");
      const planet = node("th", graha.planet);
      planet.scope = "row";
      row.append(
        planet,
        ...[
          precision.format(graha.lon) + "°",
          graha.sign,
          graha.nakshatra + " (" + graha.pada + ")",
          varga === undefined ? copy.unavailable : t.signNames[varga],
          graha.retrograde ? t.retro : t.direct,
          state,
        ].map((value) => node("td", value)),
      );
      return row;
    });
    output.querySelector("[data-planets] tbody")!.replaceChildren(...planets);
    facts(
      output.querySelector("[data-k-panchang]")!,
      Object.entries(copy.limbs).map(([key, label]) => [
        label,
        data.birth_panchang?.[key as keyof typeof copy.limbs]?.name ?? copy.unavailable,
      ]),
    );
    output.querySelector("[data-k-balance]")!.textContent =
      `${copy.balance} · ${data.dasha.moon_nakshatra_lord}, ${precision.format(data.dasha.balance_at_birth_years)} ${t.thYears.toLocaleLowerCase(t.locale)}`;
    renderTimeline(data.dasha.mahadashas, data.birth.timezone);
    renderDoshas(data);
    output.querySelector("[data-k-version]")!.textContent = `(v${data.engine_version})`;
    output.querySelector("[data-k-orbs]")!.textContent = Object.entries(meta?.combustion_orbs ?? {})
      .map(
        ([planet, [direct, retro]]) =>
          `${t.planetNames[planet] || planet} ${direct}°${retro === direct ? "" : ` / ${retro}°`}`,
      )
      .join(" · ");
  }

  select.addEventListener("change", () => {
    if (last) renderCharts(last);
  });
  form.addEventListener("input", (event) => {
    if (event.target !== occurrence && event.target !== select && event.target !== nameInput) {
      occurrence.value = "";
      occurrence.disabled = true;
      occurrenceLabel.hidden = true;
    }
  });
  output.querySelector("[data-k-print]")!.addEventListener("click", () => window.print());
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    error.textContent = "";
    const birth = readKundliBirth(form);
    if (!birth) {
      error.textContent = t.errPlace;
      return;
    }
    if (!birth.date || !birth.time) return;
    const fullName = nameInput.value.trim();
    if (!occurrence.disabled && !birth.time_disambiguation) {
      error.textContent = copy.timeFold;
      occurrence.focus();
      return;
    }
    last = undefined;
    output.hidden = true;
    button.disabled = true;
    status.textContent = copy.loading;
    try {
      const response = await requestKundli(api, lang, birth, true);
      if (!response.data) {
        const reason = response.error?.details?.reason;
        error.textContent =
          reason === "ambiguous_time"
            ? copy.timeFold
            : reason === "nonexistent_time"
              ? copy.timeGap
              : t.errGeneric;
        if (reason === "ambiguous_time") {
          occurrenceLabel.hidden = false;
          occurrence.disabled = false;
          occurrence.focus();
        }
        return;
      }
      render(response.data, response.meta);
      output.querySelector<HTMLElement>("#kundli-report")!.textContent = fullName
        ? copy.namedTitle.replace("{name}", () => fullName)
        : copy.title;
      last = response.data;
      output.hidden = false;
      status.textContent = copy.ready;
      output.querySelector<HTMLElement>("#kundli-report")!.focus();
      window.vyTrack?.("kundli_generated");
    } catch {
      error.textContent = t.errGeneric;
    } finally {
      button.disabled = false;
      if (output.hidden) status.textContent = "";
    }
  });

  const handoff = takeKundliHandoff();
  if (!handoff) return;
  const date = form.querySelector("#k-date");
  const time = form.querySelector("#k-time");
  const place = form.querySelector<HTMLInputElement>("[data-place-input]");
  const coordinates = form.querySelector<HTMLInputElement>('[data-place-role="combined"]');
  if (!date || !time || !place || !coordinates) return;
  const { birth, placeLabel, style } = handoff;
  window.vyDateTime.set(date, birth.date);
  window.vyDateTime.set(time, birth.time);
  place.value = placeLabel;
  coordinates.value = [birth.lat, birth.lng, birth.tz].join(",");
  window.vyPlacePicker.rebind();
  select.value = chartStyle(style);
  if (birth.time_disambiguation) {
    occurrenceLabel.hidden = false;
    occurrence.disabled = false;
    occurrence.value = birth.time_disambiguation;
  }
  form.requestSubmit();
}
