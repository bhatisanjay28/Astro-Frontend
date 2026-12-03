import {
  type CountryCode,
  getCountryCallingCode,
  Metadata,
  parseDigits,
  parsePhoneNumberFromString,
} from "libphonenumber-js/max";

export const DEFAULT_PHONE_COUNTRY: CountryCode = "IN";

export function phoneLengths(country: CountryCode): number[] {
  if (country === "IN") return [10];
  const metadata = new Metadata();
  metadata.selectNumberingPlan(country);
  return metadata.numberingPlan?.possibleLengths() ?? [];
}

export function phoneLengthLabel(country: CountryCode): string {
  const lengths = phoneLengths(country);
  const first = lengths[0];
  const last = lengths[lengths.length - 1];
  return lengths.length > 2 && last - first + 1 === lengths.length
    ? `${first}–${last}`
    : lengths.join(" / ");
}

export function validateNationalPhone(digits: string, country: CountryCode) {
  if (!digits) return { error: "required" } as const;
  if (!/^\d+$/.test(digits)) return { error: "format" } as const;
  // India bookings specifically require a mobile number with no trunk prefix.
  if (country === "IN") {
    if (digits.length !== 10) return { error: "length" } as const;
    if (!/^[6-9]/.test(digits)) return { error: "format" } as const;
  }

  const phone = parsePhoneNumberFromString(`+${getCountryCallingCode(country)}${digits}`, {
    defaultCountry: country,
    extract: false,
  });
  if (!phoneLengths(country).includes((phone?.nationalNumber ?? digits).length)) {
    return { error: "length" } as const;
  }
  if (!phone || phone.country !== country || !phone.isValid()) {
    return { error: "format" } as const;
  }
  return { number: phone.number } as const;
}

export function splitPastedPhone(text: string): { country?: CountryCode; digits: string } {
  const digits = parseDigits(text);
  if (/^[+＋]/.test(text.trimStart())) {
    const phone = parsePhoneNumberFromString(`+${digits}`, { extract: false });
    if (phone?.country) return { country: phone.country, digits: phone.nationalNumber };
  }
  return { digits };
}
