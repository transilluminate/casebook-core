/** What is remembered, and what is made of something odd in storage. */
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { createSettings } from '../src/settings.ts';
import { createStorage } from '../src/storage.ts';

let saved: Record<string, string> = {};
let blocked = false;
const heard: ((e: { key: string | null }) => void)[] = [];
Object.assign(globalThis, {
  localStorage: {
    getItem: (k: string) => {
      if (blocked) throw new Error('blocked');
      return saved[k] ?? null;
    },
    setItem: (k: string, v: string) => {
      if (blocked) throw new Error('blocked');
      saved[k] = v;
    },
  },
  document: { documentElement: { style: { setProperty() {} }, dataset: {} as Record<string, string> } },
  addEventListener: (_: string, f: (e: { key: string | null }) => void) => heard.push(f),
});
const page = document.documentElement.dataset;

beforeEach(() => {
  saved = {};
  blocked = false;
  heard.length = 0;
});
const make = () => createSettings(createStorage('app'), { shortcuts: true });

test('starts as standard, and remembers a change under its own prefix', () => {
  const s = make();
  assert.deepEqual(s.get(), { textSize: 'standard', spacing: 'standard', theme: 'device', motion: 'device', shortcuts: true });
  s.update({ theme: 'dark', shortcuts: false });
  assert.equal(page['theme'], 'dark');
  assert.deepEqual(Object.keys(saved), ['app:settings']);
  assert.equal(make().get().theme, 'dark');
  assert.equal(make().get().shortcuts, false);
  s.update({ theme: 'device' });
  assert.equal(page['theme'], undefined);
});

test('ignores values it doesn’t know, and anything that isn’t settings', () => {
  saved['app:settings'] = JSON.stringify({ theme: 'sepia', textSize: 'large', shortcuts: 'yes', stray: 1 });
  assert.deepEqual(make().get(), { textSize: 'large', spacing: 'standard', theme: 'device', motion: 'device', shortcuts: true });
  for (const odd of ['[1]', 'null', '"x"', '{oops']) {
    saved['app:settings'] = odd;
    assert.equal(make().get().textSize, 'standard');
  }
});

test('works, without remembering, where storage is blocked', () => {
  blocked = true;
  const s = make();
  s.update({ textSize: 'larger' });
  assert.equal(s.get().textSize, 'larger');
});

test('keeps what another tab saved, and follows it', () => {
  const s = make();
  saved['app:settings'] = JSON.stringify({ ...s.get(), textSize: 'large' });
  s.update({ spacing: 'wide' });
  assert.equal(s.get().textSize, 'large');
  saved['app:settings'] = JSON.stringify({ ...s.get(), theme: 'dark' });
  heard.forEach((f) => f({ key: 'other:settings' }));
  assert.equal(s.get().theme, 'device');
  heard.forEach((f) => f({ key: 'app:settings' }));
  assert.equal(s.get().theme, 'dark');
});

test('reads a list, and nothing else, as a list', () => {
  const store = createStorage('app');
  store.save('seen', ['a', 'b']);
  assert.deepEqual(store.loadList('seen'), ['a', 'b']);
  saved['app:seen'] = '["a",1,null]';
  assert.deepEqual(store.loadList('seen'), ['a']);
  saved['app:seen'] = '{"a":1}';
  assert.deepEqual(store.loadList('seen'), []);
});
