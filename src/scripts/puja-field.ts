import type { TextRule } from "./form-validation";

export function installPujaField(
  form: HTMLFormElement,
  invalidMessage: string,
  noMatchesMessage: string,
): TextRule | undefined {
  const field = form.querySelector<HTMLElement>("[data-puja-field]");
  if (!field) return;
  const select = field.querySelector("select");
  const label = field.querySelector("label");
  const search = field.querySelector<HTMLElement>("[data-puja-search]");
  const input = search?.querySelector("input");
  const list = search?.querySelector<HTMLElement>('[role="listbox"]');
  const status = search?.querySelector<HTMLElement>("[data-puja-status]");
  if (!select || select.disabled || !label || !search || !input || !list || !status) return;

  const normalize = (value: string) => value.normalize("NFC").toLowerCase();
  const options = [...select.options]
    .filter((option) => option.value)
    .map((option, index) => {
      const item = document.createElement("div");
      item.id = `${list.id}-${index}`;
      item.setAttribute("role", "option");
      item.textContent = option.text;
      return { item, option, names: normalize(option.dataset.names ?? option.text) };
    });
  list.append(...options.map(({ item }) => item));
  let matches = options;
  let expanded = false;
  let activeIndex = -1;

  const selectedName = () => (select.value ? (select.selectedOptions[0]?.text ?? "") : "");

  const highlight = (index = -1) => {
    activeIndex = index;
    for (const [i, { item, option }] of matches.entries()) {
      item.toggleAttribute("data-active", i === index);
      item.setAttribute("aria-selected", String(index < 0 ? option.selected : i === index));
    }
    const active = matches[index]?.item;
    if (active) {
      input.setAttribute("aria-activedescendant", active.id);
      active.scrollIntoView({ block: "nearest" });
    } else {
      input.removeAttribute("aria-activedescendant");
    }
  };

  const open = (query = "") => {
    const filter = normalize(query.trim());
    matches = options.filter(({ item, names }) => {
      item.hidden = !names.includes(filter);
      return !item.hidden;
    });
    expanded = true;
    list.hidden = !matches.length;
    input.setAttribute("aria-expanded", String(!list.hidden));
    status.textContent = list.hidden ? noMatchesMessage : "";
    list.scrollTop = 0;
    highlight();
  };

  const close = () => {
    expanded = false;
    list.hidden = true;
    input.setAttribute("aria-expanded", "false");
    status.textContent = "";
    highlight();
  };

  const choose = (option: HTMLOptionElement) => {
    select.value = option.value;
    input.value = option.text;
    close();
    input.dispatchEvent(new Event("input", { bubbles: true }));
  };

  input.addEventListener("focus", () => {
    if (select.value && input.value === selectedName()) input.select();
  });
  input.addEventListener("click", () => {
    if (expanded) return;
    open(input.value === selectedName() ? "" : input.value);
    if (select.value && input.value === selectedName()) input.select();
  });
  input.addEventListener("input", () => {
    if (input.value !== selectedName() || expanded) open(input.value);
  });
  input.addEventListener("blur", () => {
    if (!input.value.trim()) select.value = "";
    close();
  });
  input.addEventListener("keydown", (event) => {
    if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
      return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!expanded) open(input.value === selectedName() ? "" : input.value);
      const next =
        event.key === "ArrowDown"
          ? Math.min(activeIndex + 1, matches.length - 1)
          : activeIndex < 0
            ? matches.length - 1
            : Math.max(activeIndex - 1, 0);
      highlight(next);
      return;
    }
    if (event.key === "Escape" && expanded) {
      event.preventDefault();
      input.value = selectedName();
      close();
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
    if (event.key === "Enter" && expanded) {
      event.preventDefault();
      const match = matches[activeIndex];
      if (match) choose(match.option);
    }
    if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key) && activeIndex >= 0) {
      highlight();
    }
  });

  // Keep focus in the input while selecting an option with a pointer.
  list.addEventListener("mousedown", (event) => event.preventDefault());
  list.addEventListener("click", (event) => {
    const option = matches.find(({ item }) => item === event.target);
    if (option) choose(option.option);
  });
  form.addEventListener("reset", close);
  label.htmlFor = input.id;
  select.hidden = true;
  search.hidden = false;

  return { el: input, invalid: (value) => (value === selectedName() ? null : invalidMessage) };
}
