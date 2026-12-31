/** Every shared control on one page, to look at and to test. */
import { Settings as Cog, SlidersHorizontal, Trash2 } from 'lucide-preact';
import { render } from 'preact';
import { useState } from 'preact/hooks';
import '../styles/fonts.css';
import '../styles/tokens.css';
import '../styles/core.css';
import './gallery.css';
import {
  askedAt,
  createSettings,
  createStorage,
  Dialog,
  Footer,
  Menu,
  Pop,
  Segmented,
  SettingsFields,
  slides,
  type Section,
} from '../src/index.ts';

const settings = createSettings(createStorage('casebook-core-gallery'), { shortcuts: true });

function Gallery() {
  const { shortcuts } = settings.use();
  const [open, setOpen] = useState(false);
  const [wide, setWide] = useState(false);
  const [menu, setMenu] = useState<ReturnType<typeof askedAt> | null>(null);
  const [kind, setKind] = useState<'all' | 'ecg' | 'clip'>('all');
  const [tool, setTool] = useState('Select');
  const [page, setPage] = useState(0);
  const [on, setOn] = useState(true);
  const [said, setSaid] = useState('Nothing yet');
  const act = (name: string) => ({ name, work: () => setSaid(name) });
  const sections: Section[] = [
    { title: 'Box', acts: [{ ...act('Duplicate'), keys: '⌘D' }, act('Bring forward'), { ...act('Paste'), off: true }] },
    { acts: [{ ...act('Delete'), keys: '⌫', danger: true }] },
  ];
  return (
    <>
      <main class="gallery">
        <h1>Casebook core</h1>
        <p class="quiet">The controls shared by Casebook, Casebook Media and Prescribing Scope Builder.</p>

        <section class="card">
          <h2>Buttons</h2>
          <div class="gallery__row">
            <button type="button" class="button" onClick={() => setOpen(true)}>
              Open settings
            </button>
            <button type="button" class="button button--quiet" onClick={() => setWide(true)}>
              Open a wide picture
            </button>
            <button type="button" class="button button--quiet">
              Quiet
            </button>
            <button type="button" class="button button--quiet" aria-pressed={on} onClick={() => setOn(!on)}>
              Pressed
            </button>
            <button type="button" class="button button--danger">
              Delete
            </button>
            <button type="button" class="button" disabled>
              Not now
            </button>
            <button type="button" class="link-button">
              A link
            </button>
          </div>
          <div class="gallery__row">
            <div class="gallery__tools slides" ref={slides} role="group" aria-label="Tools">
              {['Select', 'Box', 'A longer one'].map((t) => (
                <button key={t} type="button" class="tool" aria-pressed={tool === t} onClick={() => setTool(tool === t ? '' : t)}>
                  {t}
                </button>
              ))}
            </div>
            <button type="button" class="icon-button" aria-label="Settings" onClick={() => setOpen(true)}>
              <Cog size={20} aria-hidden="true" />
            </button>
            <button type="button" class="icon-button" aria-label="Delete it">
              <Trash2 size={18} aria-hidden="true" />
            </button>
            <Pop name="View" label={<SlidersHorizontal size={18} aria-hidden="true" />}>
              <label class="option">
                <input type="checkbox" /> Show the grid
              </label>
            </Pop>
          </div>
        </section>

        <section class="card">
          <h2>Pages</h2>
          <nav class="gallery__pages slides slides--line" ref={slides} aria-label="Pages">
            {['Library', 'Find an ECG', 'Find a clip'].map((name, i) => (
              <a
                key={name}
                href={`#page-${i}`}
                aria-current={page === i ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  setPage(i);
                }}
              >
                {name}
              </a>
            ))}
          </nav>
        </section>

        <section class="card">
          <h2>Fields</h2>
          <div>
            <label class="label" for="find">
              Find
            </label>
            <input id="find" class="input" type="search" placeholder="e.g. fibrillation, aorta" />
          </div>
          <div>
            <label class="label" for="licence">
              Licence
            </label>
            <select id="licence" class="input">
              <option>CC BY 4.0</option>
              <option>CC BY-SA 4.0</option>
            </select>
          </div>
          <div>
            <label class="label" for="title">
              Title
            </label>
            <input id="title" class="input" aria-invalid="true" aria-describedby="title-wrong" />
            <p id="title-wrong" class="field__wrong">
              Give it a title.
            </p>
          </div>
          <fieldset class="field">
            <legend>Show</legend>
            <Segmented
              name="kind"
              of={[
                ['all', 'Everything'],
                ['ecg', 'ECGs'],
                ['clip', 'Clips'],
              ]}
              value={kind}
              onChange={setKind}
            />
          </fieldset>
        </section>

        <section class="card">
          <h2>Menu</h2>
          <button
            type="button"
            class="gallery__target"
            onContextMenu={(e) => {
              e.preventDefault();
              setMenu(askedAt(e, e.currentTarget));
            }}
            onClick={(e) => setMenu(askedAt(e, e.currentTarget))}
          >
            Right-click here, or press Enter
          </button>
          <p>
            Last chosen: <output>{said}</output>
          </p>
        </section>
        {menu && <Menu {...menu} sections={sections} onClose={() => setMenu(null)} />}
      </main>
      <Footer
        links={[
          ['Not clinical guidance', '#about'],
          ['Accessibility', '#accessibility'],
          ['Sources and licences', '#sources'],
        ]}
      />
      <Dialog open={wide} onClose={() => setWide(false)} title="A wide picture" fit={900}>
        <div class="gallery__wide">900 pixels wide</div>
      </Dialog>
      <Dialog open={open} onClose={() => setOpen(false)} title="Settings">
        <SettingsFields settings={settings}>
          <label class="option">
            <input
              type="checkbox"
              checked={shortcuts}
              onChange={(e) => settings.update({ shortcuts: e.currentTarget.checked })}
            />
            Single-key shortcuts
          </label>
        </SettingsFields>
      </Dialog>
    </>
  );
}

settings.apply();
render(<Gallery />, document.getElementById('app')!);
