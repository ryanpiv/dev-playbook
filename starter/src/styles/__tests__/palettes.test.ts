/** @jest-environment node */
import path from "node:path";

import * as sass from "sass";

const STYLES = path.resolve(__dirname, "..");

type Palette = Record<string, string>;

/** Every palette in `_palettes.scss`, compiled by Sass, as `{ mode: { name: value } }`. */
function getPalettes(): Record<string, Palette> {
  const { css } = sass.compileString(
    `@use "palettes" as *;
     @each $mode, $palette in $palettes {
       .palette-#{$mode} {
         @each $name, $value in $palette {
           #{$name}: #{$value};
         }
       }
     }`,
    { loadPaths: [STYLES] },
  );
  const palettes: Record<string, Palette> = {};
  for (const [, mode, block] of css.matchAll(/\.palette-([a-z]+)\s*\{([^}]*)\}/g)) {
    palettes[mode] = Object.fromEntries([...block.matchAll(/([\w-]+):\s*([^;]+);/g)].map(([, n, v]) => [n, v.trim()]));
  }
  return palettes;
}

/** Red, green and blue from 0 to 1. */
function getHexChannels(hex: string): number[] {
  const digits = hex.replace("#", "");
  const full = digits.length === 3 ? [...digits].map((d) => d + d).join("") : digits;
  return [0, 2, 4].map((start) => parseInt(full.slice(start, start + 2), 16) / 255);
}

/** How bright a colour is, as WCAG measures it. */
function getLuminance(hex: string): number {
  const [red, green, blue] = getHexChannels(hex).map((value) =>
    value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function getContrast(a: string, b: string): number {
  const [light, dark] = [getLuminance(a), getLuminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** Text colour, background, and the least contrast WCAG AA asks of the pair. */
const PAIRS: [string, string, number][] = [
  ["ink", "canvas", 7],
  ["ink", "surface", 7],
  ["ink-muted", "canvas", 4.5],
  ["ink-muted", "surface", 4.5],
  ["accent", "canvas", 4.5],
  ["accent", "surface", 4.5],
  ["accent-ink", "accent", 4.5],
];

describe("the palettes", () => {
  const palettes = getPalettes();

  it("has a light and a dark set", () => {
    expect(Object.keys(palettes).sort()).toEqual(["dark", "light"]);
  });

  it.each(Object.keys(palettes))("%s sets the same colours as light", (mode) => {
    expect(Object.keys(palettes[mode]).sort()).toEqual(Object.keys(palettes.light).sort());
  });

  it.each(Object.keys(palettes).flatMap((mode) => PAIRS.map((pair) => [mode, ...pair] as const)))(
    "%s: %s on %s is readable",
    (mode, text, background, least) => {
      const palette = palettes[mode];

      expect(getContrast(palette[text], palette[background])).toBeGreaterThanOrEqual(least);
    },
  );
});
