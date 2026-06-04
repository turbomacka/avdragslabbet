import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import Decimal from "decimal.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, "..");

const INCOME_YEAR = "2026";
const SERVICE_URL = "https://www7.skatteverket.se/portal/rakna-ut-skatt";
const MUNICIPALITY_API =
  "https://www7.skatteverket.se/portal-wapi/open/skatteberakning/v1/api/skattesats";
const CALCULATION_API =
  "https://www7.skatteverket.se/portal-wapi/open/skatteberakning/fysisk/v1/public/api/rakna-ut-skatt";
const OUTPUT_PATH = resolve(
  projectRoot,
  "src/data/reference_cases/skatteverketApiScenarios2026.json"
);

const defaultApiInputs = {
  capitalIncomeSek: 0,
  greenTechnologyReductionSek: 0,
  includeRegionalReduction: false,
  interestExpensesSek: 0,
  investorDeductionSek: 0,
  propertyAssessmentValueSek: 0,
  rotReductionSek: 0,
  rutReductionSek: 0
};

const defaultAppScenario = {
  age: 35,
  annualCapitalIncomeSek: 0,
  availableInvestableCapitalSek: 0,
  batteryCostSek: 0,
  chargingPointCostSek: 0,
  existingSolar: false,
  housingType: "rental",
  labelKey: "preset.custom",
  mortgageAmountSek: 0,
  mortgageInterestRate: "0.04",
  otherCapitalExpensesSek: 0,
  propertyAssessmentValueSek: 0,
  qualifiedInvestmentSek: 0,
  rotLabourCostSek: 0,
  rutLabourCostSek: 0,
  solarCostSek: 0
};

