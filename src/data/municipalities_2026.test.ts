import { describe, expect, it } from "vitest";
import {
  getMunicipality2026,
  getPublicMunicipalities2026,
  municipalities2026
} from "./municipalities_2026";

const requiredIds = [
  "stockholm",
  "goteborg",
  "malmo",
  "uppsala",
  "linkoping",
  "orebro",
  "vasteras",
  "helsingborg",
  "norrkoping",
  "jonkoping",
  "lund",
  "umea",
  "gavle",
  "boras",
  "sundsvall",
  "eskilstuna",
  "halmstad",
  "karlstad",
  "vaxjo",
  "solna",
  "kiruna"
];

describe("municipalities2026", () => {
  it("contains the full verified SCB municipality set and the required MVP ids", () => {
    const municipalityIds = municipalities2026.map((municipality) => municipality.id);

    expect(municipalities2026).toHaveLength(290);
    expect(new Set(municipalityIds)).toHaveProperty("size", 290);
    expect(municipalityIds).toEqual(expect.arrayContaining(requiredIds));
    expect(
      municipalities2026.every(
        (municipality) => municipality.verificationStatus === "verified"
      )
    ).toBe(true);
  });

  it("exposes only verified municipalities publicly", () => {
    expect(getPublicMunicipalities2026()).toHaveLength(290);
  });

  it("stores special burial-fee rates and SCB tax rates", () => {
    expect(getMunicipality2026("stockholm")).toMatchObject({
      begravningsavgiftRate: "0.00070",
      kommunalskattRate: "0.1822",
      regionskattRate: "0.1233"
    });
    expect(getMunicipality2026("tranas")).toMatchObject({
      begravningsavgiftRate: "0.00285",
      kommunalskattRate: "0.2201",
      regionskattRate: "0.1176"
    });
    expect(getMunicipality2026("kiruna")).toMatchObject({
      begravningsavgiftRate: "0.00292",
      kommunalskattRate: "0.2305",
      regionalTaxReductionEligible: true,
      regionskattRate: "0.1134"
    });
    expect(getMunicipality2026("stockholm")?.regionalTaxReductionEligible).toBe(false);
  });

  it("marks regional tax reduction municipalities from Skatteverket", () => {
    const regionalMunicipalities = municipalities2026.filter(
      (municipality) => municipality.regionalTaxReductionEligible
    );

    expect(regionalMunicipalities).toHaveLength(76);
    expect(getMunicipality2026("kiruna")?.regionalTaxReductionEligible).toBe(true);
    expect(getMunicipality2026("ostersund")?.regionalTaxReductionEligible).toBe(true);
    expect(getMunicipality2026("amal")?.regionalTaxReductionEligible).toBe(true);
    expect(getMunicipality2026("stockholm")?.regionalTaxReductionEligible).toBe(false);
    expect(getMunicipality2026("lulea")?.regionalTaxReductionEligible).toBe(false);
  });

  it("disambiguates Habo and Håbo ids", () => {
    expect(getMunicipality2026("habo")).toMatchObject({
      name: "Habo",
      kommunalskattRate: "0.2217"
    });
    expect(getMunicipality2026("habo-uppsala")).toMatchObject({
      name: "Håbo",
      kommunalskattRate: "0.2159"
    });
  });
});
