export function editorialImageAlt(value: string | null | undefined): string {
  const text = value?.trim() ?? "";
  return /^alt text$/i.test(text) ? "" : text;
}