const scenarioCases = [
  buildReferenceCase({
    id: "grundavdrag.under66.low",
    groupId: "grundavdrag",
    description: "Age 35, Stockholm, annual employment income 120,000 SEK.",
    municipalityName: "Stockholm",
    adultMonthlyIncomesSek: [10000]
  }),
  buildReferenceCase({
    id: "grundavdrag.under66.medium",
    groupId: "grundavdrag",
    description: "Age 35, Stockholm, annual employment income 324,000 SEK.",
    municipalityName: "Stockholm",
    adultMonthlyIncomesSek: [27000]
  }),
  buildReferenceCase({
    id: "grundavdrag.over66.low",
    groupId: "grundavdrag",
    description: "Age 67, Stockholm, annual employment income 204,000 SEK.",
    municipalityName: "Stockholm",
    adultMonthlyIncomesSek: [17000],
    age: 67,
    birthYear: 1959
  }),
  buildReferenceCase({
    id: "grundavdrag.over66.medium",
    groupId: "grundavdrag",
    description: "Age 67, Stockholm, annual employment income 390,000 SEK.",
    municipalityName: "Stockholm",
    adultMonthlyIncomesSek: [32500],
    age: 67,
    birthYear: 1959
  }),
  buildReferenceCase({
    id: "jobbskatteavdrag.salary25000",
    groupId: "jobbskatteavdrag",
    description: "Age 35, Stockholm, monthly salary 25,000 SEK.",
    municipalityName: "Stockholm",
    adultMonthlyIncomesSek: [25000]
  }),
  {
    id: "calculateScenario.singleStockholmSalary40000",
    groupId: "calculateScenario",
    description: "Single adult, Stockholm, 40,000 SEK monthly salary, no other modelled deductions.",
    municipalityName: "Stockholm",
    birthYear: 1991,
    appScenario: {
      adults: 1,
      adultMonthlyIncomesSek: [40000],
      age: 35,
      annualCapitalIncomeSek: 0,
      availableInvestableCapitalSek: 0,
      batteryCostSek: 0,
      chargingPointCostSek: 0,
      existingSolar: false,
      housingType: "rental",
      id: "skv-single-stockholm-40000",
      labelKey: "preset.custom",
      mortgageAmountSek: 0,
      mortgageInterestRate: "0.04",
      municipalityId: "stockholm",
      otherCapitalExpensesSek: 0,
      propertyAssessmentValueSek: 0,
      qualifiedInvestmentSek: 0,
      rotLabourCostSek: 0,
      rutLabourCostSek: 0,
      solarCostSek: 0
    },
    apiInputs: defaultApiInputs
  },
  buildReferenceCase({
    id: "jobbskatteavdrag.salary40000",
    groupId: "jobbskatteavdrag",
    description: "Age 35, Stockholm, monthly salary 40,000 SEK.",
    municipalityName: "Stockholm",
    adultMonthlyIncomesSek: [40000]
  }),
  buildReferenceCase({
    id: "jobbskatteavdrag.salary55000",
    groupId: "jobbskatteavdrag",
    description: "Age 35, Stockholm, monthly salary 55,000 SEK.",
    municipalityName: "Stockholm",
    adultMonthlyIncomesSek: [55000]
  }),
  buildReferenceCase({
    id: "jobbskatteavdrag.age67Salary25000",
    groupId: "jobbskatteavdrag",
    description: "Age 67, Stockholm, monthly salary 25,000 SEK.",
    municipalityName: "Stockholm",
    adultMonthlyIncomesSek: [25000],
    age: 67,
    birthYear: 1959
  }),
  buildReferenceCase({
    id: "forvarvsinkomstAvdrag.mid",
    groupId: "forvarvsinkomstAvdrag",
    description: "Age 35, Stockholm, earned-income reduction in phase-in range.",
    municipalityName: "Stockholm",
    adultMonthlyIncomesSek: [18000]
  }),
  buildReferenceCase({
    id: "forvarvsinkomstAvdrag.zeroBelowThreshold",
    groupId: "forvarvsinkomstAvdrag",
    description: "Age 35, Stockholm, taxable income below earned-income reduction threshold.",
    municipalityName: "Stockholm",
    adultMonthlyIncomesSek: [5000]
  }),
  buildReferenceCase({
    id: "forvarvsinkomstAvdrag.max",
    groupId: "forvarvsinkomstAvdrag",
    description: "Age 35, Stockholm, earned-income reduction above full threshold.",
    municipalityName: "Stockholm",
    adultMonthlyIncomesSek: [40000]
  }),
  buildReferenceCase({
    id: "ranteAvdrag.deficitBelowBreakpoint",
    groupId: "ranteAvdrag",
    description: "Single adult with 50,000 SEK personal capital deficit.",
    municipalityName: "Stockholm",
    adultMonthlyIncomesSek: [100000],
    appScenarioOverrides: {
      mortgageAmountSek: 1250000
    },
    apiInputOverrides: {
      interestExpensesSek: 50000
    }
  }),
  buildReferenceCase({
    id: "ranteAvdrag.deficitAtBreakpoint",
    groupId: "ranteAvdrag",
    description: "Single adult with 100,000 SEK personal capital deficit.",
    municipalityName: "Stockholm",
    adultMonthlyIncomesSek: [100000],
    appScenarioOverrides: {
      mortgageAmountSek: 2500000
    },
    apiInputOverrides: {
      interestExpensesSek: 100000
    }
  }),
  buildReferenceCase({
    id: "ranteAvdrag.deficitAboveBreakpoint",
    groupId: "ranteAvdrag",
    description: "Single adult with 150,000 SEK personal capital deficit.",
    municipalityName: "Stockholm",
    adultMonthlyIncomesSek: [100000],
    appScenarioOverrides: {
      mortgageAmountSek: 3750000
    },
    apiInputOverrides: {
      interestExpensesSek: 150000
    }
  }),
  buildReferenceCase({
    id: "ranteAvdrag.capitalIncomeOffset",
    groupId: "ranteAvdrag",
    description: "Capital income offsets mortgage interest before deficit reduction.",
    municipalityName: "Stockholm",
    adultMonthlyIncomesSek: [100000],
    appScenarioOverrides: {
      annualCapitalIncomeSek: 80000,
      mortgageAmountSek: 3750000
    },
    apiInputOverrides: {
      capitalIncomeSek: 80000,
      interestExpensesSek: 150000
    }
  }),
  buildReferenceCase({
    id: "investeraravdrag.low",
    groupId: "investeraravdrag",
    description: "Qualified investment below personal ceiling.",
    municipalityName: "Stockholm",
    adultMonthlyIncomesSek: [100000],
    appScenarioOverrides: {
      availableInvestableCapitalSek: 50000,
      qualifiedInvestmentSek: 50000
    },
    apiInputOverrides: {
      investorDeductionSek: 25000
    }
  }),
  buildReferenceCase({
    id: "investeraravdrag.medium",
    groupId: "investeraravdrag",
    description: "Qualified investment in common mid-range.",
    municipalityName: "Stockholm",
    adultMonthlyIncomesSek: [100000],
    appScenarioOverrides: {
      availableInvestableCapitalSek: 100000,
      qualifiedInvestmentSek: 100000
    },
    apiInputOverrides: {
      investorDeductionSek: 50000
    }
  }),
  buildReferenceCase({
    id: "investeraravdrag.ceiling",
    groupId: "investeraravdrag",
    description: "Qualified investment at maximum acquisition amount per person.",
    municipalityName: "Stockholm",
    adultMonthlyIncomesSek: [100000],
    appScenarioOverrides: {
      availableInvestableCapitalSek: 1300000,
      qualifiedInvestmentSek: 1300000
    },
    apiInputOverrides: {
      investorDeductionSek: 650000
    }
  }),
  buildReferenceCase({
    id: "rotRut.single.rotUnderCap",
    groupId: "rotRut",
    description: "Single adult, owned home, ROT below personal cap.",
    municipalityName: "Stockholm",
    adultMonthlyIncomesSek: [100000],
    appScenarioOverrides: {
      housingType: "house",
      rotLabourCostSek: 100000
    },
    apiInputOverrides: {
      rotReductionSek: 30000
    }
  }),
  buildReferenceCase({
    id: "rotRut.single.combinedCap",
    groupId: "rotRut",
    description: "Single adult, owned home, ROT and RUT with combined cap pressure.",
    municipalityName: "Stockholm",
    adultMonthlyIncomesSek: [100000],
    appScenarioOverrides: {
      housingType: "house",
      rotLabourCostSek: 200000,
      rutLabourCostSek: 100000
    },
    apiInputOverrides: {
      rotReductionSek: 50000,
      rutReductionSek: 25000
    }
  }),
  buildReferenceCase({
    id: "rotRut.twoAdults.fullCombinedCap",
    groupId: "rotRut",
    description: "Two adults, owned home, both adults can use the combined cap.",
    municipalityName: "Stockholm",
    adultMonthlyIncomesSek: [100000, 100000],
    appScenarioOverrides: {
      housingType: "house",
      rotLabourCostSek: 400000,
      rutLabourCostSek: 300000
    },
    apiInputOverrides: {
      rotReductionSek: 100000,
      rutReductionSek: 50000
    }
  }),
  buildReferenceCase({
    id: "greenTech.single.solar",
    groupId: "greenTech",
    description: "Single adult, owned home, solar installation.",
    municipalityName: "Stockholm",
    adultMonthlyIncomesSek: [100000],
    appScenarioOverrides: {
      housingType: "house",
      solarCostSek: 100000
    },
    apiInputOverrides: {
      greenTechnologyReductionSek: 15000
    }
  }),
  buildReferenceCase({
    id: "greenTech.single.batteryExistingSolar",
    groupId: "greenTech",
    description: "Single adult, owned home, battery installation with existing solar.",
    municipalityName: "Stockholm",
    adultMonthlyIncomesSek: [100000],
    appScenarioOverrides: {
      batteryCostSek: 100000,
      existingSolar: true,
      housingType: "house"
    },
    apiInputOverrides: {
      greenTechnologyReductionSek: 50000
    }
  }),
  buildReferenceCase({
    id: "greenTech.twoAdults.chargingPoint",
    groupId: "greenTech",
    description: "Two adults, owned home, charging point installation.",
    municipalityName: "Stockholm",
    adultMonthlyIncomesSek: [100000, 100000],
    appScenarioOverrides: {
      chargingPointCostSek: 200000,
      housingType: "house"
    },
    apiInputOverrides: {
      greenTechnologyReductionSek: 100000
    }
  }),
  buildReferenceCase({
    id: "regionalSkattereduktion.kirunaOneAdult",
    groupId: "regionalSkattereduktion",
    description: "Kiruna, one adult, sufficient municipal tax.",
    municipalityName: "Kiruna",
    adultMonthlyIncomesSek: [40000],
    apiInputOverrides: {
      includeRegionalReduction: true
    }
  }),
  buildReferenceCase({
    id: "regionalSkattereduktion.stockholmControl",
    groupId: "regionalSkattereduktion",
    description: "Stockholm control case with otherwise matching inputs.",
    municipalityName: "Stockholm",
    adultMonthlyIncomesSek: [40000]
  }),
  buildReferenceCase({
    id: "regionalSkattereduktion.kirunaTwoAdults",
    groupId: "regionalSkattereduktion",
    description: "Kiruna, two adults, sufficient municipal tax for both.",
    municipalityName: "Kiruna",
    adultMonthlyIncomesSek: [40000, 40000],
    apiInputOverrides: {
      includeRegionalReduction: true
    }
  }),
  buildReferenceCase({
    id: "fastighetsavgift.smallHouseBelowCap",
    groupId: "fastighetsavgift",
    description: "Small house below the annual maximum fee.",
    municipalityName: "Stockholm",
    adultMonthlyIncomesSek: [100000],
    appScenarioOverrides: {
      housingType: "house",
      propertyAssessmentValueSek: 500000
    },
    apiInputOverrides: {
      propertyAssessmentValueSek: 500000
    }
  }),
  buildReferenceCase({
    id: "fastighetsavgift.smallHouseNearCap",
    groupId: "fastighetsavgift",
    description: "Small house near cap threshold to verify cap behavior.",
    municipalityName: "Stockholm",
    adultMonthlyIncomesSek: [100000],
    appScenarioOverrides: {
      housingType: "house",
      propertyAssessmentValueSek: 1000000
    },
    apiInputOverrides: {
      propertyAssessmentValueSek: 1000000
    }
  }),
  buildReferenceCase({
    id: "fastighetsavgift.smallHouseAtCap",
    groupId: "fastighetsavgift",
    description: "Small house at the annual maximum fee threshold.",
    municipalityName: "Stockholm",
    adultMonthlyIncomesSek: [100000],
    appScenarioOverrides: {
      housingType: "house",
      propertyAssessmentValueSek: 1390000
    },
    apiInputOverrides: {
      propertyAssessmentValueSek: 1390000
    }
  }),
  buildReferenceCase({
    id: "calculateScenario.singleMedianRental",
    groupId: "calculateScenario",
    description: "Single adult, Stockholm, rental, no ownership or capital reductions.",
    municipalityName: "Stockholm",
    adultMonthlyIncomesSek: [35700]
  }),
  buildReferenceCase({
    id: "calculateScenario.twoAdultsGoteborgHouse",
    groupId: "calculateScenario",
    description: "Two adults, Gothenburg, house, mortgage interest, ROT/RUT and solar.",
    municipalityName: "Göteborg",
    adultMonthlyIncomesSek: [42100, 42100],
    appScenarioOverrides: {
      housingType: "house",
      mortgageAmountSek: 3000000,
      rotLabourCostSek: 80000,
      rutLabourCostSek: 20000,
      solarCostSek: 120000
    },
    apiInputOverrides: {
      greenTechnologyReductionSek: 18000,
      interestExpensesSek: 120000,
      rotReductionSek: 24000,
      rutReductionSek: 10000
    }
  }),
  buildReferenceCase({
    id: "calculateScenario.kirunaHighIncomeCapitalDeficit",
    groupId: "calculateScenario",
    description: "Single adult, Kiruna, high salary and capital deficit above breakpoint.",
    municipalityName: "Kiruna",
    adultMonthlyIncomesSek: [80000],
    appScenarioOverrides: {
      mortgageAmountSek: 3750000
    },
    apiInputOverrides: {
      includeRegionalReduction: true,
      interestExpensesSek: 150000
    }
  }),
  buildReferenceCase({
    id: "calculateScenario.stockholmHighDeductions",
    groupId: "calculateScenario",
    description:
      "Single adult, Stockholm, high salary with interest deficit, ROT/RUT and green technology.",
    municipalityName: "Stockholm",
    adultMonthlyIncomesSek: [100000],
    appScenarioOverrides: {
      housingType: "house",
      mortgageAmountSek: 3750000,
      rotLabourCostSek: 100000,
      rutLabourCostSek: 90000,
      solarCostSek: 400000
    },
    apiInputOverrides: {
      greenTechnologyReductionSek: 50000,
      interestExpensesSek: 150000,
      rotReductionSek: 30000,
      rutReductionSek: 45000
    }
  })
];

