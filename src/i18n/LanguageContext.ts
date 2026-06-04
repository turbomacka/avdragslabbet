import { createContext } from "react";
import type { SupportedLanguageCode, TranslationKey } from "./types";

export type LanguageContextValue = {
  language: SupportedLanguageCode;
  setLanguage: (language: string) => void;
  t: (key: TranslationKey) => string;
  formatCurrency: (value: number | string) => string;
};

export const LanguageContext = createContext<LanguageContextValue | null>(null);

