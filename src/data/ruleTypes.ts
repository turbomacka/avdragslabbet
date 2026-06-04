export type VerificationStatus = "verified" | "unverified" | "simplified";
export type RuleUnit = "SEK" | "percentage" | "ratio" | "other";

export type RuleSource = {
  name: string;
  url: string;
  retrievedAt: string;
};

export type TaxRule = {
  id: string;
  value: number | string;
  unit: RuleUnit;
  effectiveFrom: string;
  effectiveTo: string | null;
  source: RuleSource;
  verificationStatus: VerificationStatus;
  notes: string;
};

export type RuleSet = {
  version: string;
  effectiveFrom: string;
  effectiveTo: string | null;
  rules: TaxRule[];
};

