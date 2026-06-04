import { useEffect, useRef } from "react";
import type { ReductionResult } from "../calc/types";
import { useI18n } from "../i18n/useI18n";

type AuditTrailPanelProps = {
  open: boolean;
  onClose: () => void;
  reduction: ReductionResult | null;
};

const focusableSelector =
  "a[href], button:not([disabled]), details summary, input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])";

export function AuditTrailPanel({ open, onClose, reduction }: AuditTrailPanelProps) {
  const { formatCurrency, t } = useI18n();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const dialog = dialogRef.current;

      if (!dialog) {
        return;
      }

      const focusableElements = Array.from(
        dialog.querySelectorAll<HTMLElement>(focusableSelector)
      ).filter((element) => element.tabIndex !== -1);
      const firstFocusable = focusableElements[0];
      const lastFocusable = focusableElements.at(-1);

      if (!firstFocusable || !lastFocusable) {
        event.preventDefault();
        return;
      }

      if (event.shiftKey && document.activeElement === firstFocusable) {
        event.preventDefault();
        lastFocusable.focus();
        return;
      }

      if (!event.shiftKey && document.activeElement === lastFocusable) {
        event.preventDefault();
        firstFocusable.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [onClose, open]);

  if (!open || !reduction) {
    return null;
  }

  return (
    <div className="audit-backdrop" role="presentation">
      <aside
        aria-labelledby="audit-title"
        aria-modal="true"
        className="audit-panel"
        data-testid="audit-panel"
        ref={dialogRef}
        role="dialog"
      >
        <div className="audit-header">
          <div>
            <p className="eyebrow">{t("audit.eyebrow")}</p>
            <h2 id="audit-title">{t("audit.title")}</h2>
          </div>
          <button
            aria-label={t("audit.close")}
            data-testid="audit-close"
            onClick={onClose}
            ref={closeButtonRef}
            type="button"
          >
            {t("audit.close")}
          </button>
        </div>

        {reduction.ruleId === "allReductions" ? (
          <div className="audit-summary-panel">
            <p className="audit-summary-label">{t("scenario.totalUsable")}</p>
            <p className="audit-summary-amount">
              {formatCurrency(reduction.usableAmount.toString())}
            </p>
            <p className="audit-summary-body">{t(reduction.descriptionKey ?? "summary.auditExplanation")}</p>
            <details className="audit-technical-details" data-testid="technical-details">
              <summary>{t("summary.technicalDetails")}</summary>
              <TechnicalAuditDetails reduction={reduction} showIntro={false} />
            </details>
          </div>
        ) : (
          <TechnicalAuditDetails reduction={reduction} showIntro={true} />
        )}
      </aside>
    </div>
  );
}

function TechnicalAuditDetails({
  reduction,
  showIntro
}: {
  reduction: ReductionResult;
  showIntro: boolean;
}) {
  const { formatCurrency, t } = useI18n();

  return (
    <div className="audit-placeholder">
      {showIntro ? <p>{t("audit.placeholder")}</p> : null}
      {showIntro && reduction.descriptionKey ? (
        <p className="audit-description">{t(reduction.descriptionKey)}</p>
      ) : null}
      <dl>
        <div>
          <dt>{t("audit.ruleId")}</dt>
          <dd data-testid="rule-id">{reduction.ruleId}</dd>
        </div>
        <div>
          <dt>{t("audit.verification")}</dt>
          <dd data-testid="status">{t(`verification.${reduction.verificationStatus}`)}</dd>
        </div>
        <div>
          <dt>{t("audit.finalAmount")}</dt>
          <dd data-testid="final">{formatCurrency(reduction.usableAmount.toString())}</dd>
        </div>
        <div>
          <dt>{t("audit.generatedAmount")}</dt>
          <dd data-testid="calculated">{formatCurrency(reduction.calculatedBeforeTaxCapacityLimit.toString())}</dd>
        </div>
        <div>
          <dt>{t("audit.unusedAmount")}</dt>
          <dd data-testid="unused">{formatCurrency(reduction.unusedAmount.toString())}</dd>
        </div>
        <div>
          <dt>{t("audit.reductionOrder")}</dt>
          <dd data-testid="order">
            {reduction.auditEntries[0]?.positionInReductionOrder === null ||
            reduction.auditEntries[0]?.positionInReductionOrder === undefined
              ? t("audit.notApplicable")
              : String(reduction.auditEntries[0].positionInReductionOrder)}
          </dd>
        </div>
      </dl>
      {reduction.auditEntries.map((auditEntry, index) => (
        <section className="audit-entry" key={`${auditEntry.ruleId}-${index}`}>
          <h3>
            {t("audit.entry")} {index + 1}
          </h3>
          <dl>
            <div>
              <dt>{t("audit.ruleId")}</dt>
              <dd>{auditEntry.ruleId}</dd>
            </div>
            <div>
              <dt>{t("audit.ruleVersion")}</dt>
              <dd>{auditEntry.ruleVersion}</dd>
            </div>
            <div>
              <dt>{t("audit.step")}</dt>
              <dd>{auditEntry.step}</dd>
            </div>
            <div>
              <dt>{t("audit.reductionOrder")}</dt>
              <dd>
                {auditEntry.positionInReductionOrder === null
                  ? t("audit.notApplicable")
                  : String(auditEntry.positionInReductionOrder)}
              </dd>
            </div>
            <div>
              <dt>{t("audit.intermediateResult")}</dt>
              <dd>{formatCurrency(auditEntry.intermediateResult.toString())}</dd>
            </div>
            <div>
              <dt>{t("audit.finalContribution")}</dt>
              <dd>{formatCurrency(auditEntry.finalContribution.toString())}</dd>
            </div>
          </dl>
          <h3>{t("audit.inputs")}</h3>
          <dl data-testid="inputs">
            {Object.entries(auditEntry.inputs).map(([key, value]) => (
              <div key={key}>
                <dt>{key}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <h3>{t("audit.constants")}</h3>
          <ul className="audit-source-list" data-testid="constants">
            {auditEntry.constants.map((constant) => (
              <li key={`${auditEntry.ruleId}-${constant.name}`}>
                <a href={constant.sourceUrl} rel="noreferrer" target="_blank">
                  {constant.name}: {constant.value}
                </a>
                <span>{constant.retrievedAt}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
