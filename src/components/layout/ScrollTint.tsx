import { useEffect } from 'react';

const HERO_BG = '#120b08';

/**
 * Colour direction A, live: paints <main> with the colour of the section under
 * the middle of the screen, easing between neighbours across a band a quarter
 * of the viewport tall, so scrolling feels like moving along the table rather
 * than through stacked boxes. Also keeps the phone browser's theme colour in step.
 *
 * Sections opt in with `data-tone-bg` (see Section `tone`). Without JS each
 * section paints its own background instead (CSS fallback).
 * One rAF-throttled scroll handler; no React re-renders.
 */
export function ScrollTint({ enabled }: { enabled: boolean }) {
  useEffect(() => {
    const main = document.getElementById('main');
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const originalMeta = meta?.content;
    if (!enabled || !main) return;
    document.documentElement.classList.add('tint-live');

    let raf = 0;
    const update = () => {
      raf = 0;
      const stops: { top: number; bottom: number; rgb: number[] }[] = [];
      const hero = document.getElementById('hero');
      if (hero) stops.push(stop(hero, HERO_BG));
      document.querySelectorAll<HTMLElement>('[data-tone-bg]').forEach((el) => {
        stops.push(stop(el, el.dataset.toneBg!));
      });
      if (!stops.length) return;
      const ref = window.scrollY + window.innerHeight * 0.5;
      const w = window.innerHeight * 0.25;

      let rgb = stops[stops.length - 1]!.rgb;
      for (let i = 0; i < stops.length; i += 1) {
        const s = stops[i]!;
        const next = stops[i + 1];
        if (next && ref > s.bottom - w && ref < s.bottom + w) {
          const t = smooth((ref - (s.bottom - w)) / (2 * w));
          rgb = s.rgb.map((v, k) => v + (next.rgb[k]! - v) * t);
          break;
        }
        if (ref <= s.bottom) {
          rgb = s.rgb;
          break;
        }
      }
      const css = `rgb(${rgb.map((v) => Math.round(v)).join(' ')})`;
      main.style.backgroundColor = css;
      if (meta) meta.content = css;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      document.documentElement.classList.remove('tint-live');
      main.style.backgroundColor = '';
      if (meta && originalMeta) meta.content = originalMeta;
    };
  }, [enabled]);

  return null;
}

function stop(el: HTMLElement, hex: string) {
  const top = el.offsetTop;
  return { top, bottom: top + el.offsetHeight, rgb: toRgb(hex) };
}
function toRgb(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function smooth(t: number) {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}
