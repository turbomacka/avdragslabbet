import type { SupportedLanguage, SupportedLanguageCode } from "./types";

export const supportedLanguages = [
  {
    code: "sv",
    label: "Swedish",
    nativeLabel: "Svenska",
    direction: "ltr",
    publicReleaseStatus: "public"
  },
  {
    code: "en",
    label: "English",
    nativeLabel: "English",
    direction: "ltr",
    publicReleaseStatus: "public"
  },
  {
    code: "ar",
    label: "Arabic",
    nativeLabel: "العربية",
    direction: "rtl",
    publicReleaseStatus: "infrastructure-only"
  },
  {
    code: "fi",
    label: "Finnish",
    nativeLabel: "Suomi",
    direction: "ltr",
    publicReleaseStatus: "infrastructure-only"
  },
  {
    code: "so",
    label: "Somali",
    nativeLabel: "Soomaali",
    direction: "ltr",
    publicReleaseStatus: "infrastructure-only"
  },
  {
    code: "fa",
    label: "Persian/Dari",
    nativeLabel: "دری / فارسی",
    direction: "rtl",
    publicReleaseStatus: "infrastructure-only"
  }
] as const satisfies readonly SupportedLanguage[];

export const publicLanguages = supportedLanguages.filter(
  (language) => language.publicReleaseStatus === "public"
);

export function isSupportedLanguage(value: string): value is SupportedLanguageCode {
  return supportedLanguages.some((language) => language.code === value);
}

export function getLanguageDirection(languageCode: SupportedLanguageCode) {
  return (
    supportedLanguages.find((language) => language.code === languageCode)?.direction ?? "ltr"
  );
}

