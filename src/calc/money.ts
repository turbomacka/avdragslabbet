import Decimal from "decimal.js";

Decimal.set({
  precision: 28,
  rounding: Decimal.ROUND_HALF_UP
});

export type SekInput = Decimal.Value;

export function toSekDecimal(value: SekInput) {
  return new Decimal(value);
}

export function minSek(first: Decimal, second: Decimal) {
  return Decimal.min(first, second);
}

export function maxSek(first: Decimal, second: Decimal) {
  return Decimal.max(first, second);
}

export function zeroSek() {
  return new Decimal(0);
}

export function splitEqually(total: Decimal, parts: number) {
  if (!Number.isInteger(parts) || parts <= 0) {
    throw new Error("parts must be a positive integer");
  }

  return Array.from({ length: parts }, () => total.dividedBy(parts));
}

export function sumSek(values: Decimal[]) {
  return values.reduce((sum, value) => sum.plus(value), zeroSek());
}

export function nonNegativeSek(value: SekInput) {
  return maxSek(toSekDecimal(value), zeroSek());
}

export function ceilSekToIncrement(value: SekInput, increment: SekInput) {
  const amount = nonNegativeSek(value);
  const step = toSekDecimal(increment);

  if (step.lessThanOrEqualTo(0)) {
    throw new Error("increment must be positive");
  }

  return amount.dividedBy(step).ceil().times(step);
}

export function floorSekToIncrement(value: SekInput, increment: SekInput) {
  const amount = nonNegativeSek(value);
  const step = toSekDecimal(increment);

  if (step.lessThanOrEqualTo(0)) {
    throw new Error("increment must be positive");
  }

  return amount.dividedBy(step).floor().times(step);
}

export function floorSekToKrona(value: SekInput) {
  return nonNegativeSek(value).floor();
}

export function roundSekToNearestIncrementHalfDown(value: SekInput, increment: SekInput) {
  const amount = nonNegativeSek(value);
  const step = toSekDecimal(increment);

  if (step.lessThanOrEqualTo(0)) {
    throw new Error("increment must be positive");
  }

  const divided = amount.dividedBy(step);
  const whole = divided.floor();
  const fraction = divided.minus(whole);

  return fraction.greaterThan(0.5) ? whole.plus(1).times(step) : whole.times(step);
}
