# Casebook core

The shared look and controls of Casebook, Casebook Media and Prescribing Scope Builder. Preact source, built by each app.

## Commands

- `pnpm dev`: the gallery, on http://127.0.0.1:4750
- **`pnpm verify`: every gate, as CI runs them.** Run it before you push. Its parts: `pnpm lint` (`pnpm format` fixes layout) · `pnpm typecheck` · `pnpm test` (tokens, settings) · `pnpm test:e2e` (the gallery in a browser, with axe)

## Rules

- Colours live only in `styles/tokens.css`. `test/tokens.test.ts` checks contrast in every theme.
- A new control goes in the gallery, with a browser test for its keyboard use.
- Something belongs here once two apps need it. App-specific drawing stays in the app.
- Class names and token names are the interface: renaming one breaks an app. Say so in `CHANGELOG.md`, and raise the version.
- WCAG 2.2 AA. British English. No network requests.
- A rule that code can check goes in a test, not in this file.
- Conventional commits: `feat:`, `fix:`, `design:`, `docs:`, `ci:`.
