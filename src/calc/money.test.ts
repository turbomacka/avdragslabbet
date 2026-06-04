import Decimal from "decimal.js";
import { describe, expect, it } from "vitest";
import {
  ceilSekToIncrement,
  floorSekToIncrement,
  roundSekToNearestIncrementHalfDown,
  toSekDecimal
} from "./money";

describe("money helpers", () => {
  it("uses decimal arithmetic for fractional SEK operations", () => {
    expect(toSekDecimal("0.1").plus("0.2").toString()).toBe("0.3");
  });

  it("returns Decimal instances", () => {
    expect(Decimal.isDecimal(toSekDecimal(100))).toBe(true);
  });

  it("supports tax rounding rules without native floating point arithmetic", () => {
    expect(ceilSekToIncrement("17345.6", 100).toString()).toBe("17400");
    expect(floorSekToIncrement("53799", 100).toString()).toBe("53700");
    expect(roundSekToNearestIncrementHalfDown("12684", 100).toString()).toBe("12700");
    expect(roundSekToNearestIncrementHalfDown("12650", 100).toString()).toBe("12600");
  });
});
