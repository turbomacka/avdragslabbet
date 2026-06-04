import { describe, expect, it } from "vitest";
import { locales, translate } from ".";
import { applyDocumentLanguageAttributes } from "./languageDom";
import {
  getLanguageDirection,
  publicLanguages,
  supportedLanguages
} from "./publicLanguages";
import type { LocaleDictionary, SupportedLanguageCode } from "./types";

function keysOf(locale: LocaleDictionary) {
  return Object.keys(locale).sort();
}

describe("i18n coverage", () => {
  it("keeps all locale files on the same translation key set", () => {
    const referenceKeys = keysOf(locales.sv);

    for (const [language, locale] of Object.entries(locales)) {
      expect(keysOf(locale), language).toEqual(referenceKeys);
    }
  });

  it("publicly exposes Swedish and English only", () => {
    expect(publicLanguages.map((language) => language.code)).toEqual(["sv", "en"]);
    expect(
      supportedLanguages
        .filter((language) => language.publicReleaseStatus === "infrastructure-only")
        .map((language) => language.code)
    ).toEqual(["ar", "fi", "so", "fa"]);
  });

  it("uses Swedish fallback for missing keys during development", () => {
    expect(translate("en", "app.name")).toBe("Avdragslabbet");
  });
});

describe("RTL infrastructure", () => {
  it.each([
    ["sv", "ltr"],
    ["en", "ltr"],
    ["ar", "rtl"],
    ["fi", "ltr"],
    ["so", "ltr"],
    ["fa", "rtl"]
  ] satisfies Array<[SupportedLanguageCode, "ltr" | "rtl"]>)(
    "sets %s direction to %s",
    (language, direction) => {
      expect(getLanguageDirection(language)).toBe(direction);
      applyDocumentLanguageAttributes(language);
      expect(document.documentElement.dir).toBe(direction);
      expect(document.documentElement.lang).toBe(language);
    }
  );
});
