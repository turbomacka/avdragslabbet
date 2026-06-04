export type ReferenceCaptureInput = string | number | boolean | readonly string[];

export type ReferenceCaptureCase = {
  id: string;
  description: string;
  inputs: Record<string, ReferenceCaptureInput>;
  expected: null;
  captureDate: null;
};

export type ReferenceCaptureGroup = {
  id: string;
  title: string;
  sourceUrls: readonly string[];
  minimumCases: number;
  cases: readonly ReferenceCaptureCase[];
};

const taxCalculatorUrl = "https://www7.skatteverket.se/portal/rakna-ut-skatt";
const rotRutCalculatorUrl = "https://www7.skatteverket.se/portal/rot-rut";
const skattereduktionerUrl =
  "https://www.skatteverket.se/privat/skatter/arbeteochinkomst/skattereduktioner.4.3810a01c150939e893f1a17e.html";

export const referenceCaptureBacklog: readonly ReferenceCaptureGroup[] = [
  {
    id: "rotRut",
    title: "ROT/RUT",
    sourceUrls: [rotRutCalculatorUrl, taxCalculatorUrl],
    minimumCases: 3,
    cases: [
      {
        id: "rotRut.single.rotUnderCap",
        description: "Single adult, owned home, ROT below personal cap.",
        inputs: {
          adults: 1,
          housing: "owned home",
          rotLabourCostSek: 100000,
          rutLabourCostSek: 0,
          taxCapacity: "sufficient"
        },
        expected: null,
        captureDate: null
      },
      {
        id: "rotRut.single.combinedCap",
        description: "Single adult, owned home, ROT and RUT with combined cap pressure.",
        inputs: {
          adults: 1,
          housing: "owned home",
          rotLabourCostSek: 200000,
          rutLabourCostSek: 100000,
          taxCapacity: "sufficient"
        },
        expected: null,
        captureDate: null
      },
      {
        id: "rotRut.twoAdults.fullCombinedCap",
        description: "Two adults, owned home, both adults can use the combined cap.",
        inputs: {
          adults: 2,
          housing: "owned home",
          rotLabourCostSek: 400000,
          rutLabourCostSek: 300000,
          taxCapacity: "sufficient"
        },
        expected: null,
        captureDate: null
      }
    ]
  },
  {
    id: "greenTech",
    title: "Green technology",
    sourceUrls: [taxCalculatorUrl],
    minimumCases: 3,
    cases: [
      {
        id: "greenTech.single.solar",
        description: "Single adult, owned home, solar installation.",
        inputs: {
          adults: 1,
          housing: "owned home",
          solarCostSek: 100000,
          batteryCostSek: 0,
          chargingPointCostSek: 0
        },
        expected: null,
        captureDate: null
      },
      {
        id: "greenTech.single.batteryExistingSolar",
        description: "Single adult, owned home, battery installation with existing solar.",
        inputs: {
          adults: 1,
          housing: "owned home",
          existingSolar: true,
          solarCostSek: 0,
          batteryCostSek: 100000,
          chargingPointCostSek: 0
        },
        expected: null,
        captureDate: null
      },
      {
        id: "greenTech.twoAdults.chargingPoint",
        description: "Two adults, owned home, charging point installation.",
        inputs: {
          adults: 2,
          housing: "owned home",
          solarCostSek: 0,
          batteryCostSek: 0,
          chargingPointCostSek: 200000
        },
        expected: null,
        captureDate: null
      }
    ]
  },
  {
    id: "investeraravdrag",
    title: "Investor deduction",
    sourceUrls: [
      "https://www.skatteverket.se/privat/skatter/vardepapper/investeraravdrag.4.10cbb69314111c2d94ba38b.html",
      "https://www.skatteverket.se/privat/skatter/vardepapper/deklareraaktierochovrigavardepapper/kvittningochkvotering.4.7be5268414bea0646945a21.html"
    ],
    minimumCases: 3,
    cases: [
      {
        id: "investeraravdrag.low",
        description: "Qualified investment below personal ceiling.",
        inputs: {
          qualifiedInvestmentSek: 50000,
          availableCapitalSek: 50000
        },
        expected: null,
        captureDate: null
      },
      {
        id: "investeraravdrag.medium",
        description: "Qualified investment in common mid-range.",
        inputs: {
          qualifiedInvestmentSek: 100000,
          availableCapitalSek: 100000
        },
        expected: null,
        captureDate: null
      },
      {
        id: "investeraravdrag.ceiling",
        description: "Qualified investment at maximum acquisition amount per person.",
        inputs: {
          qualifiedInvestmentSek: 1300000,
          availableCapitalSek: 1300000
        },
        expected: null,
        captureDate: null
      },
      {
        id: "investeraravdrag.withCapitalDeficit",
        description: "Investor deduction combined with capital deficit above breakpoint.",
        inputs: {
          qualifiedInvestmentSek: 100000,
          availableCapitalSek: 100000,
          capitalDeficitSek: 150000
        },
        expected: null,
        captureDate: null
      }
    ]
  },
  {
    id: "ranteAvdrag",
    title: "Interest deduction and capital deficit",
    sourceUrls: [taxCalculatorUrl],
    minimumCases: 3,
    cases: [
      {
        id: "ranteAvdrag.deficitBelowBreakpoint",
        description: "Personal capital deficit below 100,000 SEK.",
        inputs: {
          mortgageInterestSek: 50000,
          otherCapitalExpensesSek: 0,
          capitalIncomeSek: 0
        },
        expected: null,
        captureDate: null
      },
      {
        id: "ranteAvdrag.deficitAtBreakpoint",
        description: "Personal capital deficit exactly at 100,000 SEK.",
        inputs: {
          mortgageInterestSek: 100000,
          otherCapitalExpensesSek: 0,
          capitalIncomeSek: 0
        },
        expected: null,
        captureDate: null
      },
      {
        id: "ranteAvdrag.deficitAboveBreakpoint",
        description: "Personal capital deficit above 100,000 SEK.",
        inputs: {
          mortgageInterestSek: 150000,
          otherCapitalExpensesSek: 0,
          capitalIncomeSek: 0
        },
        expected: null,
        captureDate: null
      },
      {
        id: "ranteAvdrag.capitalIncomeOffset",
        description: "Capital income offsets mortgage interest before the deficit reduction.",
        inputs: {
          mortgageInterestSek: 150000,
          otherCapitalExpensesSek: 0,
          capitalIncomeSek: 80000
        },
        expected: null,
        captureDate: null
      }
    ]
  },
  {
    id: "grundavdrag",
    title: "Basic deduction",
    sourceUrls: [
      "https://www.skatteverket.se/privat/skatter/arbeteochinkomst/askattsedelochskattetabeller/grundavdrag.4.6d02084411db6e252fe80009078.html"
    ],
    minimumCases: 3,
    cases: [
      {
        id: "grundavdrag.under66.low",
        description: "Under 66, low earned income.",
        inputs: {
          age: 35,
          faststalldForvarvsinkomstSek: 120000
        },
        expected: null,
        captureDate: null
      },
      {
        id: "grundavdrag.under66.medium",
        description: "Under 66, common earned income.",
        inputs: {
          age: 35,
          faststalldForvarvsinkomstSek: 324000
        },
        expected: null,
        captureDate: null
      },
      {
        id: "grundavdrag.over66.low",
        description: "Over 66, low earned income.",
        inputs: {
          age: 67,
          faststalldForvarvsinkomstSek: 200000
        },
        expected: null,
        captureDate: null
      },
      {
        id: "grundavdrag.over66.medium",
        description: "Over 66, common earned income.",
        inputs: {
          age: 67,
          faststalldForvarvsinkomstSek: 390000
        },
        expected: null,
        captureDate: null
      }
    ]
  },
  {
    id: "jobbskatteavdrag",
    title: "Job tax credit",
    sourceUrls: [taxCalculatorUrl],
    minimumCases: 3,
    cases: [
      {
        id: "jobbskatteavdrag.salary25000",
        description: "Age 35, Stockholm, monthly salary 25,000 SEK.",
        inputs: {
          monthlySalarySek: 25000,
          age: 35,
          municipality: "Stockholm",
          churchFee: false,
          otherIncomeOrDeductions: "none"
        },
        expected: null,
        captureDate: null
      },
      {
        id: "jobbskatteavdrag.salary40000",
        description: "Age 35, Stockholm, monthly salary 40,000 SEK.",
        inputs: {
          monthlySalarySek: 40000,
          age: 35,
          municipality: "Stockholm",
          churchFee: false,
          otherIncomeOrDeductions: "none"
        },
        expected: null,
        captureDate: null
      },
      {
        id: "jobbskatteavdrag.salary55000",
        description: "Age 35, Stockholm, monthly salary 55,000 SEK.",
        inputs: {
          monthlySalarySek: 55000,
          age: 35,
          municipality: "Stockholm",
          churchFee: false,
          otherIncomeOrDeductions: "none"
        },
        expected: null,
        captureDate: null
      },
      {
        id: "jobbskatteavdrag.age67Salary25000",
        description: "Age 67, Stockholm, monthly salary 25,000 SEK.",
        inputs: {
          monthlySalarySek: 25000,
          age: 67,
          municipality: "Stockholm",
          churchFee: false,
          otherIncomeOrDeductions: "none"
        },
        expected: null,
        captureDate: null
      }
    ]
  },
  {
    id: "forvarvsinkomstAvdrag",
    title: "Earned-income reduction",
    sourceUrls: [taxCalculatorUrl, skattereduktionerUrl],
    minimumCases: 3,
    cases: [
      {
        id: "forvarvsinkomstAvdrag.threshold",
        description: "Taxable earned income at lower threshold.",
        inputs: {
          beskattningsbarForvarvsinkomstSek: 40000
        },
        expected: null,
        captureDate: null
      },
      {
        id: "forvarvsinkomstAvdrag.mid",
        description: "Taxable earned income in phase-in range.",
        inputs: {
          beskattningsbarForvarvsinkomstSek: 200000
        },
        expected: null,
        captureDate: null
      },
      {
        id: "forvarvsinkomstAvdrag.max",
        description: "Taxable earned income above full reduction threshold.",
        inputs: {
          beskattningsbarForvarvsinkomstSek: 400000
        },
        expected: null,
        captureDate: null
      }
    ]
  },
  {
    id: "regionalSkattereduktion",
    title: "Regional tax reduction",
    sourceUrls: [taxCalculatorUrl, skattereduktionerUrl],
    minimumCases: 3,
    cases: [
      {
        id: "regionalSkattereduktion.kirunaOneAdult",
        description: "Kiruna, one adult, sufficient municipal tax.",
        inputs: {
          municipality: "Kiruna",
          adults: 1,
          municipalTaxCapacity: "sufficient"
        },
        expected: null,
        captureDate: null
      },
      {
        id: "regionalSkattereduktion.stockholmControl",
        description: "Stockholm control case with otherwise matching inputs.",
        inputs: {
          municipality: "Stockholm",
          adults: 1,
          municipalTaxCapacity: "sufficient"
        },
        expected: null,
        captureDate: null
      },
      {
        id: "regionalSkattereduktion.kirunaTwoAdults",
        description: "Kiruna, two adults, sufficient municipal tax for both.",
        inputs: {
          municipality: "Kiruna",
          adults: 2,
          municipalTaxCapacity: "sufficient"
        },
        expected: null,
        captureDate: null
      }
    ]
  },
  {
    id: "fastighetsavgift",
    title: "Municipal property fee",
    sourceUrls: [
      "https://skatteverket.se/foretag/skatterochavdrag/beloppochprocent/2026.106.1522bf3f19aea8075ba3294.html",
      "https://www.skatteverket.se/privat/fastigheterochbostad/fastighetsavgiftochfastighetsskatt.4.69ef368911e1304a625800013531.html"
    ],
    minimumCases: 3,
    cases: [
      {
        id: "fastighetsavgift.smallHouseBelowCap",
        description: "Small house below the annual maximum fee.",
        inputs: {
          propertyType: "small house",
          assessedValueSek: 1000000
        },
        expected: null,
        captureDate: null
      },
      {
        id: "fastighetsavgift.smallHouseNearCap",
        description: "Small house near cap threshold to verify rounding/cap behavior.",
        inputs: {
          propertyType: "small house",
          assessedValueSek: 1390000
        },
        expected: null,
        captureDate: null
      },
      {
        id: "fastighetsavgift.smallHouseAtCap",
        description: "Small house above the annual maximum fee.",
        inputs: {
          propertyType: "small house",
          assessedValueSek: 2000000
        },
        expected: null,
        captureDate: null
      }
    ]
  },
  {
    id: "calculateScenario",
    title: "Complete scenario",
    sourceUrls: [taxCalculatorUrl],
    minimumCases: 3,
    cases: [
      {
        id: "calculateScenario.singleMedianRental",
        description: "Single adult, Stockholm, rental, no ownership or capital reductions.",
        inputs: {
          adults: 1,
          municipality: "Stockholm",
          monthlySalarySek: 35700,
          housing: "rental",
          mortgageInterestSek: 0,
          rotLabourCostSek: 0,
          rutLabourCostSek: 0,
          greenTechnologyCosts: "none",
          qualifiedInvestmentSek: 0
        },
        expected: null,
        captureDate: null
      },
      {
        id: "calculateScenario.twoAdultsGoteborgHouse",
        description: "Two adults, Gothenburg, house, mortgage interest, ROT/RUT and solar.",
        inputs: {
          adults: 2,
          municipality: "Goteborg",
          monthlySalaryPerAdultSek: 42100,
          housing: "house",
          mortgageInterestHouseholdSek: 120000,
          rotLabourCostSek: 80000,
          rutLabourCostSek: 20000,
          solarCostSek: 120000
        },
        expected: null,
        captureDate: null
      },
      {
        id: "calculateScenario.kirunaHighIncomeCapitalDeficit",
        description: "Single adult, Kiruna, high salary and capital deficit above breakpoint.",
        inputs: {
          adults: 1,
          municipality: "Kiruna",
          monthlySalarySek: 80000,
          capitalDeficitSek: 150000,
          rotLabourCostSek: 0,
          rutLabourCostSek: 0,
          greenTechnologyCosts: "none"
        },
        expected: null,
        captureDate: null
      }
    ]
  }
];
