import { API_BASE } from "../lib/content";
import type { VastuCatalog } from "../lib/vastu";
import { directionNames, renderVastuReport } from "./vastu-report";

const hi = document.documentElement.lang === "hi";
const t = (en: string, hindi: string) => (hi ? hindi : en);
const zones = [
  "N",
  "NNE",
  "NE",
  "ENE",
  "E",
  "ESE",
  "SE",
  "SSE",
  "S",
  "SSW",
  "SW",
  "WSW",
  "W",
  "WNW",
  "NW",
  "NNW",
];
const selectOptions = (
  select: HTMLSelectElement,
  choices: { value: string; label: string }[],
  previous: string,
) => {
  select.replaceChildren(...choices.map((c) => new Option(c.label, c.value)));
  if (choices.some((c) => c.value === previous)) select.value = previous;
};
const sectorOptions = (model: string) => [
  { value: "", label: t("Unknown / enter bearing", "अज्ञात / कोण दर्ज करें") },
  ...zones.flatMap((zone, i) =>
    model === "compass8" && i % 2
      ? []
      : [{ value: String(i * 22.5), label: directionNames([zone], hi) }],
  ),
];
const form = document.querySelector<HTMLFormElement>("[data-vastu-tool]");
const result = document.querySelector<HTMLElement>("[data-vastu-result]");
if (form && result) {
  const output = result;
  const f = form;
  const field = (name: string, root: ParentNode = f) =>
    root.querySelector<HTMLInputElement | HTMLSelectElement>(`[name=${name}]`);
  const val = (name: string, root: ParentNode = f) => field(name, root)?.value ?? "";
  const number = (value: string) => (value === "" ? undefined : Number(value));
  const append = (tag: string, value: string) => {
    const el = document.createElement(tag);
    el.textContent = value;
    output.append(el);
    return el;
  };
  const model = field("model") as HTMLSelectElement;
  const direction = f.dataset.vastuTool === "direction";
  const button = f.querySelector<HTMLButtonElement>("button[type=submit]")!;
  const storageKey = "vyotish-vastu-checklist-v3";
  if (direction) {
    const reference = field("reference"),
      bearing = field("bearing"),
      uncertainty = field("uncertainty");
    const declination = f.querySelector<HTMLElement>("[data-declination]");
    const known = field("known_sector") as HTMLSelectElement;
    const sync = () => {
      if (declination) declination.hidden = reference?.value !== "magnetic";
      if (bearing) bearing.required = reference?.value !== "unknown";
    };
    reference?.addEventListener("change", sync);
    sync();
    const fillKnown = () => selectOptions(known, sectorOptions(model.value), known.value);
    model.addEventListener("change", fillKnown);
    fillKnown();
    known.addEventListener("change", () => {
      if (known.value && bearing && uncertainty && reference) {
        reference.value = "true";
        bearing.value = known.value;
        uncertainty.value = model.value === "compass16" ? "11" : "22";
        sync();
      }
    });
    const phone = f.querySelector<HTMLButtonElement>("[data-phone-compass]");
    const phoneStatus = f.querySelector<HTMLElement>("[data-compass-status]");
    phone?.addEventListener("click", async () => {
      if (!phoneStatus) return;
      if (!window.DeviceOrientationEvent) {
        phoneStatus.textContent = t(
          "Compass unavailable on this device. Enter the bearing manually.",
          "इस डिवाइस पर कंपास उपलब्ध नहीं। कोण स्वयं दर्ज करें।",
        );
        return;
      }
      const Sensor = window.DeviceOrientationEvent as typeof DeviceOrientationEvent & {
        requestPermission?: (absolute?: boolean) => Promise<string>;
      };
      try {
        if (Sensor.requestPermission && (await Sensor.requestPermission(true)) !== "granted") {
          phoneStatus.textContent = t(
            "Compass permission was declined. Enter direction manually.",
            "कंपास अनुमति नहीं मिली। दिशा स्वयं दर्ज करें।",
          );
          return;
        }
      } catch {
        phoneStatus.textContent = t(
          "Compass unavailable. Enter direction manually.",
          "कंपास उपलब्ध नहीं। दिशा स्वयं दर्ज करें।",
        );
        return;
      }
      phone.disabled = true;
      phoneStatus.textContent = t("Hold the phone level…", "फ़ोन समतल रखें…");
      let timer = 0;
      const cleanup = () => {
        clearTimeout(timer);
        window.removeEventListener("deviceorientation", listener);
        window.removeEventListener("deviceorientationabsolute", listener);
        phone.disabled = false;
      };
      const listener = (event: DeviceOrientationEvent) => {
        const sensor = event as DeviceOrientationEvent & {
          webkitCompassHeading?: number;
          webkitCompassAccuracy?: number;
        };
        const heading =
          typeof sensor.webkitCompassHeading === "number"
            ? sensor.webkitCompassHeading
            : event.absolute && event.alpha !== null
              ? (360 - event.alpha) % 360
              : null;
        if (heading === null || !Number.isFinite(heading) || !bearing || !reference || !uncertainty)
          return;
        reference.value = "magnetic";
        bearing.value = String((Math.round(heading * 10) / 10) % 360);
        uncertainty.value =
          typeof sensor.webkitCompassAccuracy === "number" && sensor.webkitCompassAccuracy >= 0
            ? String(Math.min(180, sensor.webkitCompassAccuracy))
            : "";
        known.value = "";
        sync();
        cleanup();
        phoneStatus.textContent = t(
          "Compass reading captured. Enter magnetic declination for a true-north result.",
          "कंपास माप लिया गया। वास्तविक उत्तर के लिए चुंबकीय विचलन दर्ज करें।",
        );
      };
      window.addEventListener("deviceorientation", listener);
      window.addEventListener("deviceorientationabsolute", listener);
      timer = window.setTimeout(() => {
        cleanup();
        phoneStatus.textContent = t(
          "No reliable compass reading. Enter direction manually.",
          "विश्वसनीय कंपास माप नहीं मिला। दिशा स्वयं दर्ज करें।",
        );
      }, 8000);
    });
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (button.disabled) return;
      button.disabled = true;
      output.replaceChildren();
      append("p", t("Checking…", "जाँच जारी है…"));
      try {
        const res = await fetch(`${API_BASE}/api/v1/vastu/direction`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: model.value,
            reference: val("reference"),
            bearing: number(val("bearing")),
            uncertainty: number(val("uncertainty")),
            ...(val("reference") === "magnetic" ? { declination: number(val("declination")) } : {}),
          }),
        });
        if (!res.ok) throw Error("direction");
        const { data } = await res.json();
        output.replaceChildren();
        append("h3", t("Direction result", "दिशा परिणाम"));
        append(
          "p",
          data.true_bearing === null
            ? t("North reference unknown", "उत्तर संदर्भ अज्ञात")
            : `${t("True bearing", "वास्तविक कोण")} · ${data.true_bearing}°`,
        );
        append(
          "p",
          `${t("Possible directions", "संभावित दिशाएँ")} · ${directionNames(data.candidates, hi) || "—"}`,
        );
        append(
          "p",
          t(
            "This is the direction your entrance faces when measured looking outward. Area locations are measured from the property centre.",
            "बाहर की ओर मापने पर यह प्रवेश की दिशा है। क्षेत्र की स्थिति संपत्ति केंद्र से मापें।",
          ),
        );
        const needle = document.querySelector("[data-compass-needle]");
        if (needle) {
          needle.setAttribute("visibility", data.true_bearing === null ? "hidden" : "visible");
          if (typeof data.true_bearing === "number")
            needle.setAttribute("transform", `rotate(${data.true_bearing} 100 100)`);
        }
        if (data.confidence !== "resolved")
          append(
            "p",
            t(
              "Confirm north and uncertainty for a precise sector.",
              "सटीक दिशा के लिए उत्तर और अनिश्चितता की पुष्टि करें।",
            ),
          );
        const link = document.createElement("a");
        link.textContent = t(
          "Open space checklist with this measurement",
          "इस माप के साथ क्षेत्र जाँच सूची खोलें",
        );
        link.href = `${hi ? "/hi" : ""}/vastu/tools/checklist/`;
        link.addEventListener("click", () => {
          try {
            sessionStorage.setItem(
              "vastu-facing",
              JSON.stringify({
                bearing: data.true_bearing,
                uncertainty: data.uncertainty,
                model: data.model,
              }),
            );
          } catch {}
        });
        output.append(link);
      } catch {
        output.replaceChildren();
        append(
          "p",
          t("Direction check unavailable. Try again.", "दिशा जाँच उपलब्ध नहीं। फिर प्रयास करें।"),
        );
      } finally {
        button.disabled = false;
      }
    });
  } else {
    const catalog = JSON.parse(f.dataset.catalog ?? "{}") as VastuCatalog;
    const property = field("property_type") as HTMLSelectElement;
    const subtype = field("property_subtype") as HTMLSelectElement;
    const scope = field("scope") as HTMLSelectElement;
    const rooms = f.querySelector<HTMLElement>("[data-rooms]")!;
    const template = f.querySelector<HTMLTemplateElement>("[data-room-template]")!;
    const file = field("plan_image") as HTMLInputElement;
    const planTools = f.querySelector<HTMLElement>("[data-plan-tools]")!;
    const image = f.querySelector<HTMLImageElement>("[data-plan-img]")!;
    const stage = f.querySelector<HTMLElement>("[data-plan-stage]")!;
    const boxes = f.querySelector<HTMLElement>("[data-plan-boxes]")!;
    const status = f.querySelector<HTMLElement>("[data-plan-status]")!;
    let objectUrl: string | null = null;
    let target: HTMLInputElement | null = null;
    let first: { x: number; y: number } | null = null;
    const roomList = () => Array.from(rooms.querySelectorAll<HTMLFieldSetElement>(".room"));
    const fillSubtype = () => {
      const types = catalog.property_types.find((p) => p.slug === property.value)?.subtypes ?? [];
      selectOptions(
        subtype,
        types.map((p) => ({ value: p.slug, label: hi ? p.hi : p.en })),
        subtype.value,
      );
    };
    const fillScope = () => {
      const values =
        catalog.property_types
          .find((p) => p.slug === property.value)
          ?.subtypes?.find((p) => p.slug === subtype.value)?.scopes ?? [];
      const scopeLabel = (s: string) =>
        s === "unit"
          ? t("Flat (your unit)", "फ्लैट (आपकी इकाई)")
          : s === "building"
            ? property.value === "residential"
              ? t("Whole building", "पूरा भवन")
              : t("One building or floor", "एक भवन या तल")
            : s === "site"
              ? t("Whole site", "पूरा परिसर")
              : t("Whole property", "पूरी संपत्ति");
      selectOptions(
        scope,
        values.map((s) => ({ value: s, label: scopeLabel(s) })),
        scope.value,
      );
      const wrap = f.querySelector<HTMLElement>("[data-scope-label]");
      if (wrap) wrap.hidden = values.length === 1;
    };
    const fillRoom = (room: HTMLFieldSetElement) => {
      const choice = field("room_type", room) as HTMLSelectElement;
      const previous = choice.value;
      const eligible = catalog.areas.filter(
        (a) => a.property_type === property.value && a.scopes.includes(scope.value),
      );
      selectOptions(
        choice,
        eligible.map((a) => ({ value: a.space_type, label: hi ? a.label_hi : a.label_en })),
        previous,
      );
      if (previous && previous !== choice.value) {
        for (const name of ["room_bearing", "room_uncertainty", "area_rect"])
          field(name, room)!.value = "";
      }
      const sector = field("room_sector", room) as HTMLSelectElement;
      selectOptions(sector, sectorOptions(model.value), sector.value);
      const plan = room.querySelector<HTMLElement>("[data-plan-area]");
      if (plan) plan.hidden = !objectUrl;
    };
    const sync = () => {
      fillSubtype();
      fillScope();
      for (const room of roomList()) fillRoom(room);
      redraw();
    };
    const addRoom = () => {
      if (roomList().length >= 100) return;
      rooms.append(template.content.cloneNode(true));
      const room = roomList().at(-1)!;
      fillRoom(room);
      return room;
    };
    const save = () => {
      try {
        localStorage.setItem(
          storageKey,
          JSON.stringify({
            property: property.value,
            subtype: subtype.value,
            scope: scope.value,
            model: model.value,
            rooms: roomList().map((r) => ({
              type: val("room_type", r),
              bearing: val("room_bearing", r),
              uncertainty: val("room_uncertainty", r),
            })),
          }),
        );
      } catch {}
    };
    function readRect(value: string) {
      const strings = value.split(",");
      if (strings.some((v) => !v.trim())) return null;
      const parts = strings.map((v) => Number(v.trim()) / 100);
      if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n))) return null;
      const [x, y, width, height] = parts;
      if (
        x < 0 ||
        y < 0 ||
        width <= 0 ||
        height <= 0 ||
        x + width > 1.000001 ||
        y + height > 1.000001
      )
        return null;
      return { x, y, width, height };
    }
    function drawBox(
      parent: HTMLElement,
      rect: { x: number; y: number; width: number; height: number },
      text: string,
      kind: string,
    ) {
      const box = document.createElement("div");
      box.className = `plan-outline ${kind}`;
      Object.assign(box.style, {
        left: `${rect.x * 100}%`,
        top: `${rect.y * 100}%`,
        width: `${rect.width * 100}%`,
        height: `${rect.height * 100}%`,
      });
      const span = document.createElement("span");
      span.textContent = text;
      box.append(span);
      parent.append(box);
      return box;
    }
    function redraw() {
      if (!objectUrl) return;
      boxes.replaceChildren();
      const boundary = readRect(val("plan_boundary"));
      if (boundary) drawBox(boxes, boundary, t("Property", "संपत्ति"), "boundary");
      for (const r of roomList()) {
        const rect = readRect(val("area_rect", r));
        if (rect)
          drawBox(
            boxes,
            rect,
            (field("room_type", r) as HTMLSelectElement).selectedOptions[0]?.textContent ?? "",
            "draft",
          );
      }
    }
    const params = new URLSearchParams(location.search);
    const requested = params.get("property");
    const requestedProperty = catalog.property_types.some((p) => p.slug === requested)
      ? requested
      : null;
    const requestedArea = params.get("area");
    if (requestedProperty) property.value = requestedProperty;
    fillSubtype();
    fillScope();
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) ?? "null");
      if (
        stored &&
        (!requestedProperty || stored.property === requestedProperty) &&
        catalog.property_types.some((p) => p.slug === stored.property)
      ) {
        property.value = stored.property;
        fillSubtype();
        subtype.value = stored.subtype;
        fillScope();
        scope.value = stored.scope;
        model.value = stored.model;
        for (const item of stored.rooms ?? []) {
          const r = addRoom();
          if (!r) break;
          field("room_type", r)!.value = item.type;
          fillRoom(r);
          field("room_bearing", r)!.value = item.bearing;
          field("room_uncertainty", r)!.value = item.uncertainty;
        }
      }
    } catch {}
    if (
      requestedProperty &&
      requestedArea &&
      catalog.areas.some(
        (a) =>
          a.property_type === property.value &&
          a.space_type === requestedArea &&
          a.scopes.includes(scope.value),
      ) &&
      !roomList().some((room) => val("room_type", room) === requestedArea)
    ) {
      const room = addRoom();
      if (room) field("room_type", room)!.value = requestedArea;
    }
    if (!roomList().length) addRoom();
    sync();
    try {
      const carried = JSON.parse(sessionStorage.getItem("vastu-facing") ?? "null");
      if (carried?.bearing !== null && typeof carried?.bearing === "number") {
        const notice = document.createElement("p");
        notice.textContent = `${t("Saved entrance facing", "सहेजी प्रवेश दिशा")} · ${carried.bearing}°`;
        f.prepend(notice);
        sessionStorage.removeItem("vastu-facing");
      }
    } catch {}
    for (const select of [property, subtype, scope, model])
      select.addEventListener("change", () => {
        sync();
        save();
      });
    f.querySelector("[data-add-room]")?.addEventListener("click", () => {
      addRoom();
      save();
    });
    rooms.addEventListener("click", (e) => {
      const el = e.target;
      if (!(el instanceof HTMLElement)) return;
      const r = el.closest<HTMLFieldSetElement>("fieldset");
      if (!r) return;
      if (el.matches("[data-remove-room]") && roomList().length > 1) {
        r.remove();
        redraw();
        save();
      }
      if (el.matches("[data-mark-area]")) {
        target = field("area_rect", r) as HTMLInputElement;
        first = null;
        status.textContent = t(
          "Click two opposite corners of this area on the plan.",
          "योजना पर क्षेत्र के दो विपरीत कोनों पर क्लिक करें।",
        );
        stage.scrollIntoView({ block: "nearest" });
      }
    });
    rooms.addEventListener("change", (e) => {
      const el = e.target;
      if (el instanceof HTMLSelectElement && el.name === "room_sector") {
        const r = el.closest("fieldset")!;
        field("room_bearing", r)!.value = el.value;
        field("room_uncertainty", r)!.value = el.value
          ? model.value === "compass16"
            ? "11"
            : "22"
          : "";
      }
      redraw();
      save();
    });
    rooms.addEventListener("input", (e) => {
      const el = e.target;
      if (
        el instanceof HTMLInputElement &&
        ["room_bearing", "room_uncertainty"].includes(el.name)
      ) {
        field("room_sector", el.closest("fieldset")!)!.value = "";
      }
      redraw();
      save();
    });
    file.addEventListener("change", () => {
      output.replaceChildren();
      target = null;
      first = null;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      objectUrl = null;
      const selected = file.files?.[0];
      if (
        !selected ||
        !["image/png", "image/jpeg"].includes(selected.type) ||
        selected.size > 5 * 1024 * 1024
      ) {
        if (selected) {
          file.value = "";
          append("p", t("Choose a JPEG or PNG up to 5 MB.", "5 MB तक JPEG या PNG चुनें।"));
        }
        planTools.hidden = true;
        sync();
        return;
      }
      objectUrl = URL.createObjectURL(selected);
      image.src = objectUrl;
      planTools.hidden = false;
      for (const r of roomList()) field("area_rect", r)!.value = "";
      field("plan_boundary")!.value = "0,0,100,100";
      sync();
      image.onload = redraw;
      status.textContent = t(
        "Confirm north and mark the property boundary, then each area.",
        "उत्तर की पुष्टि करें और संपत्ति सीमा, फिर हर क्षेत्र चिह्नित करें।",
      );
    });
    f.querySelector("[data-mark-property]")?.addEventListener("click", () => {
      target = field("plan_boundary") as HTMLInputElement;
      first = null;
      status.textContent = t(
        "Click two opposite corners of the property.",
        "संपत्ति के दो विपरीत कोनों पर क्लिक करें।",
      );
    });
    stage.addEventListener("click", (e) => {
      if (!target || !objectUrl) return;
      const b = image.getBoundingClientRect();
      const point = {
        x: Math.max(0, Math.min(100, ((e.clientX - b.left) / b.width) * 100)),
        y: Math.max(0, Math.min(100, ((e.clientY - b.top) / b.height) * 100)),
      };
      if (!first) {
        first = point;
        status.textContent = t("Now click the opposite corner.", "अब विपरीत कोने पर क्लिक करें।");
        return;
      }
      target.value = [
        Math.min(first.x, point.x),
        Math.min(first.y, point.y),
        Math.abs(first.x - point.x),
        Math.abs(first.y - point.y),
      ]
        .map((n) => n.toFixed(4))
        .join(",");
      first = null;
      target = null;
      status.textContent = t("Boundary marked.", "सीमा चिह्नित है।");
      redraw();
    });
    field("plan_boundary")?.addEventListener("input", redraw);
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (button.disabled) return;
      const rows = roomList();
      const names = new Map(
        rows.map((r, i) => [
          `room-${i + 1}`,
          (field("room_type", r) as HTMLSelectElement).selectedOptions[0]?.textContent ??
            val("room_type", r),
        ]),
      );
      const spaces = rows.map((r, i) => ({
        key: `room-${i + 1}`,
        type: val("room_type", r),
        direction:
          val("room_bearing", r) === ""
            ? null
            : {
                model: model.value,
                reference: "true",
                bearing: number(val("room_bearing", r)),
                uncertainty: number(val("room_uncertainty", r)),
              },
      }));
      const planAreas = rows.map((r, i) => ({
        key: `room-${i + 1}`,
        type: val("room_type", r),
        rect: readRect(val("area_rect", r)),
      }));
      const boundary = readRect(val("plan_boundary"));
      const plan = objectUrl
        ? {
            width: image.naturalWidth,
            height: image.naturalHeight,
            north: Number(val("plan_north")),
            uncertainty: Number(val("plan_uncertainty")),
            model: model.value,
            property: boundary,
            areas: planAreas,
          }
        : undefined;
      output.replaceChildren();
      if (
        plan &&
        (!boundary ||
          planAreas.some((a) => !a.rect) ||
          !image.naturalWidth ||
          val("plan_north") === "")
      ) {
        append(
          "p",
          t(
            "Confirm north, and mark the property boundary and every selected area.",
            "उत्तर की पुष्टि करें और योजना पर संपत्ति सीमा व सभी चुने क्षेत्र चिह्नित करें।",
          ),
        );
        return;
      }
      button.disabled = true;
      append("p", t("Checking…", "जाँच जारी है…"));
      try {
        const response = await fetch(`${API_BASE}/api/v1/vastu/evaluate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            property_type: property.value,
            scope: scope.value,
            lang: hi ? "hi" : "en",
            ...(plan ? { plan } : { floors: [{ key: "floor-one", spaces }] }),
          }),
        });
        if (!response.ok) throw Error("check");
        const { data } = await response.json();
        output.replaceChildren();
        renderVastuReport(output, data, names, hi);
        if (plan && objectUrl) {
          const figure = document.createElement("figure");
          figure.className = "plan-result";
          const caption = document.createElement("figcaption");
          caption.textContent = t("Your annotated floor plan", "आपकी चिह्नित तल योजना");
          figure.append(caption);
          const wrap = document.createElement("div");
          wrap.className = "plan-stage";
          const img = document.createElement("img");
          img.src = objectUrl;
          img.alt = caption.textContent;
          wrap.append(img);
          const overlay = document.createElement("div");
          overlay.className = "plan-boxes";
          wrap.append(overlay);
          figure.append(wrap);
          if (boundary) drawBox(overlay, boundary, t("Property", "संपत्ति"), "boundary");
          const legend = document.createElement("ul");
          legend.className = "plan-legend";
          for (const [index, a] of planAreas.entries()) {
            const finding = data.findings.find((x: { space_key: string }) => x.space_key === a.key);
            if (a.rect) {
              const actual = finding?.measurement?.candidates ?? [];
              const preferred = finding?.recommendation?.zones ?? [];
              const summary = `${names.get(a.key)} · ${t("Recorded", "दर्ज")} ${directionNames(actual, hi) || t("Unknown", "अज्ञात")}${preferred.length ? ` · ${t("Preferred", "अनुशंसित")} ${directionNames(preferred, hi)}` : ""}`;
              const mark = drawBox(
                overlay,
                a.rect,
                `${index + 1} · ${actual.join("/") || "?"}${preferred.length ? ` → ${preferred.join("/")}` : ""}`,
                finding?.comparison ?? "unavailable",
              );
              mark.title = summary;
              const link = document.createElement("a");
              link.href = `#vastu-finding-${a.key}`;
              link.textContent = String(index + 1);
              link.setAttribute(
                "aria-label",
                `${t("View guidance for", "मार्गदर्शन देखें")} ${names.get(a.key)}`,
              );
              link.className = "plan-marker-link";
              mark.append(link);
              const row = document.createElement("li");
              const legendLink = document.createElement("a");
              legendLink.href = link.href;
              legendLink.textContent = `${index + 1}. ${summary}`;
              row.append(legendLink);
              legend.append(row);
            }
          }
          figure.append(legend);
          output.querySelector(".vastu-report")?.prepend(figure);
          const input = document.querySelector<HTMLInputElement>("#bk-plan");
          if (input && file.files?.[0]) {
            const transfer = new DataTransfer();
            transfer.items.add(file.files[0]);
            input.files = transfer.files;
            input.dispatchEvent(new Event("change", { bubbles: true }));
            const booking = input.form;
            if (booking) {
              const prop = booking.querySelector<HTMLSelectElement>("#bk-property-type");
              if (prop) {
                prop.value = property.value;
                prop.dispatchEvent(new Event("change", { bubbles: true }));
              }
              const sub = booking.querySelector<HTMLSelectElement>("#bk-property-subtype");
              if (sub) sub.value = subtype.value;
              booking.dataset.vastuPlanGeometry = JSON.stringify({
                property_type: property.value,
                scope: scope.value,
                lang: hi ? "hi" : "en",
                plan,
              });
            }
          }
          const link = document.createElement("a");
          link.href = "#vastu-consultation";
          link.textContent = t(
            "Continue with consultation for this plan",
            "इस योजना पर परामर्श जारी रखें",
          );
          figure.append(link);
        }
        save();
      } catch {
        output.replaceChildren();
        append(
          "p",
          t(
            "Check failed. Confirm the areas and boundary measurements.",
            "जाँच पूरी नहीं हुई। क्षेत्र और सीमा माप की पुष्टि करें।",
          ),
        );
      } finally {
        button.disabled = false;
      }
    });
  }
}