function buildReferenceCase(input) {
  const adultMonthlyIncomesSek = input.adultMonthlyIncomesSek;
  const adults = adultMonthlyIncomesSek.length;
  const age = input.age ?? 35;
  const birthYear = input.birthYear ?? 1991;
  const municipalityId = municipalityIdFromName(input.municipalityName);
  const appScenario = {
    ...defaultAppScenario,
    ...input.appScenarioOverrides,
    adultMonthlyIncomesSek,
    adults,
    age,
    id: `skv-${input.id.replace(/\./g, "-")}`,
    municipalityId
  };

  return {
    id: input.id,
    groupId: input.groupId,
    description: input.description,
    municipalityName: input.municipalityName,
    birthYear,
    appScenario,
    apiInputs: {
      ...defaultApiInputs,
      ...input.apiInputOverrides
    }
  };
}

function municipalityIdFromName(name) {
  return name
    .toLocaleLowerCase("sv-SE")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/å/g, "a")
    .replace(/ä/g, "a")
    .replace(/ö/g, "o");
}

function buildDefaultPayload() {
  return {
    allmannaAvdrag: { socialforsakringsavgifter: null },
    avdragKapital: {
      forlustAktierFondandelarMarknadsnoterade: null,
      forlustFondandelarInteMarknadsnoterade: null,
      forlustNaringsfastighetNaringsbostadsratt: null,
      forlustSmahusBostadsratt: null,
      investeraravdrag: null,
      ranteutgifter: null,
      ranteutgifterBegransad: null,
      underlagSvenskKapForsakring: null
    },
    avdragTjanst: {
      dubbelBosattning: null,
      ovrigaUtgifterBrutto: null,
      resorTillOchFranArbetetBrutto: null,
      tjansteresor: null
    },
    grunduppgifter: {
      fodelsear: null,
      inkomstar: INCOME_YEAR,
      kommunkod: null,
      prognos: true,
      skatteAvgiftssatser: {
        avgiftssatsBegravningsavgift: null,
        avgiftssatsKyrkoavgift: null,
        avgiftssatsSamfundsavgift: null,
        kommunalLandstingsSkattesats: null,
        summaKommunalskattAvgifter: null
      },
      skattesatserTyp: 1
    },
    inkomsterKapital: {
      inkomstUthyrningPrivatbostad: null,
      inkomstrantor: null,
      inkomstrantorSkatteavdrag: null,
      inkomstrantorUtanSkatteavdrag: null,
      schablonintakt: null,
      schablonintaktFond: null,
      schablonintaktIsk: null,
      vinstAktierFondandelarMarknadsnoterade: null,
      vinstFondandelarInteMarknadsnoterade: null,
      vinstNaringsfastighetNaringsbostadsratt: null,
      vinstSmahusBostadsratt: null
    },
    naringsfastigheter: {
      underlagFastighetsavgift: {
        fastighetsavgiftHalvHyreshus: null,
        fastighetsavgiftHelHyreshus: null
      },
      underlagFastighetsskatt: {
        fastighetsskattHyreshusTomt: null,
        fastighetsskattIndustri: null,
        fastighetsskattLokal: null,
        fastighetsskattVatten: null,
        fastighetsskattVind: null
      }
    },
    naringsverksamhet: {
      aktivNaringsverksamhet: {
        overskottAktivNaringsverksamhet: null,
        sjukpenningAktivNaringsverksamhet: null
      },
      allmannaAvdragDto: { allmantAvdragUnderskottNaringsverksamhet: null },
      arbetsgivareSocialaAvgifter: {
        inkomsterIngaSocialaAvgifter: null,
        kostnaderIngaSocialaAvgifter: null
      },
      avkastningsskattPensionskostnader: { underlagAvkastningsskattPension: null },
      nedsattningEgenavgifter: { regionaltNedsattningsbelopp: null },
      passivNaringsverksamhet: { overskottPassivNaringsverksamhet: null },
      rantefordelning: {
        negativRantefordelning: null,
        positivRantefordelning: null
      },
      sarskildLoneskattPensionskostnader: {
        underlagPensionskostnaderAnstallda: null,
        underlagPensionskostnaderEgen: null
      },
      skattereduktionForInvesteringarIInventarier: {
        underlagInvesteringarInventarier: null
      },
      underlagExpansionsfondsskatt: {
        minskningExpansionsfond: null,
        okningExpansionsfond: null,
        underlagAterforingExpansionsfondsskatt: null
      }
    },
    ovrigaTjansteinkomster: {
      ersattningFranVinstandelsstiftelseMmUtanPgiOchJobbskatteavdrag: null,
      hobbyinkomster: null,
      inkomsterFranFamansbolag: null,
      ovrigaInkomsterUtanPgi: null
    },
    pensionsforhallandenKarensuppgifter: {
      allmanPensionHelaAret: false,
      antalDagarKarensEnDag: null,
      antalDagarKarensFjortonDagar: null,
      antalDagarKarensNittioDagar: null,
      antalDagarKarensSextioDagar: null,
      antalDagarKarensSjuDagar: 365,
      antalDagarKarensTrettioDagar: null,
      helSjukAktivitetsersattning: false,
      manuelltUnderlagForSlfPaAktivNrvJanTillJun2019: null
    },
    skattOvrigt: {
      avrakningUtlandskSkatt: null,
      egenInbetalningSkatt: null,
      preliminarSkatt: null
    },
    smahusAgarlagenhet: {
      underlagFastighetsavgift: {
        fastighetsavgiftHalvSmahus: null,
        fastighetsavgiftHelSmahus: null,
        skrivenHelaAret: false,
        underlagSkattereduktionFastighetsavgiftHalvAvgift: null,
        underlagSkattereduktionFastighetsavgiftHelAvgift: null
      },
      underlagFastighetsskatt: { fastighetsskattSmahusTomt: null }
    },
    tjansteinkomster: {
      hittillsUnderAret: {
        allmanPensionTjanstepensionHittills: null,
        avdragenSkatt: null,
        kostnadsersattningarHittills: null,
        loneinkomsterHittills: null,
        period: { fromDate: "", tomDate: "" },
        sjukAktivitetsersattningLonHittills: null,
        sjukAktivitetsersattningPensionHittills: null,
        sjukpenningAKassaMmHittills: null
      },
      restenAvAret: {
        allmanPensionTjanstepensionResten: null,
        inkomstFrom: 1,
        kostnadsersattningarResten: null,
        loneinkomsterResten: null,
        period: { fromDate: "", tomDate: "" },
        sjukAktivitetsersattningLonResten: null,
        sjukAktivitetsersattningPensionResten: null,
        sjukpenningAKassaMmResten: null
      }
    },
    underlagSkattreduktion: {
      akassa: null,
      fackforeningsavgift: null,
      gava: null,
      installationGronTeknik: null,
      preliminarFornybarElkWh: null,
      regionalSkattereduktion: false,
      rotarbeteFaktura: null,
      rotarbeteFakturaTillagg: null,
      rotarbeteForman: null,
      rotarbeteFormanTillagg: null,
      rutarbeteFaktura: null,
      rutarbeteFakturaTillagg: null,
      rutarbeteForman: null,
      rutarbeteFormanTillagg: null
    },
    uppgifterAvlidnaSjomanUtInvandrade: {
      avlidenAr: null,
      bosattManader: 12,
      dagarFjarrfart: null,
      dagarNarfart: null,
      folkbokford: true,
      inUtvandrad: false,
      invandradManad: null,
      utvandradManad: null
    },
    utlandskForsakringAvkastningsskatt: {
      skattefrittSparandeKapf: null,
      skatteunderlagKapitalforsakring: null,
      skatteunderlagPensionsforsakring: null
    }
  };
}

