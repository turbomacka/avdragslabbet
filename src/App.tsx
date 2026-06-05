import { useMemo, useState } from "react";
import type { ReductionResult } from "./calc/types";
import { AuditTrailPanel } from "./components/AuditTrailPanel";
import { HouseholdComparison } from "./components/HouseholdComparison";
import { LanguageSelector } from "./components/LanguageSelector";
import { verifiedPublicSourceLinks } from "./data/verifiedSources";
import { useI18n } from "./i18n/useI18n";

export type VisibleView = "compare" | "sources";

const omissionSections = [
  {
    bodyKey: "sources.omissions.transfers.body",
    itemKeys: [
      "sources.omissions.transfers.bostadsbidrag",
      "sources.omissions.transfers.bostadstillagg",
      "sources.omissions.transfers.forsorjningsstod",
      "sources.omissions.transfers.barnbidrag",
      "sources.omissions.transfers.underhallsstod"
    ],
    titleKey: "sources.omissions.transfers.title"
  },
  {
    bodyKey: "sources.omissions.capital.body",
    itemKeys: [
      "sources.omissions.capital.threeTwelve",
      "sources.omissions.capital.isk",
      "sources.omissions.capital.pension",
      "sources.omissions.capital.forest",
      "sources.omissions.capital.propertyTax"
    ],
    titleKey: "sources.omissions.capital.title"
  },
  {
    bodyKey: "sources.omissions.work.body",
    itemKeys: [
      "sources.omissions.work.travel",
      "sources.omissions.work.dualResidence",
      "sources.omissions.work.businessTravel",
      "sources.omissions.work.homeOffice"
    ],
    titleKey: "sources.omissions.work.title"
  },
  {
    bodyKey: "sources.omissions.reductions.body",
    itemKeys: [
      "sources.omissions.reductions.sickness",
      "sources.omissions.reductions.akassa",
      "sources.omissions.reductions.union",
      "sources.omissions.reductions.gift",
      "sources.omissions.reductions.microProduction"
    ],
    titleKey: "sources.omissions.reductions.title"
  }
] as const;

export function App() {
  const { t } = useI18n();
  const [view, setView] = useState<VisibleView>("compare");
  const [selectedAudit, setSelectedAudit] = useState<ReductionResult | null>(null);

  const navItems = useMemo(
    () =>
      [
        { id: "compare", label: t("nav.compare") },
        { id: "sources", label: t("nav.sources") }
      ] satisfies Array<{ id: VisibleView; label: string }>,
    [t]
  );

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label={t("app.name")}>
          <span className="brand-mark" aria-hidden="true">
            A
          </span>
          <span>{t("app.name")}</span>
        </a>
        <nav className="nav-tabs" aria-label={t("nav.primary")}>
          {navItems.map((item) => (
            <button
              aria-current={view === item.id ? "page" : undefined}
              className="nav-tab"
              data-testid={item.id === "sources" ? "nav-assumptions" : undefined}
              key={item.id}
              onClick={() => setView(item.id)}
              type="button"
            >
              {item.label}
            </button>
          ))}
        </nav>
        <LanguageSelector />
      </header>

      <main id="top">
        {view === "compare" ? (
          <HouseholdComparison onOpenAudit={setSelectedAudit} />
        ) : (
          <section className="sources-page" aria-labelledby="sources-title">
            <p className="eyebrow">{t("sources.eyebrow")}</p>
            <h1 data-testid="assumptions-heading" id="sources-title">{t("sources.title")}</h1>
            <p>{t("sources.summary")}</p>
            <section className="source-band" aria-labelledby="verified-sources-title">
              <h2 id="verified-sources-title">{t("sources.verifiedTitle")}</h2>
              <ul>
                {verifiedPublicSourceLinks.map((source) => (
                  <li key={source.id}>
                    <a href={source.url} rel="noreferrer" target="_blank">
                      {t(source.labelKey)}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
            <p className="honesty-disclosure">{t("sources.disclosure")}</p>
            <h2 className="omissions-title">{t("sources.omissionsLabel")}</h2>
            <div className="omissions-grid" aria-label={t("sources.omissionsLabel")}>
              {omissionSections.map((section) => (
                <article key={section.titleKey}>
                  <h2>{t(section.titleKey)}</h2>
                  <p>{t(section.bodyKey)}</p>
                  <ul>
                    {section.itemKeys.map((key) => (
                      <li key={key}>{t(key)}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>

      <AuditTrailPanel
        reduction={selectedAudit}
        onClose={() => setSelectedAudit(null)}
        open={selectedAudit !== null}
      />
    </div>
  );
}
