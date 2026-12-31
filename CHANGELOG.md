# Changelog

## 0.2.0 (31 December 2026)

Movement, all of it skipped when the reader or their device asks for less.

- **What is on slides to the next choice:** `Segmented` does it already. Put `.slides` round any other row of buttons (`aria-pressed`) or links (`aria-current`), and add `.slides--line` for a line under it. CSS only. A browser that can't slide it moves it straight there.
- **Arriving:** dialogs rise, and menus and panels grow from where they were asked for.
- **Pressing:** buttons give a little.
- **High contrast:** what is on has an outline when a device uses its own colours.
- **Selected text** takes the accent tint.
- New tokens: `--duration-slide` and `--ease`.

## 0.1.0 (31 December 2026)

The first version. Tokens, fonts and the dialog come from Casebook; the menu, pop-up panel and segmented choice from Casebook Media.

Changed from what those apps had:

- **Colour:** lighter surfaces and hairline rules. The accent is the same. New: `--accent-soft` and `--accent-soft-ink`, for what is chosen or on.
- **Shape:** `--radius` is 8px (was 3px) and `--radius-card` 12px (was 8px). New: `--radius-small`, for something inside something rounded.
- **Depth:** new `--shadow-card` and `--shadow-float`.
- **Weight:** `--strong` (600) replaces 700.
- **Size:** `--control-height` is 2.5rem with a mouse (was 2.75rem), and still 2.75rem for touch.
- **Dark:** `--paper-sunk` is now lighter than the surface it sits on, not darker.
- **Settings:** each app keeps its own storage prefix, and follows a change made in another tab.