async function main() {
  const capturedAt = new Date().toISOString();
  const cases = [];

  for (const referenceCase of scenarioCases) {
    const municipality = await getMunicipalityByName(referenceCase.municipalityName);
    const capturedCase = await captureReferenceCase(referenceCase, municipality);
    cases.push({
      appScenario: referenceCase.appScenario,
      capturedAt,
      captureMethod: "skatteverket-public-wapi",
      description: referenceCase.description,
      groupId: referenceCase.groupId,
      id: referenceCase.id,
      individualOutputs: capturedCase.individualOutputs,
      municipality: {
        code: municipality.kod,
        kommunalskattPercent: municipality.kommunalskatt,
        name: municipality.namn,
        regionskattPercent: municipality.lan.regionskatt
      },
      outputs: capturedCase.outputs,
      sourceUrls: [SERVICE_URL, CALCULATION_API]
    });
  }

  const output = {
    capturedAt,
    incomeYear: INCOME_YEAR,
    notes: [
      "Captured from Skatteverket's public calculation endpoint used by the Räkna ut din skatt e-service.",
      "The endpoint accepts already preliminary ROT/RUT and green technology reductions, so those cases validate tax-capacity application, not labour-cost eligibility.",
      "The endpoint validates the small-house property-fee rate up to the annual cap; above-cap behavior remains covered by unit tests against verified Skatteverket constants."
    ],
    serviceUrl: SERVICE_URL,
    apiEndpoint: CALCULATION_API,
    cases
  };

  await mkdir(dirname(OUTPUT_PATH), { recursive: true });
  await writeFile(OUTPUT_PATH, `${JSON.stringify(output, null, 2)}\n`, "utf8");
  console.log(`Captured ${cases.length} Skatteverket scenario references.`);
  console.log(`Wrote ${OUTPUT_PATH}`);
}

