/** A button that opens a small panel by it: for what is wanted now and then. */
import type { ComponentChildren } from 'preact';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'preact/hooks';

interface Props {
  label: ComponentChildren;
  /** What it is called, since what is on the button may not say. */
  name: string;
  children: ComponentChildren;
}

const GAP = 8;

export function Pop({ label, name, children }: Props) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();

  // Over everything, so nothing it sits in can clip it. Under the button, or over it if that is where the room is, its
  // right edge in line.
  useLayoutEffect(() => {
    const p = panel.current;
    if (!p) return;
    if (!p.matches(':popover-open')) p.showPopover();
    const place = () => {
      const r = button.current!.getBoundingClientRect();
      const wide = document.documentElement.clientWidth;
      const under = innerHeight - r.bottom > r.top;
      p.style.top = under ? `${r.bottom + GAP}px` : 'auto';
      p.style.bottom = under ? 'auto' : `${innerHeight - r.top + GAP}px`;
      p.style.right = `${Math.max(GAP, Math.min(wide - r.right, wide - p.offsetWidth - GAP))}px`;
      p.style.maxHeight = `${Math.max(160, (under ? innerHeight - r.bottom : r.top) - 2 * GAP)}px`;
    };
    place();
    addEventListener('resize', place);
    addEventListener('scroll', place, true);
    return () => {
      removeEventListener('resize', place);
      removeEventListener('scroll', place, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!box.current!.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      // From in here, or from nowhere: Safari gives what is clicked no focus.
      const at = document.activeElement;
      if (!at || at === document.body || box.current!.contains(at)) button.current!.focus();
      setOpen(false);
    };
    addEventListener('pointerdown', away, true);
    addEventListener('keydown', key, true);
    return () => {
      removeEventListener('pointerdown', away, true);
      removeEventListener('keydown', key, true);
    };
  }, [open]);

  return (
    <div
      ref={box}
      class="pop"
      // Tabbed out of. (Safari gives a clicked button no focus, so nowhere isn't somewhere else.)
      onFocusOut={(e) => {
        if (e.relatedTarget && !box.current!.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        class="tool"
        aria-label={name}
        title={name}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        {label}
      </button>
      {open && (
        <div ref={panel} id={id} popover="manual" class="pop__panel" role="group" aria-label={name}>
          {children}
        </div>
      )}
    </div>
  );
}
