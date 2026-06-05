import { useMemo, useState, type ReactNode } from "react";
import {
  calculateScenario,
  type CalculationResult,
  type ScenarioInput
} from "../calc/calculateScenario";
import {
  buildTaxCapacityAuditResult,
  buildTaxPoolComponentAuditResult,
  type TaxPoolComponent
} from "../calc/taxCapacityAudit";
import { buildReductionDriverGroups } from "../calc/reductionDriverGroups";
import { buildReductionSummaryAuditResult } from "../calc/reductionSummaryAudit";
import type { HousingType, ReductionResult } from "../calc/types";
import { getPublicMunicipalities2026, type Municipality2026 } from "../data/municipalities_2026";
import {
  cloneScenarioForSlot,
  customScenarioStart,
  scenarioPresets,
  type ScenarioPreset
} from "../data/scenarioPresets";
import { taxRules2026 } from "../data/tax_rules_2026";
import { useI18n } from "../i18n/useI18n";
import type { TranslationKey } from "../i18n/types";

type HouseholdComparisonProps = {
  onOpenAudit: (reduction: ReductionResult) => void;
};

type NumericScenarioField =
  | "annualCapitalIncomeSek"
  | "availableInvestableCapitalSek"
  | "batteryCostSek"
  | "chargingPointCostSek"
  | "mortgageAmountSek"
  | "mortgageInterestRate"
  | "otherCapitalExpensesSek"
  | "propertyAssessmentValueSek"
  | "qualifiedInvestmentSek"
  | "rotLabourCostSek"
  | "rutLabourCostSek"
  | "solarCostSek";

type PresetCardModel = {
  descriptionKey: TranslationKey;
  id: string;
  labelKey: TranslationKey;
  scenario: ScenarioInput;
};

const reductionWhyKeys: Record<string, TranslationKey> = {
  capitalDeficit: "support.interest.why",
  earnedIncomeReduction: "support.earnedIncomeReduction.why",
  generalPensionFeeReduction: "support.generalPensionFeeReduction.why",
  greenTech: "support.greenTech.why",
  investor: "support.investor.why",
  jobTaxCredit: "support.jobTaxCredit.why",
  regionalTaxReduction: "support.regionalTaxReduction.why",
  rotRut: "support.rotRut.why"
};

