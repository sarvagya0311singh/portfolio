import { useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface SlidingTabItem<K extends string> {
  key: K;
  label: ReactNode;
  /** Small trailing detail, e.g. a count. */
  meta?: ReactNode;
  /** id of the panel this tab controls (tabs mode). */
  controls?: string;
}

/**
 * A row of pills with one highlight that slides to the selected item (transform
 * + width, measured from the DOM, so it works even when the row wraps).
 *
 * - mode "tabs": a real tablist (role=tab, aria-selected, roving tabindex,
 *   ←/→/Home/End move and select).
 * - mode "toggle": a group of pressed-state buttons (e.g. filters).
 */
export function SlidingTabs<K extends string>({
  items,
  value,
  onChange,
  label,
  mode = 'toggle',
  className,
  idPrefix,
}: {
  items: SlidingTabItem<K>[];
  value: K;
  onChange: (k: K) => void;
  label: string;
  mode?: 'tabs' | 'toggle';
  className?: string;
  idPrefix?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef(new Map<K, HTMLButtonElement>());
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const el = btnRefs.current.get(value);
      if (!el) return;
      setBox({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (wrapRef.current) ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, [value, items.length]);

  const onKey = (e: KeyboardEvent) => {
    if (mode !== 'tabs') return;
    const i = items.findIndex((t) => t.key === value);
    let next = -1;
    if (e.key === 'ArrowRight') next = (i + 1) % items.length;
    else if (e.key === 'ArrowLeft') next = (i - 1 + items.length) % items.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = items.length - 1;
    if (next < 0) return;
    e.preventDefault();
    const k = items[next]!.key;
    onChange(k);
    btnRefs.current.get(k)?.focus();
  };

  return (
    <div
      ref={wrapRef}
      role={mode === 'tabs' ? 'tablist' : 'group'}
      aria-label={label}
      onKeyDown={onKey}
      className={cn('sliding-tabs', className)}
    >
      <span
        aria-hidden="true"
        className="sliding-tabs__pill"
        style={
          box
            ? {
                transform: `translate(${box.x}px, ${box.y}px)`,
                width: box.w,
                height: box.h,
                opacity: 1,
              }
            : { opacity: 0 }
        }
      />
      {items.map((t) => {
        const on = t.key === value;
        return (
          <button
            key={t.key}
            ref={(el) => {
              if (el) btnRefs.current.set(t.key, el);
              else btnRefs.current.delete(t.key);
            }}
            type="button"
            id={idPrefix ? `${idPrefix}-tab-${t.key}` : undefined}
            role={mode === 'tabs' ? 'tab' : undefined}
            aria-selected={mode === 'tabs' ? on : undefined}
            aria-controls={mode === 'tabs' ? t.controls : undefined}
            aria-pressed={mode === 'toggle' ? on : undefined}
            tabIndex={mode === 'tabs' ? (on ? 0 : -1) : undefined}
            onClick={() => onChange(t.key)}
            className={cn('sliding-tabs__btn', on && 'is-on')}
          >
            {t.label}
            {t.meta !== undefined && <span className="sliding-tabs__meta">{t.meta}</span>}
          </button>
        );
      })}
    </div>
  );
}
