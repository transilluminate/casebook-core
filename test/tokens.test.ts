/** Design rules that code can check: colours live only in tokens.css, and every pairing meets WCAG 2.2 AA in each theme. */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = join(import.meta.dirname, '..');
const read = (file: string) => readFileSync(join(repo, file), 'utf8');
const css = read('styles/tokens.css');

const colours = (block: string): Record<string, string> =>
  Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1]!, m[2]!]));
const [DEVICE, CHOSEN, PRINT] = ['@media (prefers-color-scheme: dark)', ":root[data-theme='dark']", '@media print'].map((at) =>
  css.indexOf(at),
) as [number, number, number];
const light = colours(css.slice(0, DEVICE));
const dark = colours(css.slice(CHOSEN, PRINT));
const themes = { light, dark, print: { ...light, ...colours(css.slice(PRINT)) } };

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string) {
  const [lo, hi] = [luminance(a), luminance(b)].sort((x, y) => x - y) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

const surfaces = ['paper', 'paper-raised', 'paper-sunk'];
const on = (fg: string, bgs = surfaces) => bgs.map((bg) => [fg, bg] as const);
const TEXT = [
  ...['ink', 'ink-muted', 'accent', 'caution', 'danger'].flatMap((fg) => on(fg)),
  ...on('accent-ink', ['accent']),
  ...on('accent-soft-ink', ['accent-soft', ...surfaces]),
  ...on('caution', ['caution-bg']),
  ...on('draft', ['draft-bg']),
];
/** The edges that say what something is, or that it is on. */
const PARTS = [...['rule-strong', 'focus', 'accent-line'].flatMap((fg) => on(fg)), ...on('accent-line', ['accent-soft'])];

for (const [name, t] of Object.entries(themes))
  for (const [pairs, least] of [
    [TEXT, 4.5],
    [PARTS, 3],
  ] as const)
    test(`${name}: ${least}:1`, () => {
      const short = pairs
        .map(([fg, bg]) => [fg, bg, contrast(t[fg]!, t[bg]!)] as const)
        .filter(([, , ratio]) => !(ratio >= least))
        .map(([fg, bg, ratio]) => `${fg} on ${bg} is ${ratio.toFixed(2)}`);
      assert.deepEqual(short, []);
    });

test('dark is the same whether the device or the reader asks for it', () => {
  assert.deepEqual(colours(css.slice(DEVICE, CHOSEN)), dark);
});

const strip = (text: string) => text.replace(/\/\*[\s\S]*?\*\/|(?<!:)\/\/.*/g, '');
const files = ['styles', 'src', 'gallery'].flatMap((dir) =>
  readdirSync(join(repo, dir))
    .filter((f) => /\.(css|tsx?)$/.test(f) && f !== 'tokens.css')
    .map((f) => [`${dir}/${f}`, strip(read(`${dir}/${f}`))] as const),
);
const found = (pattern: RegExp) => files.flatMap(([f, text]) => [...text.matchAll(pattern)].map((m) => `${f}: ${m[0].trim()}`));

test('colours live only in tokens.css', () => {
  assert.deepEqual(
    found(/#[0-9a-f]{3,8}\b(?![-\w])|\b(?:rgba?|hsla?|oklch|oklab)\(/gi).filter((f) => !/#(?:about|acc)/.test(f)),
    [],
  );
});

test('every custom property used is one that exists', () => {
  const known = new Set([...css.matchAll(/^\s*(--[\w-]+):/gm)].map((m) => m[1]!));
  assert.deepEqual(
    found(/var\(--[\w-]+/g).filter((use) => !known.has(use.split('var(')[1]!)),
    [],
  );
});

test('nothing is read on plain white, but on paper', () => {
  for (const surface of surfaces) assert.notEqual(light[surface]!.toLowerCase(), '#ffffff');
});