export function HouseholdComparison({ onOpenAudit }: HouseholdComparisonProps) {
  const { formatCurrency, t } = useI18n();
  const municipalities = useMemo(() => getPublicMunicipalities2026(), []);
  const [activePresetId, setActivePresetId] = useState<string>("custom");
  const [scenario, setScenario] = useState(() =>
    cloneScenarioForSlot(customScenarioStart, "active", "preset.custom")
  );
  const activePreset = scenarioPresets.find((preset) => preset.id === activePresetId);
  const result = useMemo(() => calculateScenario(scenario, taxRules2026), [scenario]);
  const presetCards = useMemo(
    () =>
      [
        {
          descriptionKey: "preset.custom.description",
          id: "custom",
          labelKey: "preset.custom",
          scenario: customScenarioStart
        },
        ...scenarioPresets
      ] satisfies PresetCardModel[],
    []
  );

  const selectPreset = (preset: ScenarioPreset) => {
    setActivePresetId(preset.id);
    setScenario(cloneScenarioForSlot(preset.scenario, "active", preset.labelKey));
  };

  const startCustomScenario = () => {
    setActivePresetId("custom");
    setScenario(cloneScenarioForSlot(customScenarioStart, "active", "preset.custom"));
  };

  const updateScenario = (patch: Partial<ScenarioInput>) => {
    setActivePresetId("custom");
    setScenario((current) => ({ ...current, ...patch, labelKey: "preset.custom" }));
  };

  const updateNumber = (field: NumericScenarioField, value: string) => {
    if (value === "") {
      return;
    }

    updateScenario({
      [field]: field === "mortgageInterestRate" ? value : Number(value)
    });
  };

  const setAdults = (adults: 1 | 2) => {
    setActivePresetId("custom");
    setScenario((current) => {
      const currentIncomes = getAdultMonthlyIncomes(current);
      const currentIskKfCapital = getAdultIskKfCapital(current);
      const nextIncomes = Array.from(
        { length: adults },
        (_, index) => currentIncomes[index] ?? currentIncomes[0] ?? 0
      );
      const nextIskKfCapital = Array.from(
        { length: adults },
        (_, index) => currentIskKfCapital[index] ?? 0
      );

      return {
        ...current,
        adultIskKfCapitalSek: nextIskKfCapital,
        adultMonthlyIncomesSek: nextIncomes,
        adults,
        labelKey: "preset.custom"
      };
    });
  };

  const updateAdultIncome = (adultIndex: number, value: string) => {
    if (value === "") {
      return;
    }

    setActivePresetId("custom");
    setScenario((current) => {
      const incomes = getAdultMonthlyIncomes(current);
      incomes[adultIndex] = Number(value);

      return {
        ...current,
        adultMonthlyIncomesSek: incomes,
        labelKey: "preset.custom"
      };
    });
  };

  const updateAdultIskKfCapital = (adultIndex: number, value: string) => {
    if (value === "") {
      return;
    }

    setActivePresetId("custom");
    setScenario((current) => {
      const capital = getAdultIskKfCapital(current);
      capital[adultIndex] = Number(value);

      return {
        ...current,
        adultIskKfCapitalSek: capital,
        iskKfCapitalSek: capital.reduce((sum, amount) => sum + amount, 0),
        labelKey: "preset.custom"
      };
    });
  };

  return (
    <section className="comparison-page simple-flow" aria-labelledby="comparison-title">
      <div className="intro compact-intro">
        <p className="eyebrow">{t("comparison.eyebrow")}</p>
        <h1 data-testid="app-heading" id="comparison-title">{t("comparison.title")}</h1>
        <p>{t("comparison.summary")}</p>
      </div>

      <section className="preset-browser" aria-labelledby="preset-browser-title">
        <div>
          <p className="eyebrow">{t("preset.browserEyebrow")}</p>
          <h2 id="preset-browser-title">{t("preset.browserTitle")}</h2>
        </div>
        <div className="preset-list" role="list">
          {presetCards.map((presetCard) => (
            <PresetCard
              active={presetCard.id === activePresetId}
              driverKey={getPresetDriverKey(presetCard.id)}
              incomeText={formatMonthlyIncome(
                getAdultMonthlyIncomes(presetCard.scenario),
                formatCurrency,
                t("presetFact.perMonth")
              )}
              key={presetCard.id}
              onSelect={() => {
                const selectedPreset = scenarioPresets.find((preset) => preset.id === presetCard.id);

                if (selectedPreset) {
                  selectPreset(selectedPreset);
                } else {
                  startCustomScenario();
                }
              }}
              preset={presetCard}
            />
          ))}
        </div>
        <p className="selected-preset-note">
          {t(activePreset?.descriptionKey ?? "preset.custom.description")}
        </p>
      </section>

      <div className="single-scenario">
        <ScenarioPanel
          editor={
            <ScenarioEditor
              adultIncomes={getAdultMonthlyIncomes(scenario)}
              adultIskKfCapitals={getAdultIskKfCapital(scenario)}
              municipalities={municipalities}
              onAdultIskKfCapitalChange={updateAdultIskKfCapital}
              onAdultIncomeChange={updateAdultIncome}
              onAdultsChange={setAdults}
              onBooleanChange={(field, checked) => updateScenario({ [field]: checked })}
              onHousingChange={(housingType) => updateScenario({ housingType })}
              onMunicipalityChange={(municipalityId) => updateScenario({ municipalityId })}
              onNumberChange={updateNumber}
              scenario={scenario}
            />
          }
          onOpenAudit={onOpenAudit}
          result={result}
          titleKey="scenario.activeTitle"
        />
      </div>

      <aside className="launch-blocker">
        <strong>{t("prelaunch.blockedTitle")}</strong>
        <ul>
          {result.blockedPublicReleaseReasons.map((reason) => (
            <li key={reason}>{t(reason)}</li>
          ))}
        </ul>
      </aside>
    </section>
  );
}

