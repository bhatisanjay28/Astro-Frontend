import { withLang } from "../lib/i18n";
import { MUHURAT } from "../lib/i18n/muhurat";
import { installFormValidation } from "./form-validation";

interface Window {
  name: string;
  name_hi?: string;
  start: string;
  end: string;
  factors?: Array<{ name: string; name_hi?: string }>;
}

interface FinderDay {
  date: string;
  verdict: "suitable" | "conditional" | "unsuitable" | "unavailable";
  failing_rules: Array<{ rule_name: string; rule_name_hi?: string }>;
  candidate_windows: Window[];
}

const hi = document.documentElement.lang === "hi";
const t = MUHURAT[hi ? "hi" : "en"];
const name = (value: { name: string; name_hi?: string }): string =>
  (hi && value.name_hi) || t.windowNames[value.name] || value.name;

function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
}

function windowClock(timezone: string) {
  const time = new Intl.DateTimeFormat(t.locale, {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const dateKey = new Intl.DateTimeFormat("sv-SE", { timeZone: timezone, dateStyle: "short" });
  const dateLabel = new Intl.DateTimeFormat(t.locale, {
    timeZone: timezone,
    day: "numeric",
    month: "short",
  });
  return (window: Window, day: string) => {
    const format = (value: string) => {
      const stamp = new Date(Math.round(Date.parse(value) / 60_000) * 60_000);
      const localDay = dateKey.format(stamp);
      return time.format(stamp) + (localDay === day ? "" : ` (${dateLabel.format(stamp)})`);
    };
    return `${format(window.start)} – ${format(window.end)}`;
  };
}

class MuhuratRequestError extends Error {
  constructor(readonly code?: string) {
    super("Muhurat request failed");
  }
}

async function getResult<T>(url: string, options: RequestInit): Promise<T> {
  const request = new AbortController();
  const cancel = () => request.abort();
  const timeout = setTimeout(cancel, 15_000);
  options.signal?.addEventListener("abort", cancel, { once: true });
  try {
    const response = await fetch(url, { ...options, signal: request.signal });
    const body = (await response.json()) as { data?: T; error?: { code?: string } };
    if (!response.ok || !body.data) throw new MuhuratRequestError(body.error?.code);
    return body.data;
  } finally {
    clearTimeout(timeout);
    options.signal?.removeEventListener("abort", cancel);
  }
}

function readLocation(value: string) {
  const [lat, lng, tz] = value.split(",");
  if (!lat || !lng || !tz) return null;
  return { lat: Number(lat), lng: Number(lng), tz };
}

function setupToday(apiBase: string) {
  const city = document.querySelector<HTMLInputElement>("[data-mt-city]");
  const out = document.querySelector<HTMLElement>("[data-mt-out]");
  const status = document.querySelector<HTMLElement>("[data-mt-status]");
  if (!city || !out || !status) return;

  const fallback = city.value;
  let request: AbortController | undefined;
  const load = async () => {
    request?.abort();
    const location = readLocation(city.value || fallback);
    if (!location) return;
    const params = new URLSearchParams({
      lat: String(location.lat),
      lng: String(location.lng),
      tz: location.tz,
    });
    request = new AbortController();
    const { signal } = request;
    status.textContent = t.loading;
    out.replaceChildren();
    out.setAttribute("aria-busy", "true");
    try {
      const result = await getResult<{
        date: string;
        timezone: string;
        auspicious: Window[];
        inauspicious: Window[];
      }>(`${apiBase}/api/v1/muhurat/today?${params}`, { signal });
      if (signal.aborted) return;
      const format = windowClock(result.timezone);
      for (const [style, windows] of [
        ["good", result.auspicious],
        ["bad", result.inauspicious],
      ] as const) {
        for (const slot of windows) {
          const card = element("div", `cell ${style}`);
          card.append(
            element("div", "sn", name(slot)),
            element("div", "st", format(slot, result.date)),
          );
          if (style === "bad") card.append(element("div", "ss", t.avoid));
          out.append(card);
        }
      }
      status.textContent = "";
    } catch (error) {
      if (!signal.aborted)
        status.textContent =
          error instanceof MuhuratRequestError && error.code === "vedic_day_unavailable"
            ? t.noSolarDay
            : t.unavailToday;
    } finally {
      if (!signal.aborted) out.removeAttribute("aria-busy");
    }
  };
  city.closest("[data-place-field]")?.addEventListener("place:selected", load);
  city.addEventListener("change", load);
  void load();
}

function setupFinder(apiBase: string) {
  const form = document.querySelector<HTMLFormElement>("[data-mf-form]");
  const out = document.querySelector<HTMLElement>("[data-mf-out]");
  const error = document.querySelector<HTMLElement>("[data-mf-error]");
  const status = document.querySelector<HTMLElement>("[data-mf-status]");
  if (!form || !out || !error || !status) return;
  const event = new URLSearchParams(window.location.search).get("event");
  const eventSelect = form.querySelector<HTMLSelectElement>("select[name=event]");
  if (
    event &&
    eventSelect &&
    Array.from(eventSelect.options).some((option) => option.value === event)
  ) {
    eventSelect.value = event;
  }

  const dateLabel = new Intl.DateTimeFormat(t.locale, {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const timeZoneLabel = element("p", "df");
  installFormValidation(form, { placeMessage: t.errCity });
  let request: AbortController | undefined;
  const clear = () => {
    request?.abort();
    error.textContent = "";
    status.textContent = "";
    out.hidden = true;
    out.removeAttribute("aria-busy");
  };
  form.addEventListener("input", clear);
  form.addEventListener("change", clear);
  form.addEventListener("place:selected", clear);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clear();
    const values = new FormData(form);
    const location = readLocation(String(values.get("city") ?? ""));
    const cityLabel = form.querySelector<HTMLInputElement>("[data-place-input]")?.value.trim();
    if (!location) {
      error.textContent = t.errCity;
      return;
    }
    request = new AbortController();
    const { signal } = request;
    status.textContent = t.loading;
    out.hidden = false;
    out.replaceChildren();
    out.setAttribute("aria-busy", "true");
    try {
      const result = await getResult<{ timezone: string; days: FinderDay[]; scope?: string }>(
        `${apiBase}/api/v1/muhurat/find`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal,
          body: JSON.stringify({
            event: values.get("event"),
            from: values.get("from"),
            to: values.get("to"),
            ...location,
          }),
        },
      );
      if (signal.aborted) return;
      const format = windowClock(result.timezone);
      timeZoneLabel.textContent = result.timezone;
      if (cityLabel) out.append(element("p", "location", cityLabel));
      out.append(timeZoneLabel);
      if (result.scope === "calendar_screen") {
        const invitation = element("p", "df");
        const link = element("a", "muhurat-consult", t.consultLink);
        link.href = withLang("/consultations", window.location.pathname);
        invitation.append(t.consultPrompt, " ", link);
        out.append(element("p", "df", t.partialRules), invitation);
      }
      for (const day of result.days) {
        const style =
          day.verdict === "suitable" ? "ok" : day.verdict === "conditional" ? "cond" : "no";
        const card = element("div", `day ${style}`);
        const heading = element("div", "dh");
        heading.append(
          element("span", "", dateLabel.format(new Date(`${day.date}T00:00:00Z`))),
          element("span", `badge ${style}`, t.verdicts[day.verdict]),
        );
        card.append(heading);
        if (day.verdict === "unavailable") card.append(element("p", "df", t.noSolarDay));
        const failures = day.failing_rules.map(
          (rule) => (hi && rule.rule_name_hi) || rule.rule_name,
        );
        if (failures.length) card.append(element("p", "df", t.failPre + failures.join(" · ")));
        for (const slot of day.candidate_windows) {
          const row = element("div", "win", `${name(slot)} · ${format(slot, day.date)}`);
          if (slot.factors?.length)
            row.append(element("div", "df", slot.factors.map(name).join(" · ")));
          card.append(row);
        }
        out.append(card);
      }
      const hasWindows = result.days.some((day) => day.candidate_windows.length);
      const allUnavailable = result.days.every((day) => day.verdict === "unavailable");
      status.textContent = hasWindows
        ? t.resultsReady
        : allUnavailable
          ? t.noSolarDates
          : t.noWindows;
    } catch (cause) {
      if (signal.aborted) return;
      out.hidden = true;
      status.textContent = "";
      error.textContent =
        cause instanceof MuhuratRequestError && cause.code === "validation_error"
          ? t.errRange
          : t.errFinder;
    } finally {
      if (!signal.aborted) out.removeAttribute("aria-busy");
    }
  });
}

const apiBase = document.querySelector<HTMLElement>("[data-muhurat-api]")?.dataset.muhuratApi;
if (apiBase) {
  setupToday(apiBase);
  setupFinder(apiBase);
}
