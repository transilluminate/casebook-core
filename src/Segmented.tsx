import { useLayoutEffect, useRef } from 'preact/hooks';
import { slide, slides } from './slides.ts';

/** A few choices side by side, one of them on. Radio buttons underneath, so the arrow keys and screen readers work. The one
 * that is on is heavier, and there is always room for that, so choosing one does not shift the rest. */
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
  useLayoutEffect(() => slides(row.current), []);
  useLayoutEffect(() => slide(row.current!), [value]);
  return (
    <div class="segmented" ref={row}>
      {of.map(([v, words]) => (
        <label key={v}>
          <input type="radio" name={name} checked={v === value} onChange={() => onChange(v)} />
          <span data-words={words}>{words}</span>
        </label>
      ))}
    </div>
  );
}
