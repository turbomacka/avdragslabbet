import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState
} from "react";
import { defaultLanguage, translate } from ".";
import { LanguageContext } from "./LanguageContext";
import { applyDocumentLanguageAttributes } from "./languageDom";
import { isSupportedLanguage } from "./publicLanguages";
import type { SupportedLanguageCode, TranslationKey } from "./types";

export function LanguageProvider({
  children,
  initialLanguage = defaultLanguage
}: {
  children: ReactNode;
  initialLanguage?: SupportedLanguageCode;
}) {
  const [language, setLanguageState] = useState<SupportedLanguageCode>(initialLanguage);

  useEffect(() => {
    applyDocumentLanguageAttributes(language);
  }, [language]);

  const setLanguage = useCallback((nextLanguage: string) => {
    if (isSupportedLanguage(nextLanguage)) {
      setLanguageState(nextLanguage);
    }
  }, []);

  const t = useCallback(
    (key: TranslationKey) => translate(language, key),
    [language]
  );

  const formatCurrency = useCallback(
    (value: number | string) =>
      new Intl.NumberFormat(language === "en" ? "en-SE" : language, {
        currency: "SEK",
        maximumFractionDigits: 0,
        minimumFractionDigits: 0,
        style: "currency"
      }).format(Number(value)),
    [language]
  );

  const value = useMemo(
    () => ({
      formatCurrency,
      language,
      setLanguage,
      t
    }),
    [formatCurrency, language, setLanguage, t]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
