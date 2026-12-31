import { useLayoutEffect, useRef } from 'preact/hooks';
import { slide, slides } from './slides.ts';

/** Once what has just changed is on the screen. In a page that isn't being shown there are no frames, so not for ever. */
function afterPaint(work: () => void) {
  let done = false;
  const go = () => {
    if (!done) work();
    done = true;
  };
  requestAnimationFrame(() => setTimeout(go));
  setTimeout(go, 100);
}

/** A few choices side by side, one of them on. Radio buttons underneath, so the arrow keys and screen readers work. The one
 * that is on is heavier, and there is always room for that, so choosing one does not shift the rest. The choice shows at
 * once: `onChange` comes a frame later, so a page that is slow to answer it holds nothing up. */
export function Segmented<T extends string | number>({
  name,
  of,
  value,
  onChange,
}: {
  name: string;
  of: readonly (readonly [value: T, words: string])[];
  value: T;
  onChange: (value: T) => void;
}) {
  const row = useRef<HTMLDivElement>(null);
  const latest = useRef(onChange);
  latest.current = onChange;
  useLayoutEffect(() => slides(row.current), []);
  useLayoutEffect(() => slide(row.current!), [value]);
  return (
    <div class="segmented" ref={row}>
      {of.map(([v, words]) => (
        <label key={v}>
          <input type="radio" name={name} checked={v === value} onChange={() => afterPaint(() => latest.current(v))} />
          <span data-words={words}>{words}</span>
        </label>
      ))}
    </div>
  );
}
