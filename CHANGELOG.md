# Changelog

## 0.2.5 (31 December 2026)

- **Fixed:** pointing at the button that is on (`aria-pressed` or `aria-current`) covered its tint with grey.

## 0.2.4 (31 December 2026)

- **Fixed:** a `Dialog` given `fit` was a little narrower than its content, which then scrolled sideways.
- Each stylesheet can be imported on its own, such as `casebook-core/overlays.css`, for an app that is moving over in steps.

## 0.2.3 (31 December 2026)

- **Colour:** in the light theme, surfaces are warm off-white again, not white: `--paper`, `--paper-raised`, `--paper-sunk`, `--rule` and `--rule-strong`. Dark and print are the same.

## 0.2.2 (31 December 2026)

- **Fixed:** `Segmented` calls `onChange` at once again. A frame later, as in 0.2.1, left what came next working on the old choice.

## 0.2.1 (31 December 2026)

- **Fixed:** in Safari, the marker under the page that is on pulsed for ever.
- **Fixed:** the marker waited for a busy page, so its slide was often lost. It now moves on the graphics layer, and `Segmented` calls `onChange` a frame after the choice shows.
- **Fixed:** in Safari, Escape in a pop-up panel gives the keyboard back to its button.
- The marker slides in Firefox too.
- **To do in an app:** give each `.slides` row `ref={slides}`. Without it the marker goes straight to its place.
- The browser tests run in Chrome's, Safari's and Firefox's engines.

## 0.2.0 (31 December 2026)

Movement, all of it skipped when the reader or their device asks for less.

- **What is on slides to the next choice:** `Segmented` does it already. Put `.slides` round any other row of buttons (`aria-pressed`) or links (`aria-current`), and add `.slides--line` for a line under it.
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
