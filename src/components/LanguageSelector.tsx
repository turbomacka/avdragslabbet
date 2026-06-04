import { publicLanguages } from "../i18n/publicLanguages";
import { useI18n } from "../i18n/useI18n";

export function LanguageSelector() {
  const { language, setLanguage, t } = useI18n();

  return (
    <label className="language-selector" data-testid="lang-switcher">
      <span>{t("language.label")}</span>
      <select
        aria-label={t("language.selectAria")}
        data-testid="lang-select"
        onChange={(event) => setLanguage(event.target.value)}
        value={language}
      >
        {publicLanguages.map((item) => (
          <option data-testid={`lang-option-${item.code}`} key={item.code} value={item.code}>
            {item.nativeLabel}
          </option>
        ))}
      </select>
    </label>
  );
}
