import type Decimal from "decimal.js";
import { floorSekToKrona, nonNegativeSek, toSekDecimal } from "./money";

export type MunicipalityTaxRate = {
  id: string;
  kommunalskattRate: Decimal.Value;
  regionskattRate?: Decimal.Value;
  begravningsavgiftRate?: Decimal.Value;
};

export function kommunalskatt(
  beskattningsbarInkomst: Decimal.Value,
  municipality: MunicipalityTaxRate
) {
  const taxableIncome = nonNegativeSek(beskattningsbarInkomst);
  const kommunRate = toSekDecimal(municipality.kommunalskattRate);
  const regionRate = toSekDecimal(municipality.regionskattRate ?? 0);
  const burialRate = toSekDecimal(municipality.begravningsavgiftRate ?? 0);

  return floorSekToKrona(taxableIncome.times(kommunRate.plus(regionRate).plus(burialRate)));
}
