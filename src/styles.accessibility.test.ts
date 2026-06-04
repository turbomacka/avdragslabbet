import { describe, expect, it } from "vitest";
import styles from "./styles.css?raw";

const cssVariables = parseCssVariables(styles);

describe("styles accessibility", () => {
  it.each([
    ["body text", "ink", "#f8f5f1"],
    ["body text on card", "ink", "card"],
    ["muted text on card", "muted", "card"],
    ["muted text on panel", "muted", "panel"],
    ["accent headings on card", "accent-strong", "card"],
    ["accent headings on panel", "accent-strong", "panel"],
    ["audit links on card", "audit", "card"],
    ["audit links on pale cards", "audit", "#fbfbfd"],
    ["audit links on audit summary", "audit", "#f4f4f8"],
    ["white active text on accent", "#ffffff", "accent"],
    ["warning text", "#4d3a0b", "#fff6da"],
    ["positive capacity text", "#234935", "#eff8f2"],
    ["green supporting text", "green", "card"]
  ])("%s meets WCAG AA text contrast", (_label, foreground, background) => {
    expect(contrastRatio(resolveColor(foreground), resolveColor(background))).toBeGreaterThanOrEqual(4.5);
  });

  it.each([
    ["card", "card"],
    ["page background", "#f8f5f1"],
    ["panel", "panel"]
  ])("focus outline contrasts against %s", (_label, background) => {
    expect(contrastRatio(resolveColor("focus"), resolveColor(background))).toBeGreaterThanOrEqual(3);
  });

  it("uses the dedicated focus color for visible focus outlines", () => {
    expect(styles).toContain("outline: 3px solid var(--focus);");
  });
});

function parseCssVariables(css: string) {
  return Object.fromEntries(
    Array.from(css.matchAll(/--([a-z-]+):\s*(#[0-9a-fA-F]{6});/g)).map((match) => [
      match[1],
      match[2]
    ])
  );
}

function resolveColor(colorOrVariable: string) {
  if (colorOrVariable.startsWith("#")) {
    return colorOrVariable;
  }

  const resolved = cssVariables[colorOrVariable];

  if (!resolved) {
    throw new Error(`Missing CSS color variable: ${colorOrVariable}`);
  }

  return resolved;
}

function contrastRatio(firstColor: string, secondColor: string) {
  const firstLuminance = relativeLuminance(firstColor);
  const secondLuminance = relativeLuminance(secondColor);
  const lighter = Math.max(firstLuminance, secondLuminance);
  const darker = Math.min(firstLuminance, secondLuminance);

  return (lighter + 0.05) / (darker + 0.05);
}

function relativeLuminance(hexColor: string) {
  const [red, green, blue] = hexToRgb(hexColor).map((channel) => {
    const srgb = channel / 255;

    return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function hexToRgb(hexColor: string) {
  const color = hexColor.slice(1);
  const value = Number.parseInt(color, 16);

  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}