async function captureReferenceCase(referenceCase, municipality) {
  const adultMonthlyIncomes = referenceCase.appScenario.adultMonthlyIncomesSek;
  const adultCount = adultMonthlyIncomes.length;
  const individualOutputs = [];

  for (let adultIndex = 0; adultIndex < adultCount; adultIndex += 1) {
    const payload = buildPayload(referenceCase, municipality, adultIndex, adultCount);
    const presentationTree = await calculateWithSkatteverket(payload);
    individualOutputs.push(flattenPresentationTree(presentationTree));
  }

  return {
    individualOutputs,
    outputs: aggregateIndividualOutputs(individualOutputs)
  };
}

function buildPayload(referenceCase, municipality, adultIndex, adultCount) {
  const payload = buildDefaultPayload();
  const annualIncome = toDecimal(
    referenceCase.appScenario.adultMonthlyIncomesSek[adultIndex]
  ).times(12);
  const apiInputs = splitApiInputs(referenceCase.apiInputs, adultCount, adultIndex);

  payload.grunduppgifter.fodelsear = referenceCase.birthYear;
  payload.grunduppgifter.kommunkod = municipality.kod;
  payload.grunduppgifter.skatteAvgiftssatser.kommunalLandstingsSkattesats = round3(
    municipality.kommunalskatt + municipality.lan.regionskatt
  );
  payload.grunduppgifter.skatteAvgiftssatser.avgiftssatsBegravningsavgift =
    municipality.begravningsavgift;
  payload.tjansteinkomster.restenAvAret.loneinkomsterResten = annualIncome.toNumber();

  if (apiInputs.interestExpensesSek.greaterThan(0)) {
    payload.avdragKapital.ranteutgifter = apiInputs.interestExpensesSek.toNumber();
  }

  if (apiInputs.capitalIncomeSek.greaterThan(0)) {
    payload.inkomsterKapital.inkomstrantor = apiInputs.capitalIncomeSek.toNumber();
  }

  if (apiInputs.investorDeductionSek.greaterThan(0)) {
    payload.avdragKapital.investeraravdrag = apiInputs.investorDeductionSek.toNumber();
  }

  if (apiInputs.propertyAssessmentValueSek.greaterThan(0)) {
    payload.smahusAgarlagenhet.underlagFastighetsavgift.fastighetsavgiftHelSmahus =
      apiInputs.propertyAssessmentValueSek.toNumber();
    payload.smahusAgarlagenhet.underlagFastighetsavgift.skrivenHelaAret = true;
  }

  if (apiInputs.rotReductionSek.greaterThan(0)) {
    payload.underlagSkattreduktion.rotarbeteFaktura = apiInputs.rotReductionSek.toNumber();
  }

  if (apiInputs.rutReductionSek.greaterThan(0)) {
    payload.underlagSkattreduktion.rutarbeteFaktura = apiInputs.rutReductionSek.toNumber();
  }

  if (apiInputs.greenTechnologyReductionSek.greaterThan(0)) {
    payload.underlagSkattreduktion.installationGronTeknik =
      apiInputs.greenTechnologyReductionSek.toNumber();
  }

  if (referenceCase.apiInputs.includeRegionalReduction) {
    payload.underlagSkattreduktion.regionalSkattereduktion = true;
  }

  return payload;
}