function PresetCard({
  active,
  driverKey,
  incomeText,
  onSelect,
  preset
}: {
  active: boolean;
  driverKey: TranslationKey;
  incomeText: string;
  onSelect: () => void;
  preset: PresetCardModel;
}) {
  const { t } = useI18n();

  return (
    <div className="preset-card-item" role="listitem">
      <button
        aria-pressed={active}
        className="preset-card"
        data-testid={`example-${getPresetTestId(preset.id)}`}
        onClick={onSelect}
        type="button"
      >
        <span className="preset-card-title">{t(preset.labelKey)}</span>
        <span className="preset-card-description">{t(preset.descriptionKey)}</span>
        <span className="preset-facts">
          <span>
            <strong>{t("presetFact.income")}</strong>
            {incomeText}
          </span>
          <span>
            <strong>{t("presetFact.housing")}</strong>
            {t(`housing.${preset.scenario.housingType}`)}
          </span>
          <span>
            <strong>{t("presetFact.short")}</strong>
            {t(driverKey)}
          </span>
        </span>
      </button>
    </div>
  );
}

function ScenarioEditor({
  adultIncomes,
  adultIskKfCapitals,
  municipalities,
  onAdultIskKfCapitalChange,
  onAdultIncomeChange,
  onAdultsChange,
  onBooleanChange,
  onHousingChange,
  onMunicipalityChange,
  onNumberChange,
  scenario
}: {
  adultIncomes: number[];
  adultIskKfCapitals: number[];
  municipalities: Municipality2026[];
  onAdultIskKfCapitalChange: (adultIndex: number, value: string) => void;
  onAdultIncomeChange: (adultIndex: number, value: string) => void;
  onAdultsChange: (adults: 1 | 2) => void;
  onBooleanChange: (field: "existingSolar", checked: boolean) => void;
  onHousingChange: (housingType: HousingType) => void;
  onMunicipalityChange: (municipalityId: string) => void;
  onNumberChange: (field: NumericScenarioField, value: string) => void;
  scenario: ScenarioInput;
}) {
  const { t } = useI18n();

  return (
    <div className="scenario-editor" aria-label={t("editor.inputsLabel")}>
      <div className="adult-toggle" role="group" aria-label={t("editor.adults")}>
        <button
          aria-pressed={scenario.adults === 1}
          data-testid="adults-toggle-1"
          onClick={() => onAdultsChange(1)}
          type="button"
        >
          {t("editor.oneAdult")}
        </button>
        <button
          aria-pressed={scenario.adults === 2}
          data-testid="adults-toggle-2"
          onClick={() => onAdultsChange(2)}
          type="button"
        >
          {t("editor.twoAdults")}
        </button>
      </div>

      <div className="input-grid core-inputs">
        {adultIncomes.map((income, index) => (
          <label key={index === 0 ? "adult-1" : "adult-2"}>
            <span>{index === 0 ? t("editor.incomeAdult1") : t("editor.incomeAdult2")}</span>
            <input
              data-testid={`income-adult-${index + 1}`}
              min={0}
              onChange={(event) => onAdultIncomeChange(index, event.target.value)}
              step={100}
              type="number"
              value={String(income)}
            />
          </label>
        ))}
        <label>
          <span>{t("editor.municipality")}</span>
          <select
            data-testid="municipality-select"
            onChange={(event) => onMunicipalityChange(event.target.value)}
            value={scenario.municipalityId}
          >
            {municipalities.map((municipality) => (
              <option key={municipality.id} value={municipality.id}>
                {municipality.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>{t("editor.housing")}</span>
          <select
            data-testid="housing-select"
            onChange={(event) => onHousingChange(event.target.value as HousingType)}
            value={scenario.housingType}
          >
            <option value="rental">{t("housing.rental")}</option>
            <option value="condominium">{t("housing.condominium")}</option>
            <option value="house">{t("housing.house")}</option>
          </select>
        </label>
      </div>

      <details className="advanced-editor">
        <summary data-testid="more-values">{t("editor.moreValues")}</summary>
        <div className="advanced-groups">
          <fieldset className="advanced-group">
            <legend>{t("editor.groupHousingDebt")}</legend>
            <div className="input-grid">
              <NumberInput
                field="mortgageAmountSek"
                labelKey="editor.mortgage"
                onChange={onNumberChange}
                step={50000}
                value={scenario.mortgageAmountSek}
              />
              <NumberInput
                field="mortgageInterestRate"
                labelKey="editor.interestRate"
                onChange={onNumberChange}
                step="0.001"
                value={scenario.mortgageInterestRate}
              />
              <NumberInput
                field="propertyAssessmentValueSek"
                labelKey="editor.assessedValue"
                onChange={onNumberChange}
                step={50000}
                value={scenario.propertyAssessmentValueSek}
              />
            </div>
          </fieldset>

          <fieldset className="advanced-group">
            <legend>{t("editor.groupHomeServices")}</legend>
            <p className="field-help">{t("editor.groupHomeServicesHelp")}</p>
            <div className="input-grid">
              <NumberInput
                field="rotLabourCostSek"
                helpKey="editor.rotHelp"
                labelKey="editor.rot"
                onChange={onNumberChange}
                step={1000}
                value={scenario.rotLabourCostSek}
              />
              <NumberInput
                field="rutLabourCostSek"
                helpKey="editor.rutHelp"
                labelKey="editor.rut"
                onChange={onNumberChange}
                step={1000}
                value={scenario.rutLabourCostSek}
              />
            </div>
          </fieldset>

          <fieldset className="advanced-group">
            <legend>{t("editor.groupGreenTech")}</legend>
            <p className="field-help">{t("editor.groupGreenTechHelp")}</p>
            <div className="input-grid">
              <NumberInput
                field="solarCostSek"
                helpKey="editor.solarHelp"
                labelKey="editor.solar"
                onChange={onNumberChange}
                step={1000}
                value={scenario.solarCostSek}
              />
              <NumberInput
                field="batteryCostSek"
                helpKey="editor.batteryHelp"
                labelKey="editor.battery"
                onChange={onNumberChange}
                step={1000}
                value={scenario.batteryCostSek}
              />
              <NumberInput
                field="chargingPointCostSek"
                helpKey="editor.chargingPointHelp"
                labelKey="editor.chargingPoint"
                onChange={onNumberChange}
                step={1000}
                value={scenario.chargingPointCostSek}
              />
              <label className="checkbox-label">
                <input
                  checked={scenario.existingSolar}
                  onChange={(event) => onBooleanChange("existingSolar", event.target.checked)}
                  type="checkbox"
                />
                <span>{t("editor.existingSolar")}</span>
                <small>{t("editor.existingSolarHelp")}</small>
              </label>
            </div>
          </fieldset>

          <fieldset className="advanced-group">
            <legend>{t("editor.groupCapital")}</legend>
            <p className="field-help">{t("editor.groupCapitalHelp")}</p>
            <div className="input-grid">
              {adultIskKfCapitals.map((capital, index) => (
                <label key={index === 0 ? "isk-kf-adult-1" : "isk-kf-adult-2"}>
                  <span>
                    {adultIskKfCapitals.length === 1
                      ? t("editor.iskKfCapital")
                      : index === 0
                        ? t("editor.iskKfCapitalAdult1")
                        : t("editor.iskKfCapitalAdult2")}
                  </span>
                  <input
                    min={0}
                    onChange={(event) => onAdultIskKfCapitalChange(index, event.target.value)}
                    step={10000}
                    type="number"
                    value={String(capital)}
                  />
                  <small>{t("editor.iskKfCapitalHelp")}</small>
                </label>
              ))}
              <NumberInput
                field="otherCapitalExpensesSek"
                helpKey="editor.otherCapitalExpensesHelp"
                labelKey="editor.otherCapitalExpenses"
                onChange={onNumberChange}
                step={1000}
                value={scenario.otherCapitalExpensesSek}
              />
            </div>
          </fieldset>

          <fieldset className="advanced-group">
            <legend>{t("editor.groupInvestments")}</legend>
            <p className="field-help">{t("editor.groupInvestmentsHelp")}</p>
            <div className="input-grid">
              <NumberInput
                field="qualifiedInvestmentSek"
                helpKey="editor.investmentHelp"
                labelKey="editor.investment"
                onChange={onNumberChange}
                step={10000}
                value={scenario.qualifiedInvestmentSek}
              />
              <NumberInput
                field="availableInvestableCapitalSek"
                helpKey="editor.availableCapitalHelp"
                labelKey="editor.availableCapital"
                onChange={onNumberChange}
                step={10000}
                value={scenario.availableInvestableCapitalSek}
              />
            </div>
          </fieldset>
        </div>
      </details>
    </div>
  );
}

function NumberInput({
  field,
  helpKey,
  labelKey,
  onChange,
  step,
  value
}: {
  field: NumericScenarioField;
  helpKey?: TranslationKey;
  labelKey: TranslationKey;
  onChange: (field: NumericScenarioField, value: string) => void;
  step: number | string;
  value: unknown;
}) {
  const { t } = useI18n();

  return (
    <label>
      <span>{t(labelKey)}</span>
      <input
        min={0}
        onChange={(event) => onChange(field, event.target.value)}
        step={step}
        type="number"
        value={String(value)}
      />
      {helpKey ? <small>{t(helpKey)}</small> : null}
    </label>
  );
}

function ScenarioPanel({
  editor,
  onOpenAudit,
  result,
  titleKey
}: {
  editor: ReactNode;
  onOpenAudit: (reduction: ReductionResult) => void;
  result: CalculationResult;
  titleKey: TranslationKey;
}) {
  const { formatCurrency, t } = useI18n();
  const reductionSummaryAudit = buildReductionSummaryAuditResult(result);
  const taxCapacityAudit = buildTaxCapacityAuditResult(result);
  const openTaxPoolComponent = (component: TaxPoolComponent) => {
    onOpenAudit(buildTaxPoolComponentAuditResult(result, component));
  };
  const openReductionSummary = () => onOpenAudit(reductionSummaryAudit);

  return (
    <article className="scenario-panel">
      <div className="scenario-heading">
        <div>
          <p className="panel-label">{t(titleKey)}</p>
          <h2>{t(result.scenario.labelKey)}</h2>
        </div>
        <div className="scenario-total" data-testid="total-amount">
          <span>{t("scenario.totalUsable")}</span>
          <button
            aria-label={`${t("audit.open")} ${t("scenario.totalUsable")}`}
            className="scenario-total-button"
            data-rule-id="allReductions"
            data-testid="amount-total"
            onClick={openReductionSummary}
            type="button"
          >
            <strong>{formatCurrency(result.totalUsableReduction.toString())}</strong>
          </button>
        </div>
      </div>

      <ResultDrivers result={result} onOpenAudit={onOpenAudit} />

      {editor}

      {result.totalUnusedReduction.greaterThan(0) ? (
        <p className="capacity-warning">{t("warning.reductionOrder.insufficientTaxCapacity")}</p>
      ) : (
        <p className="capacity-ok">{t("scenario.noUnused")}</p>
      )}

      <section
        aria-labelledby={`${result.scenario.id}-reduction-summary-title`}
        className="reduction-summary"
      >
        <div className="summary-heading">
          <div>
            <p className="card-kicker">{t("scenario.totalUsable")}</p>
            <h3 id={`${result.scenario.id}-reduction-summary-title`}>
              {t("summary.reductionsTitle")}
            </h3>
          </div>
          <dl className="summary-totals">
            <SummaryTotalRow
              amount={result.totalGeneratedReduction.toString()}
              labelKey="summary.generated"
              onOpen={openReductionSummary}
              ruleId="allReductions"
              testId="amount-before-capacity"
            />
            <SummaryTotalRow
              amount={result.totalUsableReduction.toString()}
              labelKey="summary.usable"
              onOpen={openReductionSummary}
              ruleId="allReductions"
              testId="amount-total-summary"
            />
            <SummaryTotalRow
              amount={result.totalUnusedReduction.toString()}
              labelKey="summary.unused"
              onOpen={openReductionSummary}
              ruleId="allReductions"
              testId="amount-unused"
            />
          </dl>
        </div>

        <div className="support-list">
          {result.reductions.map((reduction) => {
            const whyKey = reductionWhyKeys[reduction.ruleId] ?? "scenario.totalUsable";
            const explanationKey = reduction.lockedReasonKey ?? whyKey;

            return (
              <div className="support-row" key={reduction.ruleId}>
                <div>
                  <p className="card-kicker">{t(reduction.labelKey)}</p>
                  <p>{t(explanationKey)}</p>
                  {reduction.unlockHintKey ? (
                    <p className="support-hint">{t(reduction.unlockHintKey)}</p>
                  ) : null}
                </div>
                <button
                  aria-label={`${t("audit.open")} ${t(reduction.labelKey)}`}
                  className="support-amount"
                  data-rule-id={reduction.ruleId}
                  data-testid={`amount-${getAmountTestId(reduction.ruleId)}`}
                  onClick={() => onOpenAudit(reduction)}
                  type="button"
                >
                  {formatCurrency(reduction.usableAmount.toString())}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <section aria-labelledby={`${result.scenario.id}-tax-capacity-title`} className="tax-capacity-panel">
        <div className="tax-capacity-header">
          <div>
            <p className="card-kicker">{t("taxCapacity.kicker")}</p>
            <h3 id={`${result.scenario.id}-tax-capacity-title`}>{t("taxCapacity.label")}</h3>
          </div>
          <button
            aria-label={`${t("audit.open")} ${t("taxCapacity.label")}`}
            className="tax-capacity-amount"
            data-rule-id="taxCapacity"
            data-testid="amount-tax-capacity"
            onClick={() => onOpenAudit(taxCapacityAudit)}
            type="button"
          >
            {formatCurrency(result.taxPool.totalReducibleTax.toString())}
          </button>
        </div>
        <dl className="tax-capacity-list">
          <TaxCapacityRow
            amount={result.taxPool.municipalIncomeTax.toString()}
            component="municipalIncomeTax"
            labelKey="taxCapacity.municipalIncomeTax"
            onOpen={openTaxPoolComponent}
          />
          <TaxCapacityRow
            amount={result.taxPool.stateIncomeTax.toString()}
            component="stateIncomeTax"
            labelKey="taxCapacity.stateIncomeTax"
            onOpen={openTaxPoolComponent}
          />
          <TaxCapacityRow
            amount={result.taxPool.propertyFee.toString()}
            component="propertyFee"
            labelKey="taxCapacity.propertyFee"
            onOpen={openTaxPoolComponent}
          />
          <TaxCapacityRow
            amount={result.taxPool.publicServiceFee.toString()}
            component="publicServiceFee"
            labelKey="taxCapacity.publicServiceFeeExcluded"
            onOpen={openTaxPoolComponent}
          />
        </dl>
      </section>
    </article>
  );
}

function ResultDrivers({
  onOpenAudit,
  result
}: {
  onOpenAudit: (reduction: ReductionResult) => void;
  result: CalculationResult;
}) {
  const { formatCurrency, t } = useI18n();
  const topDrivers = buildReductionDriverGroups(result)
    .filter((reduction) => reduction.usableAmount.greaterThan(0))
    .sort((first, second) => second.usableAmount.comparedTo(first.usableAmount))
    .slice(0, 3);

  return (
    <section aria-labelledby={`${result.scenario.id}-drivers-title`} className="result-drivers">
      <div>
        <p className="card-kicker">{t("drivers.kicker")}</p>
        <h3 id={`${result.scenario.id}-drivers-title`}>{t("drivers.title")}</h3>
      </div>
      {topDrivers.length > 0 ? (
        <div className="driver-list">
          {topDrivers.map((reduction) => (
            <button
              aria-label={`${t("audit.open")} ${t(reduction.labelKey)}`}
              className="driver-item"
              data-rule-id={reduction.ruleId}
              key={reduction.ruleId}
              onClick={() => onOpenAudit(reduction)}
              type="button"
            >
              <span>{t(reduction.labelKey)}</span>
              <strong>{formatCurrency(reduction.usableAmount.toString())}</strong>
            </button>
          ))}
        </div>
      ) : (
        <p>{t("drivers.none")}</p>
      )}
    </section>
  );
}

function SummaryTotalRow({
  amount,
  labelKey,
  onOpen,
  ruleId,
  testId
}: {
  amount: string;
  labelKey: TranslationKey;
  onOpen: () => void;
  ruleId: string;
  testId: string;
}) {
  const { formatCurrency, t } = useI18n();

  return (
    <div>
      <dt>{t(labelKey)}</dt>
      <dd>
        <button
          aria-label={`${t("audit.open")} ${t("summary.reductionsTitle")} ${t(labelKey)}`}
          className="summary-total-button"
          data-rule-id={ruleId}
          data-testid={testId}
          onClick={onOpen}
          type="button"
        >
          {formatCurrency(amount)}
        </button>
      </dd>
    </div>
  );
}

function TaxCapacityRow({
  amount,
  component,
  labelKey,
  onOpen
}: {
  amount: string;
  component: TaxPoolComponent;
  labelKey: TranslationKey;
  onOpen: (component: TaxPoolComponent) => void;
}) {
  const { formatCurrency, t } = useI18n();

  return (
    <div>
      <dt>{t(labelKey)}</dt>
      <dd>
        <button
          aria-label={`${t("audit.open")} ${t(labelKey)}`}
          className="tax-capacity-row-button"
          data-rule-id={component}
          data-testid={`amount-${component}`}
          onClick={() => onOpen(component)}
          type="button"
        >
          {formatCurrency(amount)}
        </button>
      </dd>
    </div>
  );
}

function getAdultMonthlyIncomes(scenario: ScenarioInput) {
  if (scenario.adultMonthlyIncomesSek?.length === scenario.adults) {
    return scenario.adultMonthlyIncomesSek.map((income) => Number(income));
  }

  return Array.from({ length: scenario.adults }, () =>
    Number(scenario.monthlyEmploymentIncomeSek ?? 0)
  );
}

function getAdultIskKfCapital(scenario: ScenarioInput) {
  if (scenario.adultIskKfCapitalSek?.length === scenario.adults) {
    return scenario.adultIskKfCapitalSek.map((capital) => Number(capital));
  }

  const householdCapital = Number(scenario.iskKfCapitalSek ?? 0);
  const evenShare = householdCapital / scenario.adults;

  return Array.from({ length: scenario.adults }, () => evenShare);
}

function formatMonthlyIncome(
  incomes: number[],
  formatCurrency: (value: number | string) => string,
  periodText: string
) {
  return incomes.map((income) => `${formatCurrency(income)} ${periodText}`).join(" + ");
}

function getPresetDriverKey(id: string) {
  const presetDriverKeys: Record<string, TranslationKey> = {
    custom: "presetDriver.custom",
    "max-deductions": "presetDriver.maxDeductions",
    "median-swede": "presetDriver.medianSwede",
    "teacher-villa": "presetDriver.teacherVilla",
    "unemployed-rental": "presetDriver.unemployedRental"
  };

  return presetDriverKeys[id] ?? "presetDriver.custom";
}

function getPresetTestId(id: string) {
  const presetTestIds: Record<string, string> = {
    custom: "own",
    "max-deductions": "maxed",
    "median-swede": "median",
    "teacher-villa": "teacher-villa",
    "unemployed-rental": "unemployed-rental"
  };

  return presetTestIds[id] ?? id;
}

function getAmountTestId(ruleId: string) {
  const amountTestIds: Record<string, string> = {
    capitalDeficit: "interest",
    greenTech: "greentech",
    investor: "investor",
    rotRut: "rotrut"
  };

  return amountTestIds[ruleId] ?? ruleId;
}
