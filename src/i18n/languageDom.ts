import { getLanguageDirection } from "./publicLanguages";
import type { SupportedLanguageCode } from "./types";

export function applyDocumentLanguageAttributes(language: SupportedLanguageCode) {
  document.documentElement.lang = language;
  document.documentElement.dir = getLanguageDirection(language);
}

