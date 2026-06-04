export type SupportedLanguageCode = "sv" | "en" | "ar" | "fi" | "so" | "fa";
export type LanguageDirection = "ltr" | "rtl";
export type PublicReleaseStatus = "public" | "infrastructure-only";
export type TranslationKey = string;

export type SupportedLanguage = {
  code: SupportedLanguageCode;
  label: string;
  nativeLabel: string;
  direction: LanguageDirection;
  publicReleaseStatus: PublicReleaseStatus;
};

export type LocaleDictionary = Record<string, string>;

