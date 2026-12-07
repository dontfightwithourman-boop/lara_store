import type { Locale } from "@/lib/types";

export const locales: Locale[] = ["fa", "en"];
export const defaultLocale: Locale = "fa";

export function isLocale(value: string | undefined): value is Locale {
  return value === "fa" || value === "en";
}

export function dirOf(locale: Locale): "rtl" | "ltr" {
  return locale === "fa" ? "rtl" : "ltr";
}

/** Prefix a site path with the active locale. */
export function href(locale: Locale, path: string) {
  const clean = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  return `/${locale}${clean}`;
}

/** Same page in the other language. */
export function switchLocaleHref(locale: Locale, pathname: string) {
  const other: Locale = locale === "fa" ? "en" : "fa";
  const stripped = pathname.replace(/^\/(fa|en)(?=\/|$)/, "");
  return `/${other}${stripped === "" ? "" : stripped}`;
}

export const localeLabel: Record<Locale, string> = {
  fa: "فارسی",
  en: "English",
};
