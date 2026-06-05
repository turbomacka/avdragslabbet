import type { RuleSet } from "./ruleTypes";

const skatteverketTechnical2026 = {
  name: "Skatteverket: Teknisk beskrivning, skattetabeller 2026",
  retrievedAt: "2026-05-28",
  url: "https://skatteverket.se/download/18.1522bf3f19aea8075ba55c/1766385913260/teknisk-beskrivning-skv-433-2026-utgava-36.pdf"
};

const skatteverketSkattereduktioner = {
  name: "Skatteverket: Skattereduktioner",
  retrievedAt: "2026-05-28",
  url: "https://www.skatteverket.se/privat/skatter/arbeteochinkomst/skattereduktioner.4.3810a01c150939e893f1a17e.html"
};

const skatteverketBelopp2026 = {
  name: "Skatteverket: Belopp och procent inkomstår 2026",
  retrievedAt: "2026-06-05",
  url: "https://www.skatteverket.se/foretag/skatterochavdrag/beloppochprocent/2026.106.1522bf3f19aea8075ba3294.html"
};

export const taxRules2026 = {
  version: "2026",
  effectiveFrom: "2026-01-01",
  effectiveTo: null,
  rules: [
    {
      id: "rotRut.rate.rot",
      value: "0.30",
      unit: "percentage",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: {
        name: "Skatteverket: Så fungerar rotavdraget",
        url: "https://www.skatteverket.se/privat/fastigheterochbostad/rotarbeteochrutarbete/safungerarrotavdraget.4.5947400c11f47f7f9dd80004014.html",
        retrievedAt: "2026-05-28"
      },
      verificationStatus: "verified",
      notes: "ROT gives at most 30 percent of eligible labour cost. Material and travel are excluded."
    },
    {
      id: "rotRut.rate.rut",
      value: "0.50",
      unit: "percentage",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: {
        name: "Skatteverket: Så fungerar rutavdraget",
        url: "https://www.skatteverket.se/privat/fastigheterochbostad/rotarbeteochrutarbete/safungerarrutavdraget.4.d5e04db14b6fef2c866097.html",
        retrievedAt: "2026-05-28"
      },
      verificationStatus: "verified",
      notes: "RUT gives at most 50 percent of eligible labour cost. Material and other costs are excluded."
    },
    {
      id: "rotRut.ceiling.rot.perPerson",
      value: 50000,
      unit: "SEK",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: {
        name: "Skatteverket: Så fungerar rotavdraget",
        url: "https://www.skatteverket.se/privat/fastigheterochbostad/rotarbeteochrutarbete/safungerarrotavdraget.4.5947400c11f47f7f9dd80004014.html",
        retrievedAt: "2026-05-28"
      },
      verificationStatus: "verified",
      notes: "ROT is part of the combined ROT/RUT ceiling, but no more than 50,000 SEK may be ROT."
    },
    {
      id: "rotRut.ceiling.combined.perPerson",
      value: 75000,
      unit: "SEK",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: {
        name: "Skatteverket ROT och RUT",
        url: "https://www.skatteverket.se/privat/fastigheterochbostad/rotarbeteochrutarbete.4.2e56d4ba1202f95012080002966.html",
        retrievedAt: "2026-05-28"
      },
      verificationStatus: "verified",
      notes: "ROT and RUT are combined and capped at 75,000 SEK per person and year."
    },
    {
      id: "greenTech.rate.solar",
      value: "0.15",
      unit: "percentage",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: {
        name: "Skatteverket: Så fungerar skattereduktionen för grön teknik",
        url: "https://www.skatteverket.se/privat/fastigheterochbostad/gronteknik/safungerarskattereduktionenforgronteknik.4.676f4884175c97df4192870.html",
        retrievedAt: "2026-06-05"
      },
      verificationStatus: "verified",
      notes: "Grid-connected solar installation gives 15 percent of labour and material cost."
    },
    {
      id: "greenTech.rate.battery",
      value: "0.50",
      unit: "percentage",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: {
        name: "Skatteverket: Så fungerar skattereduktionen för grön teknik",
        url: "https://www.skatteverket.se/privat/fastigheterochbostad/gronteknik/safungerarskattereduktionenforgronteknik.4.676f4884175c97df4192870.html",
        retrievedAt: "2026-06-05"
      },
      verificationStatus: "verified",
      notes: "Storage of self-produced electricity gives 50 percent of labour and material cost."
    },
    {
      id: "greenTech.rate.chargingPoint",
      value: "0.50",
      unit: "percentage",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: {
        name: "Skatteverket: Så fungerar skattereduktionen för grön teknik",
        url: "https://www.skatteverket.se/privat/fastigheterochbostad/gronteknik/safungerarskattereduktionenforgronteknik.4.676f4884175c97df4192870.html",
        retrievedAt: "2026-06-05"
      },
      verificationStatus: "verified",
      notes: "Charging point installation gives 50 percent of labour and material cost."
    },
    {
      id: "greenTech.ceiling.perPerson",
      value: 50000,
      unit: "SEK",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: {
        name: "Skatteverket: Så fungerar skattereduktionen för grön teknik",
        url: "https://www.skatteverket.se/privat/fastigheterochbostad/gronteknik/safungerarskattereduktionenforgronteknik.4.676f4884175c97df4192870.html",
        retrievedAt: "2026-06-05"
      },
      verificationStatus: "verified",
      notes: "Green technology reduction is capped at 50,000 SEK per person and year."
    },
    {
      id: "investor.maxInvestment.perPerson",
      value: 1300000,
      unit: "SEK",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: {
        name: "Skatteverket: Investeraravdrag",
        url: "https://www.skatteverket.se/privat/skatter/vardepapper/investeraravdrag.4.10cbb69314111c2d94ba38b.html",
        retrievedAt: "2026-05-28"
      },
      verificationStatus: "verified",
      notes: "Maximum acquisition amount included in the deduction basis per person and year."
    },
    {
      id: "investor.deductionBaseRate",
      value: "0.50",
      unit: "percentage",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: {
        name: "Skatteverket: Investeraravdrag",
        url: "https://www.skatteverket.se/privat/skatter/vardepapper/investeraravdrag.4.10cbb69314111c2d94ba38b.html",
        retrievedAt: "2026-05-28"
      },
      verificationStatus: "verified",
      notes: "Deduction basis is up to half of the payment for qualifying shares."
    },
    {
      id: "investor.taxEffectRate",
      value: "0.30",
      unit: "percentage",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: {
        name: "Skatteverket: Investeraravdrag",
        url: "https://www.skatteverket.se/privat/skatter/vardepapper/investeraravdrag.4.10cbb69314111c2d94ba38b.html",
        retrievedAt: "2026-05-28"
      },
      verificationStatus: "verified",
      notes: "Skatteverket example shows the deduction basis multiplied by 30 percent for tax reduction."
    },
    {
      id: "capitalDeficit.breakpoint.perPerson",
      value: 100000,
      unit: "SEK",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: {
        name: "Skatteverket: Belopp och procent inkomstår 2026",
        url: "https://skatteverket.se/foretag/skatterochavdrag/beloppochprocent/2026.106.1522bf3f19aea8075ba3294.html",
        retrievedAt: "2026-05-28"
      },
      verificationStatus: "verified",
      notes: "Capital deficit reduction changes rate above 100,000 SEK deficit per person."
    },
    {
      id: "capitalDeficit.rate.upToBreakpoint",
      value: "0.30",
      unit: "percentage",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: {
        name: "Skatteverket: Belopp och procent inkomstår 2026",
        url: "https://skatteverket.se/foretag/skatterochavdrag/beloppochprocent/2026.106.1522bf3f19aea8075ba3294.html",
        retrievedAt: "2026-05-28"
      },
      verificationStatus: "verified",
      notes: "Capital deficit up to 100,000 SEK gives 30 percent tax reduction."
    },
    {
      id: "capitalDeficit.rate.aboveBreakpoint",
      value: "0.21",
      unit: "percentage",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: {
        name: "Skatteverket: Belopp och procent inkomstår 2026",
        url: "https://skatteverket.se/foretag/skatterochavdrag/beloppochprocent/2026.106.1522bf3f19aea8075ba3294.html",
        retrievedAt: "2026-05-28"
      },
      verificationStatus: "verified",
      notes: "Capital deficit above 100,000 SEK gives 21 percent tax reduction."
    },
    {
      id: "iskKf.taxFreeCapitalBase.perPerson",
      value: 300000,
      unit: "SEK",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketBelopp2026,
      verificationStatus: "verified",
      notes: "Tax-free base for combined ISK, capital insurance and PEPP savings for income year 2026."
    },
    {
      id: "iskKf.schablonintaktRate",
      value: "0.0355",
      unit: "percentage",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketBelopp2026,
      verificationStatus: "verified",
      notes: "Schablonintäkt for income year 2026 is 3.55 percent of the capital base above the tax-free base."
    },
    {
      id: "iskKf.capitalTaxRate",
      value: "0.30",
      unit: "percentage",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketBelopp2026,
      verificationStatus: "verified",
      notes: "Capital income tax is 30 percent; effective 2026 tax is 1.065 percent above the tax-free base."
    },
    {
      id: "stateIncomeTax.threshold",
      value: 643000,
      unit: "SEK",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: {
        name: "Skatteverket: Belopp och procent inkomstår 2026",
        url: "https://skatteverket.se/foretag/skatterochavdrag/beloppochprocent/2026.106.1522bf3f19aea8075ba3294.html",
        retrievedAt: "2026-05-28"
      },
      verificationStatus: "verified",
      notes: "State income tax applies to taxable earned income above the skiktgräns."
    },
    {
      id: "stateIncomeTax.rate",
      value: "0.20",
      unit: "percentage",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: {
        name: "Skatteverket: Belopp och procent inkomstår 2026",
        url: "https://skatteverket.se/foretag/skatterochavdrag/beloppochprocent/2026.106.1522bf3f19aea8075ba3294.html",
        retrievedAt: "2026-05-28"
      },
      verificationStatus: "verified",
      notes: "State income tax is 20 percent on taxable earned income above the skiktgräns."
    },
    {
      id: "generalPensionFee.rate",
      value: "0.07",
      unit: "percentage",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: {
        name: "Skatteverket: Belopp och procent inkomstår 2026",
        url: "https://skatteverket.se/foretag/skatterochavdrag/beloppochprocent/2026.106.1522bf3f19aea8075ba3294.html",
        retrievedAt: "2026-05-28"
      },
      verificationStatus: "verified",
      notes: "General pension fee is 7 percent of earned income."
    },
    {
      id: "generalPensionFee.ceiling",
      value: 47100,
      unit: "SEK",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: {
        name: "Skatteverket: Belopp och procent inkomstår 2026",
        url: "https://skatteverket.se/foretag/skatterochavdrag/beloppochprocent/2026.106.1522bf3f19aea8075ba3294.html",
        retrievedAt: "2026-05-28"
      },
      verificationStatus: "verified",
      notes: "General pension fee is capped at 47,100 SEK for income year 2026."
    },
    {
      id: "generalPensionFee.reductionRate",
      value: "1.00",
      unit: "percentage",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: {
        name: "Skatteverket: Belopp och procent inkomstår 2026",
        url: "https://skatteverket.se/foretag/skatterochavdrag/beloppochprocent/2026.106.1522bf3f19aea8075ba3294.html",
        retrievedAt: "2026-05-28"
      },
      verificationStatus: "verified",
      notes: "Taxpayers who pay the fee get a 100 percent tax reduction for the fee, limited by available tax."
    },
    {
      id: "publicServiceFee.rate",
      value: "0.01",
      unit: "percentage",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: {
        name: "Skatteverket: Public service-avgift",
        url: "https://www.skatteverket.se/privat/skatter/arbeteochinkomst/askattsedelochskattetabeller/publicserviceavgift.4.22501d9e166a8cb399f31dd.html",
        retrievedAt: "2026-05-28"
      },
      verificationStatus: "verified",
      notes: "Taxable earned income below the max threshold pays 1 percent."
    },
    {
      id: "publicServiceFee.maxPerPerson",
      value: 1184,
      unit: "SEK",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: {
        name: "Skatteverket: Public service-avgift",
        url: "https://www.skatteverket.se/privat/skatter/arbeteochinkomst/askattsedelochskattetabeller/publicserviceavgift.4.22501d9e166a8cb399f31dd.html",
        retrievedAt: "2026-05-28"
      },
      verificationStatus: "verified",
      notes: "Maximum public service fee for income year 2026."
    },
    {
      id: "publicServiceFee.threshold",
      value: 118428,
      unit: "SEK",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: {
        name: "Skatteverket: Public service-avgift",
        url: "https://www.skatteverket.se/privat/skatter/arbeteochinkomst/askattsedelochskattetabeller/publicserviceavgift.4.22501d9e166a8cb399f31dd.html",
        retrievedAt: "2026-05-28"
      },
      verificationStatus: "verified",
      notes: "Income at or above this taxable earned income pays the maximum fee."
    },
    {
      id: "propertyFee.smallHouse.rate",
      value: "0.0075",
      unit: "percentage",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: {
        name: "Skatteverket: Belopp och procent inkomstår 2026",
        url: "https://skatteverket.se/foretag/skatterochavdrag/beloppochprocent/2026.106.1522bf3f19aea8075ba3294.html",
        retrievedAt: "2026-05-28"
      },
      verificationStatus: "verified",
      notes: "Municipal property fee for small houses is 0.75 percent of assessed value for income year 2026."
    },
    {
      id: "propertyFee.smallHouse.max",
      value: 10425,
      unit: "SEK",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: {
        name: "Skatteverket: Belopp och procent inkomstår 2026",
        url: "https://skatteverket.se/foretag/skatterochavdrag/beloppochprocent/2026.106.1522bf3f19aea8075ba3294.html",
        retrievedAt: "2026-05-28"
      },
      verificationStatus: "verified",
      notes: "Maximum municipal property fee for small houses for income year 2026."
    },
    {
      id: "priceBaseAmount",
      value: 59200,
      unit: "SEK",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Prisbasbelopp for income year 2026."
    },
    {
      id: "basicDeduction.roundingIncrement",
      value: 100,
      unit: "SEK",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Grundavdrag is rounded upward to an even hundred SEK, except when capped by income."
    },
    {
      id: "basicDeduction.ordinary.threshold.0_99",
      value: "0.99",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Ordinary grundavdrag interval threshold expressed in PBB."
    },
    {
      id: "basicDeduction.ordinary.threshold.2_72",
      value: "2.72",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Ordinary grundavdrag interval threshold expressed in PBB."
    },
    {
      id: "basicDeduction.ordinary.threshold.3_11",
      value: "3.11",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Ordinary grundavdrag interval threshold expressed in PBB."
    },
    {
      id: "basicDeduction.ordinary.threshold.7_88",
      value: "7.88",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Ordinary grundavdrag interval threshold expressed in PBB."
    },
    {
      id: "basicDeduction.ordinary.lowBase",
      value: "0.423",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Ordinary grundavdrag base for the low-income intervals."
    },
    {
      id: "basicDeduction.ordinary.increaseRate",
      value: "0.20",
      unit: "percentage",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Ordinary grundavdrag increase rate between 0.99 and 2.72 PBB."
    },
    {
      id: "basicDeduction.ordinary.maximumBase",
      value: "0.77",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Ordinary grundavdrag maximum base."
    },
    {
      id: "basicDeduction.ordinary.phaseDownRate",
      value: "0.10",
      unit: "percentage",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Ordinary grundavdrag phase-down rate between 3.11 and 7.88 PBB."
    },
    {
      id: "basicDeduction.ordinary.highIncomeBase",
      value: "0.293",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Ordinary grundavdrag floor above 7.88 PBB."
    },
    {
      id: "basicDeduction.enhanced.threshold.0_91",
      value: "0.91",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Enhanced grundavdrag interval threshold expressed in PBB."
    },
    {
      id: "basicDeduction.enhanced.threshold.1_11",
      value: "1.11",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Enhanced grundavdrag interval threshold expressed in PBB."
    },
    {
      id: "basicDeduction.enhanced.threshold.1_965",
      value: "1.965",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Enhanced grundavdrag interval threshold expressed in PBB."
    },
    {
      id: "basicDeduction.enhanced.threshold.2_72",
      value: "2.72",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Enhanced grundavdrag interval threshold expressed in PBB."
    },
    {
      id: "basicDeduction.enhanced.threshold.3_11",
      value: "3.11",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Enhanced grundavdrag interval threshold expressed in PBB."
    },
    {
      id: "basicDeduction.enhanced.threshold.3_24",
      value: "3.24",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Enhanced grundavdrag interval threshold expressed in PBB."
    },
    {
      id: "basicDeduction.enhanced.threshold.5_00",
      value: "5.00",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Enhanced grundavdrag interval threshold expressed in PBB."
    },
    {
      id: "basicDeduction.enhanced.threshold.7_88",
      value: "7.88",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Enhanced grundavdrag interval threshold expressed in PBB."
    },
    {
      id: "basicDeduction.enhanced.threshold.8_08",
      value: "8.08",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Enhanced grundavdrag interval threshold expressed in PBB."
    },
    {
      id: "basicDeduction.enhanced.threshold.11_16",
      value: "11.16",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Enhanced grundavdrag interval threshold expressed in PBB."
    },
    {
      id: "basicDeduction.enhanced.threshold.12_84",
      value: "12.84",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Enhanced grundavdrag interval threshold expressed in PBB."
    },
    {
      id: "basicDeduction.enhanced.base.0_687",
      value: "0.687",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Enhanced grundavdrag formula base."
    },
    {
      id: "basicDeduction.enhanced.base.0_885",
      value: "0.885",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Enhanced grundavdrag formula base."
    },
    {
      id: "basicDeduction.enhanced.base.0_600",
      value: "0.600",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Enhanced grundavdrag formula base."
    },
    {
      id: "basicDeduction.enhanced.base.0_333",
      value: "0.333",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Enhanced grundavdrag formula base."
    },
    {
      id: "basicDeduction.enhanced.base.0_212",
      value: "0.212",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Enhanced grundavdrag formula offset."
    },
    {
      id: "basicDeduction.enhanced.base.0_523",
      value: "0.523",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Enhanced grundavdrag formula offset."
    },
    {
      id: "basicDeduction.enhanced.base.0_073",
      value: "0.073",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Enhanced grundavdrag formula offset."
    },
    {
      id: "basicDeduction.enhanced.base.0_017",
      value: "0.017",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Enhanced grundavdrag formula base."
    },
    {
      id: "basicDeduction.enhanced.base.0_703",
      value: "0.703",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Enhanced grundavdrag formula base."
    },
    {
      id: "basicDeduction.enhanced.base.2_732",
      value: "2.732",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Enhanced grundavdrag formula base."
    },
    {
      id: "basicDeduction.enhanced.base.9_651",
      value: "9.651",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Enhanced grundavdrag formula base."
    },
    {
      id: "basicDeduction.enhanced.base.1_691",
      value: "1.691",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Enhanced grundavdrag formula base."
    },
    {
      id: "basicDeduction.enhanced.rate.0_20",
      value: "0.20",
      unit: "percentage",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Enhanced grundavdrag formula rate."
    },
    {
      id: "basicDeduction.enhanced.rate.0_057",
      value: "0.057",
      unit: "percentage",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Enhanced grundavdrag formula rate."
    },
    {
      id: "basicDeduction.enhanced.rate.0_1949",
      value: "0.1949",
      unit: "percentage",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Enhanced grundavdrag formula rate."
    },
    {
      id: "basicDeduction.enhanced.rate.0_3949",
      value: "0.3949",
      unit: "percentage",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Enhanced grundavdrag formula rate."
    },
    {
      id: "basicDeduction.enhanced.rate.0_4949",
      value: "0.4949",
      unit: "percentage",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Enhanced grundavdrag formula rate."
    },
    {
      id: "basicDeduction.enhanced.rate.0_356",
      value: "0.356",
      unit: "percentage",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Enhanced grundavdrag formula rate."
    },
    {
      id: "basicDeduction.enhanced.rate.0_338",
      value: "0.338",
      unit: "percentage",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Enhanced grundavdrag formula rate."
    },
    {
      id: "basicDeduction.enhanced.rate.0_251",
      value: "0.251",
      unit: "percentage",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Enhanced grundavdrag formula rate."
    },
    {
      id: "basicDeduction.enhanced.rate.0_62",
      value: "0.62",
      unit: "percentage",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Enhanced grundavdrag formula phase-down rate."
    },
    {
      id: "jobTaxCredit.roundingIncrement",
      value: 100,
      unit: "SEK",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Job tax credit rounds arbetsinkomst downward to whole hundred SEK and the result downward to whole SEK."
    },
    {
      id: "jobTaxCredit.under66.threshold.0_91",
      value: "0.91",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Under-66 job tax credit threshold expressed in PBB."
    },
    {
      id: "jobTaxCredit.under66.threshold.3_24",
      value: "3.24",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Under-66 job tax credit threshold expressed in PBB."
    },
    {
      id: "jobTaxCredit.under66.threshold.8_08",
      value: "8.08",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Under-66 job tax credit threshold expressed in PBB."
    },
    {
      id: "jobTaxCredit.under66.factor.1_813",
      value: "1.813",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Under-66 job tax credit formula base."
    },
    {
      id: "jobTaxCredit.under66.factor.3_027",
      value: "3.027",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Under-66 job tax credit formula base."
    },
    {
      id: "jobTaxCredit.under66.rate.0_3874",
      value: "0.3874",
      unit: "percentage",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Under-66 job tax credit marginal rate between 0.91 and 3.24 PBB."
    },
    {
      id: "jobTaxCredit.under66.rate.0_251",
      value: "0.251",
      unit: "percentage",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Under-66 job tax credit marginal rate between 3.24 and 8.08 PBB."
    },
    {
      id: "jobTaxCredit.over66.threshold.1_75",
      value: "1.75",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Over-66 job tax credit threshold expressed in PBB."
    },
    {
      id: "jobTaxCredit.over66.threshold.5_24",
      value: "5.24",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Over-66 job tax credit threshold expressed in PBB."
    },
    {
      id: "jobTaxCredit.over66.rate.low",
      value: "0.22",
      unit: "percentage",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Over-66 job tax credit rate for income not exceeding 1.75 PBB."
    },
    {
      id: "jobTaxCredit.over66.factor.0_2635",
      value: "0.2635",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Over-66 job tax credit formula base."
    },
    {
      id: "jobTaxCredit.over66.rate.middle",
      value: "0.07",
      unit: "percentage",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Over-66 job tax credit rate for income above 1.75 PBB and not above 5.24 PBB."
    },
    {
      id: "jobTaxCredit.over66.factor.0_6293",
      value: "0.6293",
      unit: "ratio",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Over-66 job tax credit maximum formula base."
    },
    {
      id: "generalPensionFee.lowerIncomeThreshold",
      value: 25042,
      unit: "SEK",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "No general pension fee is paid when the fee base is below 42.3 percent of PBB."
    },
    {
      id: "generalPensionFee.assessmentCeiling",
      value: 673038,
      unit: "SEK",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Highest base used for general pension fee in income year 2026."
    },
    {
      id: "generalPensionFee.roundingIncrement",
      value: 100,
      unit: "SEK",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "General pension fee is rounded to the nearest hundred SEK; 50 SEK rounds down."
    },
    {
      id: "earnedIncomeReduction.threshold.low",
      value: 40000,
      unit: "SEK",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "No earned-income reduction below this taxable earned income threshold."
    },
    {
      id: "earnedIncomeReduction.threshold.full",
      value: 240000,
      unit: "SEK",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "At taxable earned income above this threshold, the full earned-income reduction applies."
    },
    {
      id: "earnedIncomeReduction.rate",
      value: "0.0075",
      unit: "percentage",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Earned-income reduction rate between 40,000 and 240,000 SEK taxable earned income."
    },
    {
      id: "earnedIncomeReduction.max",
      value: 1500,
      unit: "SEK",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketTechnical2026,
      verificationStatus: "verified",
      notes: "Maximum annual earned-income tax reduction."
    },
    {
      id: "regionalTaxReduction.maxPerPerson",
      value: 1675,
      unit: "SEK",
      effectiveFrom: "2026-01-01",
      effectiveTo: null,
      source: skatteverketSkattereduktioner,
      verificationStatus: "verified",
      notes: "Regional tax reduction for residents of listed sparsely populated municipalities."
    }
  ]
} satisfies RuleSet;
