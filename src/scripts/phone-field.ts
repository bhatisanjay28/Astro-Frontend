import { type CountryCode, getCountries, getCountryCallingCode } from "libphonenumber-js/max";
import { phoneLengthLabel, splitPastedPhone, validateNationalPhone } from "../lib/phone";
import { phoneFlagUrl } from "../lib/phone-flags";
import type { TextRule } from "./form-validation";

function phoneElement<T extends HTMLElement>(root: ParentNode, name: string): T {
  const element = root.querySelector<T>(`[data-phone-${name}]`);
  if (!element) throw new Error(`Phone field is missing its ${name} element`);
  return element;
}

export function installPhoneField(form: HTMLFormElement): TextRule {
  const field = phoneElement(form, "field");
  const control = phoneElement(field, "control");
  const input = phoneElement<HTMLInputElement>(field, "national");
  const value = phoneElement<HTMLInputElement>(field, "e164");
  const trigger = phoneElement<HTMLButtonElement>(field, "trigger");
  const picker = phoneElement(field, "picker");
  const search = phoneElement<HTMLInputElement>(picker, "search");
  const list = phoneElement(picker, "options");
  const empty = phoneElement(picker, "empty");
  const flag = phoneElement<HTMLImageElement>(trigger, "flag");
  const label = phoneElement(trigger, "country-name");
  const dial = phoneElement(trigger, "dial");
  const hint = phoneElement(field, "hint");
  const lang = field.dataset.lang ?? "en";
  const hi = lang === "hi";
  const names = new Intl.DisplayNames([lang], { type: "region" });
  const countries = getCountries()
    .map((code) => ({
      code,
      name: names.of(code) ?? code,
      dial: getCountryCallingCode(code),
    }))
    .sort((a, b) => a.name.localeCompare(b.name, lang));
  const defaultCountry = field.dataset.country as CountryCode;
  let country = defaultCountry;
  let active: HTMLElement | undefined;

  function setCountry(code: CountryCode): void {
    if (code === country) return;
    flag.src = phoneFlagUrl(code);
    country = code;
    field.dataset.country = code;
    label.textContent = names.of(code) ?? code;
    dial.textContent = `+${getCountryCallingCode(code)}`;
    hint.textContent = `${phoneLengthLabel(code)} ${hi ? "अंक" : "digits"}`;
  }

  function highlight(option?: HTMLElement): void {
    active?.removeAttribute("data-active");
    active = option;
    if (!option) {
      search.removeAttribute("aria-activedescendant");
      return;
    }
    option.setAttribute("data-active", "");
    search.setAttribute("aria-activedescendant", option.id);
    option.scrollIntoView({ block: "nearest" });
  }

  const searchable = (text: string) =>
    text
      .toLocaleLowerCase(lang)
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "");
  function renderOptions(): void {
    highlight();
    const query = searchable(search.value.trim());
    const dialQuery = query.replace(/^\+/, "");
    const matches = countries.filter(
      (item) => searchable(item.name).includes(query) || item.dial.startsWith(dialQuery),
    );
    if (query) {
      matches.sort(
        (a, b) =>
          Number(searchable(b.name).startsWith(query)) -
          Number(searchable(a.name).startsWith(query)),
      );
    }
    const options = matches.map((item) => {
      const option = document.createElement("div");
      option.id = `${list.id}-${item.code}`;
      option.dataset.country = item.code;
      option.setAttribute("role", "option");
      option.setAttribute("aria-selected", String(item.code === country));

      const icon = document.createElement("img");
      icon.alt = "";
      icon.width = 20;
      icon.height = 15;
      icon.loading = "lazy";
      icon.src = phoneFlagUrl(item.code);
      const name = document.createElement("span");
      name.textContent = item.name;
      const callingCode = document.createElement("span");
      callingCode.textContent = `+${item.dial}`;
      option.append(icon, name, callingCode);
      return option;
    });
    list.replaceChildren(...options);
    list.scrollTop = 0;
    empty.hidden = options.length > 0;
  }

  function closePicker(restoreFocus = false): void {
    if (picker.hidden) return;
    picker.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
    search.setAttribute("aria-expanded", "false");
    highlight();
    if (restoreFocus) trigger.focus();
  }

  function openPicker(): void {
    search.value = "";
    renderOptions();
    picker.hidden = false;
    trigger.setAttribute("aria-expanded", "true");
    search.setAttribute("aria-expanded", "true");
    search.focus();
  }

  function selectOption(option: HTMLElement): void {
    const previous = country;
    setCountry(option.dataset.country as CountryCode);
    if (previous !== country) input.dispatchEvent(new Event("change", { bubbles: true }));
    closePicker(true);
  }

  trigger.addEventListener("click", () => {
    if (picker.hidden) openPicker();
    else closePicker(true);
  });
  search.addEventListener("input", renderOptions);
  field.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !picker.hidden) {
      event.preventDefault();
      event.stopPropagation();
      closePicker(true);
    }
  });
  search.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      if (active) selectOption(active);
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const options = [...list.querySelectorAll<HTMLElement>("[data-country]")];
      const index = active ? options.indexOf(active) : -1;
      const next =
        event.key === "ArrowDown"
          ? Math.min(index + 1, options.length - 1)
          : index === -1
            ? options.length - 1
            : Math.max(index - 1, 0);
      highlight(options[next]);
    }
  });
  // Keep keyboard focus on the combobox when a pointer selects an option.
  list.addEventListener("mousedown", (event) => event.preventDefault());
  list.addEventListener("click", (event) => {
    const option = (event.target as HTMLElement).closest<HTMLElement>('[role="option"]');
    if (option) selectOption(option);
  });
  field.addEventListener("focusout", (event) => {
    if (!field.contains(event.relatedTarget as Node | null)) closePicker();
  });
  document.addEventListener("pointerdown", (event) => {
    if (!field.contains(event.target as Node)) closePicker();
  });

  input.addEventListener("input", () => {
    value.value = "";
    const parsed = splitPastedPhone(input.value);
    if (input.value !== parsed.digits) {
      const cursor = splitPastedPhone(input.value.slice(0, input.selectionStart ?? undefined))
        .digits.length;
      input.value = parsed.digits;
      if (!parsed.country) input.setSelectionRange(cursor, cursor);
    }
    if (parsed.country && parsed.country !== country) {
      setCountry(parsed.country);
      input.dispatchEvent(new Event("change", { bubbles: true }));
    }
  });
  input.addEventListener("paste", (event) => {
    const text = event.clipboardData?.getData("text");
    if (!text) return;
    event.preventDefault();
    const parsed = splitPastedPhone(text);
    if (parsed.country) {
      input.value = text;
    } else {
      input.setRangeText(parsed.digits, input.selectionStart ?? 0, input.selectionEnd ?? 0, "end");
    }
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  form.addEventListener("reset", () => {
    value.value = "";
    setCountry(defaultCountry);
    closePicker();
  });

  return {
    el: input,
    styleTarget: control,
    required: true,
    message: hi ? "अपना फ़ोन नंबर दर्ज करें" : "Enter your phone number",
    invalid(digits) {
      const result = validateNationalPhone(digits, country);
      value.value = result.number ?? "";
      if (!result.error) return null;
      const name = names.of(country) ?? country;
      if (result.error === "length") {
        const length = phoneLengthLabel(country);
        return hi
          ? `${name} के लिए फ़ोन नंबर ${length} अंकों का होना चाहिए`
          : `Phone number must be ${length} digits for ${name}`;
      }
      return hi ? `${name} के लिए एक मान्य फ़ोन नंबर दर्ज करें` : `Enter a valid phone number for ${name}`;
    },
  };
}
