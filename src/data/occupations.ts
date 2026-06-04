import type { VerificationStatus } from "./ruleTypes";

export type OccupationPreset = {
  id: string;
  labelKey: string;
  monthlyMedianSalary: number;
  source: {
    name: string;
    url: string;
    retrievedAt: string;
  };
  year: number;
  notes: string;
  isMedianOrApproximation: "median" | "illustrative";
  verificationStatus: VerificationStatus;
};

const scbMunicipalSalarySource = {
  name: "SCB: Genomsnittlig månadslön efter yrke, kommuner, 2025",
  retrievedAt: "2026-06-03",
  url: "https://www.scb.se/hitta-statistik/statistik-efter-amne/arbetsmarknad/loner-och-arbetskostnader/lonestrukturstatistik-kommuner/pong/tabell-och-diagram/genomsnittlig-manadslon-efter-yrke/"
};

const scbStateSalarySource = {
  name: "SCB: Average monthly salary and salarydispersion by occupation, central government sector, 2025",
  retrievedAt: "2026-06-03",
  url: "https://www.scb.se/en/finding-statistics/statistics-by-subject-area/labour-market/wages-salaries-and-labour-costs/wage-and-salary-structures-and-employment-in-the-central-government-sector/pong/tables-and-graphs/average-monthly-salary-and-salarydispersion-by-occupation-ssyk-and-sex-2025/"
};

const scbPrivateWhiteCollarSalarySource = {
  name: "SCB: Genomsnittlig månadslön och lönespridning, tjänstemän privat sektor, 2025",
  retrievedAt: "2026-06-03",
  url: "https://www.scb.se/hitta-statistik/statistik-efter-amne/arbetsmarknad/loner-och-arbetskostnader/lonestrukturstatistik-privat-sektor-slp/pong/tabell-och-diagram/tjansteman-2016/genomsnittlig-manadslon-efter-yrke-2025/?menu=open"
};

export const occupationPresets = [
  {
    id: "medianSweden",
    isMedianOrApproximation: "median",
    labelKey: "occupation.medianSweden",
    monthlyMedianSalary: 35700,
    notes: "SCB median monthly salary, all municipal employees in the referenced table.",
    source: scbMunicipalSalarySource,
    verificationStatus: "verified",
    year: 2025
  },
  {
    id: "underskoterska",
    isMedianOrApproximation: "median",
    labelKey: "occupation.underskoterska",
    monthlyMedianSalary: 33800,
    notes: "SSYK 5321, total median for undersköterskor in home care, home health care and elderly care.",
    source: scbMunicipalSalarySource,
    verificationStatus: "verified",
    year: 2025
  },
  {
    id: "grundskollarare",
    isMedianOrApproximation: "median",
    labelKey: "occupation.grundskollarare",
    monthlyMedianSalary: 42100,
    notes: "SSYK 2341, total median for grundskollärare.",
    source: scbMunicipalSalarySource,
    verificationStatus: "verified",
    year: 2025
  },
  {
    id: "gymnasielarare",
    isMedianOrApproximation: "median",
    labelKey: "occupation.gymnasielarare",
    monthlyMedianSalary: 45000,
    notes: "SSYK 2330, total median for gymnasielärare.",
    source: scbMunicipalSalarySource,
    verificationStatus: "verified",
    year: 2025
  },
  {
    id: "sjukskoterska",
    isMedianOrApproximation: "median",
    labelKey: "occupation.sjukskoterska",
    monthlyMedianSalary: 44300,
    notes: "SSYK 2221, total median for grundutbildade sjuksköterskor.",
    source: scbMunicipalSalarySource,
    verificationStatus: "verified",
    year: 2025
  },
  {
    id: "systemutvecklare",
    isMedianOrApproximation: "median",
    labelKey: "occupation.systemutvecklare",
    monthlyMedianSalary: 46300,
    notes: "SSYK 2512, total median for mjukvaru- och systemutvecklare in the referenced municipal-sector table.",
    source: scbMunicipalSalarySource,
    verificationStatus: "verified",
    year: 2025
  },
  {
    id: "polis",
    isMedianOrApproximation: "median",
    labelKey: "occupation.polis",
    monthlyMedianSalary: 43300,
    notes: "SSYK 3360, total median for Police Officers in the referenced central-government-sector table.",
    source: scbStateSalarySource,
    verificationStatus: "verified",
    year: 2025
  },
  {
    id: "civilingenjor",
    isMedianOrApproximation: "median",
    labelKey: "occupation.civilingenjor",
    monthlyMedianSalary: 53800,
    notes: "SSYK 214, total median for civilingenjörsyrken in the referenced private white-collar-sector table.",
    source: scbPrivateWhiteCollarSalarySource,
    verificationStatus: "verified",
    year: 2025
  },
  {
    id: "itKonsult",
    isMedianOrApproximation: "median",
    labelKey: "occupation.itKonsult",
    monthlyMedianSalary: 54900,
    notes: "SSYK 251, total median for IT-arkitekter, systemutvecklare och testledare m.fl. in the referenced private white-collar-sector table; used as the MVP mapping for IT consultant.",
    source: scbPrivateWhiteCollarSalarySource,
    verificationStatus: "verified",
    year: 2025
  },
  {
    id: "universitetslektor",
    isMedianOrApproximation: "median",
    labelKey: "occupation.universitetslektor",
    monthlyMedianSalary: 55400,
    notes: "SSYK 2312, total median for University and higher education lecturers in the referenced central-government-sector table.",
    source: scbStateSalarySource,
    verificationStatus: "verified",
    year: 2025
  },
  {
    id: "professor",
    isMedianOrApproximation: "median",
    labelKey: "occupation.professor",
    monthlyMedianSalary: 76700,
    notes: "SSYK 2311, total median for Professors in the referenced central-government-sector table.",
    source: scbStateSalarySource,
    verificationStatus: "verified",
    year: 2025
  },
  {
    id: "highIncome2m",
    isMedianOrApproximation: "illustrative",
    labelKey: "occupation.highIncome2m",
    monthlyMedianSalary: 166667,
    notes: "Illustrative income level, not an occupation median.",
    source: {
      name: "Avdragslabbet illustrative preset",
      retrievedAt: "2026-05-28",
      url: "docs/04_user_profiles.md"
    },
    verificationStatus: "simplified",
    year: 2026
  }
] as const satisfies readonly OccupationPreset[];

export function getPublicOccupationPresets() {
  return occupationPresets.filter(
    (occupation) => occupation.verificationStatus === "verified"
  );
}