function splitApiInputs(apiInputs, adultCount, adultIndex) {
  return {
    capitalIncomeSek: splitEqual(apiInputs.capitalIncomeSek, adultCount, adultIndex),
    greenTechnologyReductionSek: splitEqual(
      apiInputs.greenTechnologyReductionSek,
      adultCount,
      adultIndex
    ),
    interestExpensesSek: splitEqual(apiInputs.interestExpensesSek, adultCount, adultIndex),
    investorDeductionSek: splitEqual(apiInputs.investorDeductionSek, adultCount, adultIndex),
    propertyAssessmentValueSek:
      adultIndex === 0 ? toDecimal(apiInputs.propertyAssessmentValueSek) : new Decimal(0),
    rotReductionSek: splitEqual(apiInputs.rotReductionSek, adultCount, adultIndex),
    rutReductionSek: splitEqual(apiInputs.rutReductionSek, adultCount, adultIndex)
  };
}

function splitEqual(value, adultCount, adultIndex) {
  const amount = toDecimal(value);
  const share = amount.dividedBy(adultCount);

  if (adultIndex === adultCount - 1) {
    return amount.minus(share.times(adultCount - 1));
  }

  return share;
}

async function getMunicipalityByName(name) {
  const response = await fetch(`${MUNICIPALITY_API}/${INCOME_YEAR}/kommuner`);
  assertOk(response);
  const municipalities = await response.json();
  const municipality = municipalities.find(
    (entry) => entry.namn.toLocaleLowerCase("sv-SE") === name.toLocaleLowerCase("sv-SE")
  );

  if (!municipality) {
    throw new Error(`Missing Skatteverket municipality: ${name}`);
  }

  const detailedResponse = await fetch(
    `${MUNICIPALITY_API}/${INCOME_YEAR}/kommuner/${municipality.kod}`
  );
  assertOk(detailedResponse);
  return detailedResponse.json();
}

