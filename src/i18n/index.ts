import ar from "./locales/ar.json";
import en from "./locales/en.json";
import fa from "./locales/fa.json";
import fi from "./locales/fi.json";
import so from "./locales/so.json";
import sv from "./locales/sv.json";
import type { LocaleDictionary, SupportedLanguageCode, TranslationKey } from "./types";

export const defaultLanguage: SupportedLanguageCode = "sv";

export const locales = {
  sv: sv as LocaleDictionary,
  en: en as LocaleDictionary,
  ar: ar as LocaleDictionary,
  fi: fi as LocaleDictionary,
  so: so as LocaleDictionary,
  fa: fa as LocaleDictionary
} satisfies Record<SupportedLanguageCode, LocaleDictionary>;

export function translate(
  language: SupportedLanguageCode,
  key: TranslationKey,
  fallbackMarker = import.meta.env.DEV
) {
  const translated = locales[language][key];

  if (translated) {
    return translated;
  }

  const fallback = locales[defaultLanguage][key];

  if (fallback) {
    return fallbackMarker ? `[${language}:${key}] ${fallback}` : fallback;
  }

  return fallbackMarker ? `[missing:${key}]` : key;
}
