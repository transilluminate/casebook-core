/** The settings every app has. Each applies at once. An app's own go in as children, below them. */
import type { ComponentChildren } from 'preact';
import { Segmented } from './Segmented.tsx';
import type { ReaderSettings, SettingsStore } from './settings.ts';

const CHOICES: { name: keyof ReaderSettings; legend: string; options: [value: string, words: string][] }[] = [
  {
    name: 'textSize',
    legend: 'Text size',
    options: [
      ['standard', 'Standard'],
      ['large', 'Large'],
      ['larger', 'Larger'],
    ],
  },
  {
    name: 'spacing',
    legend: 'Spacing',
    options: [
      ['standard', 'Standard'],
      ['wide', 'Wide'],
    ],
  },
  {
    name: 'theme',
    legend: 'Theme',
    options: [
      ['device', 'As this device'],
      ['light', 'Light'],
      ['dark', 'Dark'],
    ],
  },
  {
    name: 'motion',
    legend: 'Movement',
    options: [
      ['device', 'As this device'],
      ['reduce', 'Less'],
    ],
  },
];

export function SettingsFields<S extends ReaderSettings>({
  settings,
  children,
}: {
  settings: SettingsStore<S>;
  children?: ComponentChildren;
}) {
  const now = settings.use();
  return (
    <div class="settings">
      {CHOICES.map(({ name, legend, options }) => (
        <fieldset key={name} class="field">
          <legend>{legend}</legend>
          <Segmented name={name} of={options} value={now[name]} onChange={(v) => settings.update({ [name]: v } as Partial<S>)} />
        </fieldset>
      ))}
      {children}
    </div>
  );
}