async function calculateWithSkatteverket(payload) {
  const response = await fetch(CALCULATION_API, {
    body: JSON.stringify(payload),
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json"
    },
    method: "POST"
  });
  assertOk(response);
  return response.json();
}

function flattenPresentationTree(node, output = {}) {
  if (node.apiText && Object.hasOwn(node, "value")) {
    output[node.apiText] = {
      guiText: node.guiText,
      operator: node.operator ?? null,
      value: String(node.value)
    };
  }

  for (const child of node.leafs ?? []) {
    flattenPresentationTree(child, output);
  }

  return output;
}

function aggregateIndividualOutputs(individualOutputs) {
  const output = {};
  const allOutputKeys = new Set(individualOutputs.flatMap((entry) => Object.keys(entry)));

  for (const key of allOutputKeys) {
    const first = individualOutputs.find((entry) => entry[key])?.[key];

    if (!first) {
      continue;
    }

    output[key] = {
      ...first,
      value: shouldKeepFirstOutput(key)
        ? first.value
        : sumOutputValues(individualOutputs, key).toString()
    };
  }

  return output;
}

function shouldKeepFirstOutput(key) {
  return [
    "begravningsavgiftssats",
    "fodelsear",
    "infoBetalaochFaTillbaka",
    "infoEgenInbetalning",
    "infoJamkning",
    "infoPreliminarSkattPerManadRestenPrognos",
    "infoSkattBetalaPrognos",
    "infoSlutligSkatt",
    "inkomstar",
    "kommunalLandstingsSkattesats",
    "skatteavdragRestenPerManadPrognos",
    "summaKommunalskattAvgifter"
  ].includes(key);
}

function sumOutputValues(individualOutputs, key) {
  return individualOutputs.reduce((total, entry) => {
    const value = entry[key]?.value;

    if (value === undefined || value === null || value === "") {
      return total;
    }

    return total.plus(normalizeNumber(value));
  }, new Decimal(0));
}

function assertOk(response) {
  if (!response.ok) {
    throw new Error(`Skatteverket request failed: ${response.status} ${response.statusText}`);
  }
}

function round3(value) {
  return Math.round(value * 1000) / 1000;
}

function normalizeNumber(value) {
  return String(value).replace(/\s/g, "").replace(",", ".");
}

function toDecimal(value) {
  return new Decimal(normalizeNumber(value ?? 0));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
