import { municipalities2026 } from "./municipalities_2026";
import { taxRules2026 } from "./tax_rules_2026";

export type VerifiedPublicSourceLink = {
  id: "riksdagen" | "scb" | "skv";
  labelKey: string;
  retrievedAt: string;
  url: string;
};

const skatteverketTechnicalSource = taxRules2026.rules.find(
  (rule) => rule.id === "priceBaseAmount"
)?.source;

const scbMunicipalitySource = municipalities2026[0]?.source;

if (!skatteverketTechnicalSource || !scbMunicipalitySource) {
  throw new Error("Missing verified source metadata");
}

export const verifiedPublicSourceLinks = [
  {
    id: "skv",
    labelKey: "sources.verified.skv",
    retrievedAt: skatteverketTechnicalSource.retrievedAt,
    url: skatteverketTechnicalSource.url
  },
  {
    id: "scb",
    labelKey: "sources.verified.scb",
    retrievedAt: scbMunicipalitySource.retrievedAt,
    url: scbMunicipalitySource.url
  },
  {
    id: "riksdagen",
    labelKey: "sources.verified.riksdagen",
    retrievedAt: "2026-05-28",
    url: "https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/inkomstskattelag-19991229_sfs-1999-1229/"
  }
] satisfies VerifiedPublicSourceLink[];
