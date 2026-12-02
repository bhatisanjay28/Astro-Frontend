import { fetchHomeContent } from "./content";
import { defaultPanchangPlace, loadHomePanchang } from "./home-panchang";
import type { Lang } from "./i18n";

export async function loadHomePage(lang: Lang) {
  const timeout = AbortSignal.timeout(5000);
  const [enHome, hiHome, panchang] = await Promise.all([
    fetchHomeContent("en", timeout),
    lang === "hi" ? fetchHomeContent("hi", timeout) : null,
    loadHomePanchang(defaultPanchangPlace(lang), "today", lang).catch(() => null),
  ]);
  return {
    enHome,
    hiHome,
    panchang,
    fresh: Boolean(enHome && (lang === "en" || hiHome) && panchang),
  };
}
