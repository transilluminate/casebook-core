# Casebook core

The look and the controls shared by [Casebook](https://github.com/transilluminate/casebook), [Casebook Media](https://github.com/transilluminate/casebook-media) and [Prescribing Scope Builder](https://github.com/transilluminate/scope-builder): design tokens, fonts, buttons, fields, dialogs, menus and reader settings. [Preact](https://preactjs.com), and the browser's own `<dialog>` and popovers.

## See it

    pnpm install
    pnpm dev

Then open http://127.0.0.1:4750 for the gallery: every control on one page.

## Use it

Each app pins a version, so a change here reaches an app only when that app takes it:

    pnpm add "git+https://github.com/transilluminate/casebook-core.git#v0.2.5"

```ts
import 'casebook-core/fonts.css';
import 'casebook-core/tokens.css';
import 'casebook-core/core.css';
import { createSettings, createStorage, Dialog, Menu, SettingsFields } from 'casebook-core';

const settings = createSettings(createStorage('my-app'), { shortcuts: true }); // an app's own switches
settings.apply(); // before the first render
```

It is TypeScript source, which the app's own Vite builds. In `vite.config.ts`:

```ts
optimizeDeps: { exclude: ['casebook-core'] },
resolve: { dedupe: ['preact', 'lucide-preact'] },
```

## What's here

|                     |                                                                                                               |
| ------------------- | ------------------------------------------------------------------------------------------------------------- |
| `styles/tokens.css` | Colours, type, space, corners and depth, in light, dark and print. **The only place colours live.**           |
| `styles/fonts.css`  | Atkinson Hyperlegible and Source Serif, self-hosted                                                           |
| `styles/core.css`   | The page and every shared control. An app moving over can take its parts one at a time, e.g. `overlays.css`   |
| `src/`              | `Dialog`, `Menu`, `Pop`, `Segmented`, `SettingsFields`, `Footer`, `slides`, `createSettings`, `createStorage` |
| `gallery/`          | All of it on one page, which the browser tests drive                                                          |

## What belongs here

Something goes in once two apps need it. What only one app draws, such as an ECG or a medicines chart, stays with that app.

Use the browser's own control where there is a good one. For the few there isn't, such as a searchable list, use [Zag](https://zagjs.com), which supports Preact.

## Licence

[MIT](LICENSE). The fonts are under the SIL Open Font Licence.
