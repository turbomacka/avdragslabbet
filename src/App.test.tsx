import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { App } from "./App";
import { getMaxDeductionsMonthlyIncomeSek } from "./data/scenarioPresets";
import { LanguageProvider } from "./i18n/LanguageProvider";
import type { SupportedLanguageCode } from "./i18n/types";

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

let container: HTMLDivElement | null = null;
let root: Root | null = null;

afterEach(() => {
  if (root) {
    act(() => {
      root?.unmount();
    });
  }

  container?.remove();
  container = null;
  root = null;
});

describe("App", () => {
  it("renders the simplified example browser and the full municipality dropdown", () => {
    renderApp();

    expect(container?.textContent).toContain("Testa avdrag själv");
    expect(container?.textContent).toContain("Välj exempel eller egen situation");
    expect(container?.textContent).toContain("Egen situation");
    expect(container?.textContent).toContain("Mediansvensken");
    expect(container?.textContent).toContain("Arbetslös i hyresrätt");
    expect(container?.textContent).toContain("Maxade avdrag");
    expect(container?.textContent).toContain("Kort sagt");
    expect(container?.querySelectorAll(".preset-card")).toHaveLength(5);
    expect(container?.querySelectorAll(".scenario-panel")).toHaveLength(1);
    expect(container?.querySelector(".difference-strip")).toBeNull();

    const municipalitySelect = Array.from(
      container?.querySelectorAll("select") ?? []
    ).find((select) => select.options.length === 290);

    expect(municipalitySelect).toBeDefined();
    expect(
      Array.from(municipalitySelect?.options ?? []).map((option) => option.value)
    ).toEqual(expect.arrayContaining(["stockholm", "tranas", "habo-uppsala"]));
  });

  it("lets the custom household switch to two separate adult incomes", () => {
    renderApp();

    const twoAdultsButton = Array.from(container?.querySelectorAll("button") ?? []).find(
      (button) => button.textContent === "2 vuxna"
    );

    expect(twoAdultsButton).toBeDefined();
    act(() => {
      twoAdultsButton?.click();
    });

    expect(container?.textContent).toContain("Inkomst vuxen 1");
    expect(container?.textContent).toContain("Inkomst vuxen 2");
    expect(container?.textContent).toContain("Kapital på ISK/KF vuxen 1");
    expect(container?.textContent).toContain("Kapital på ISK/KF vuxen 2");
  });

  it("loads a selected preset into the editable situation", () => {
    renderApp();

    const unemployedButton = Array.from(container?.querySelectorAll("button") ?? []).find(
      (button) => button.textContent?.includes("Arbetslös i hyresrätt")
    );

    expect(unemployedButton).toBeDefined();

    act(() => {
      unemployedButton?.click();
    });

    const incomeInputs = Array.from(
      container?.querySelectorAll<HTMLInputElement>("input[type='number']") ?? []
    );

    expect(incomeInputs[0]?.value).toBe("0");
  });

  it("shows the calculated lowest income for the max deductions example", () => {
    renderApp();

    const maxButton = Array.from(container?.querySelectorAll("button") ?? []).find(
      (button) => button.textContent?.includes("Maxade avdrag")
    );

    expect(maxButton).toBeDefined();
    act(() => {
      maxButton?.click();
    });

    const incomeInputs = Array.from(
      container?.querySelectorAll<HTMLInputElement>("input[type='number']") ?? []
    );
    const monthlyIncome = String(getMaxDeductionsMonthlyIncomeSek());

    expect(container?.textContent).toContain("Inkomst vuxen 1");
    expect(container?.textContent).toContain("Inkomst vuxen 2");
    expect(incomeInputs[0]?.value).toBe(monthlyIncome);
    expect(incomeInputs[1]?.value).toBe(monthlyIncome);
  });

  it("summarizes every modeled reduction and opens the total audit trail", () => {
    renderApp();

    expect(container?.textContent).toContain("Totalbelopp");
    expect(container?.textContent).toContain("Vad ingår i totalbeloppet");
    expect(container?.textContent).toContain("Det driver totalbeloppet");
    expect(container?.textContent).toContain("Arbete och inkomst");
    expect(container?.textContent).toContain("ROT-arbetskostnad före avdrag");
    expect(container?.textContent).toContain("RUT-arbetskostnad före avdrag");
    expect(container?.textContent).toContain("Ta inte med material, resor eller själva avdragsbeloppet.");
    expect(container?.textContent).toContain("Beräknat före skatteutrymme");
    expect(container?.textContent).toContain("Outnyttjat belopp");
    expect(container?.textContent).toContain("Allmän pensionsavgift");
    expect(container?.textContent).toContain("Jobbskatteavdrag");
    expect(container?.textContent).toContain("Förvärvsinkomst");
    expect(container?.textContent).toContain("Regional reduktion");
    expect(container?.textContent).toContain("Ränteavdrag");
    expect(container?.textContent).toContain("ROT/RUT");
    expect(container?.textContent).toContain("Grön teknik");
    expect(container?.textContent).toContain("Investeraravdrag");
    expect(container?.textContent).toContain("Boende och lån");
    expect(container?.textContent).toContain("Tjänster i hemmet");
    expect(container?.textContent).toContain("Företagsinvesteringar");
    expect(container?.textContent).toContain("Kapital på ISK eller KF");
    expect(container?.textContent).toContain("Fyll i kostnader för installationer som påbörjas, slutförs och betalas under inkomståret.");
    expect(container?.textContent).toContain("Markera bara om solceller redan finns och du fyller i batterikostnad.");
    expect(container?.textContent).toContain("Vanligt fondsparande, ISK/KF och aktier på depå räknas inte här.");

    const workDriverButton = Array.from(container?.querySelectorAll("button") ?? []).find(
      (button) => button.textContent?.includes("Arbete och inkomst")
    );

    expect(workDriverButton).toBeDefined();
    act(() => {
      workDriverButton?.click();
    });

    expect(container?.textContent).toContain("driver.workIncome");
    expect(container?.textContent).toContain("jobTaxCredit");

    const totalAuditButton = Array.from(container?.querySelectorAll("button") ?? []).find(
      (button) =>
        button.getAttribute("aria-label") === "Visa beräkning Totalbelopp"
    );

    expect(totalAuditButton).toBeDefined();
    act(() => {
      totalAuditButton?.click();
    });

    expect(container?.textContent).toContain("allReductions");
    expect(container?.textContent).toContain("behålla självt istället för att det går till det allmänna");
    expect(container?.querySelector("details.audit-technical-details")?.hasAttribute("open")).toBe(
      false
    );
    expect(container?.textContent).toContain("totalGeneratedReduction");
    expect(container?.textContent).toContain("totalUnusedReduction");
  });

  it("renders assumptions, primary sources, and omitted mechanisms", () => {
    renderApp();

    const assumptionsButton = Array.from(
      container?.querySelectorAll("button") ?? []
    ).find((button) => button.textContent === "Antaganden");

    expect(assumptionsButton).toBeDefined();
    act(() => {
      assumptionsButton?.click();
    });

    expect(container?.textContent).toContain("Verifierade primärkällor");
    expect(container?.textContent).toContain("Avgränsningar i den här versionen");
    expect(container?.textContent).toContain("Fler avdrag och stöd finns");
    expect(container?.textContent).toContain("Modellen är avgränsad");
    expect(container?.textContent).not.toContain("MVP");
    expect(container?.textContent).toContain("SCB: kommunala skattesatser 2026");
    expect(container?.textContent).toContain("3:12-regler för fåmansföretag");
    expect(container?.textContent).toContain("Statlig fastighetsskatt");
    expect(container?.textContent).toContain("Reseavdrag");
    expect(container?.textContent).toContain("Sjuk- och aktivitetsersättning");
    expect(
      Array.from(container?.querySelectorAll(".source-band a") ?? []).map((link) =>
        link.getAttribute("href")
      )
    ).toEqual(expect.arrayContaining([expect.stringContaining("skatteverket.se")]));
    expect(
      Array.from(container?.querySelectorAll(".source-band a") ?? []).map((link) =>
        link.getAttribute("href")
      )
    ).toEqual(expect.arrayContaining([expect.stringContaining("scb.se")]));
    expect(
      Array.from(container?.querySelectorAll(".source-band a") ?? []).map((link) =>
        link.getAttribute("href")
      )
    ).toEqual(expect.arrayContaining([expect.stringContaining("riksdagen.se")]));
  });

  it("opens an audit trail with generated, unused, and step details", () => {
    renderApp();

    const auditButton = Array.from(container?.querySelectorAll("button") ?? []).find(
      (button) => button.getAttribute("aria-label")?.startsWith("Visa beräkning")
    );

    expect(auditButton).toBeDefined();
    act(() => {
      auditButton?.click();
    });

    expect(container?.textContent).toContain("Beräkningsunderlag");
    expect(container?.textContent).toContain("Outnyttjat belopp");
    expect(container?.textContent).toContain("Beräkningssteg");
    expect(container?.textContent).toContain("Regelversion");
    expect(container?.textContent).toContain("Steg-id");
    expect(container?.textContent).toContain("Mellanresultat");
  });

  it("makes the audit trail dialog keyboard operable", () => {
    renderApp();

    const auditButton = Array.from(container?.querySelectorAll("button") ?? []).find(
      (button) => button.getAttribute("aria-label")?.startsWith("Visa beräkning")
    );

    expect(auditButton).toBeDefined();
    auditButton?.focus();
    act(() => {
      auditButton?.click();
    });

    const dialog = container?.querySelector<HTMLElement>("[role='dialog']");
    const closeButton = container?.querySelector<HTMLButtonElement>(
      "button[aria-label='Stäng']"
    );
    const sourceLinks = Array.from(dialog?.querySelectorAll<HTMLAnchorElement>("a") ?? []);
    const lastSourceLink = sourceLinks.at(-1);

    expect(dialog).not.toBeNull();
    expect(document.activeElement).toBe(closeButton);
    expect(lastSourceLink).toBeDefined();

    lastSourceLink?.focus();
    act(() => {
      document.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, key: "Tab" }));
    });

    expect(document.activeElement).toBe(closeButton);

    act(() => {
      document.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, key: "Escape" }));
    });

    expect(container?.querySelector("[role='dialog']")).toBeNull();
    expect(document.activeElement).toBe(auditButton);
  });

  it("shows tax capacity and opens its audit trail", () => {
    renderApp();

    expect(container?.textContent).toContain("Skatt som reduktioner kan använda");
    expect(container?.textContent).toContain("Public service-avgift, utanför utrymmet");
    expect(
      Array.from(container?.querySelectorAll("button") ?? []).map((button) =>
        button.getAttribute("aria-label")
      )
    ).toEqual(
      expect.arrayContaining([
        "Visa beräkning Kommunal inkomstskatt",
        "Visa beräkning Statlig inkomstskatt",
        "Visa beräkning Kommunal fastighetsavgift",
        "Visa beräkning Public service-avgift, utanför utrymmet"
      ])
    );

    const taxCapacityAuditButton = Array.from(container?.querySelectorAll("button") ?? []).find(
      (button) =>
        button.getAttribute("aria-label") ===
        "Visa beräkning Skatt som reduktioner kan använda"
    );

    expect(taxCapacityAuditButton).toBeDefined();
    act(() => {
      taxCapacityAuditButton?.click();
    });

    expect(container?.textContent).toContain("taxCapacity");
    expect(container?.textContent).toContain("municipalIncomeTax");
    expect(container?.textContent).toContain("propertyFee");
  });

  it.each(["ar", "fa"] satisfies SupportedLanguageCode[])(
    "renders the main flow in hidden RTL locale %s",
    (language) => {
      renderApp(language);

      expect(document.documentElement.dir).toBe("rtl");
      expect(document.documentElement.lang).toBe(language);
      expect(container?.querySelector(".reduction-summary")).not.toBeNull();
      expect(container?.querySelector(".support-row")).not.toBeNull();
      expect(container?.textContent).toContain("[Needs native review] What is included in the total amount");
      expect(container?.textContent).toContain("[Needs native review] Tax available for reductions");
    }
  );
});

function renderApp(initialLanguage?: SupportedLanguageCode) {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  const providerProps = initialLanguage ? { initialLanguage } : {};

  act(() => {
    root?.render(
      <LanguageProvider {...providerProps}>
        <App />
      </LanguageProvider>
    );
  });
}
