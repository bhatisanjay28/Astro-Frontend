import type { CountryCode } from "libphonenumber-js/max";

const flags = import.meta.glob<string>("/node_modules/flag-icons/flags/4x3/*.svg", {
  eager: true,
  import: "default",
  query: "?url&no-inline",
});

export function phoneFlagUrl(country: CountryCode): string {
  const code = country.toLowerCase();
  const flagCode = country === "AC" || country === "TA" ? `sh-${code}` : code;
  return flags[`/node_modules/flag-icons/flags/4x3/${flagCode}.svg`];
}
