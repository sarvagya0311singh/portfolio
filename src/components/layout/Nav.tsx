import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { m } from 'motion/react';
import { profile } from '@/content/profile';
import { useHeaderVisibility } from '@/hooks/useHeaderVisibility';
import { Button } from '@/components/primitives/Button';
import { ThemeToggle } from '@/components/widgets/ThemeToggle';
import { Close, Menu } from '@/components/icons';
import { cn } from '@/lib/cn';

const NAV_ITEMS = [
  { label: 'Work', to: '/work' },
  { label: 'About', to: '/about' },
  { label: 'Resume', to: '/resume' },
];

export function Nav() {
  const { scrolled, hidden } = useHeaderVisibility();
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/';
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  // On the home page the header is absent at the very top, then slides in on scroll.
  const showBar = !isHome || scrolled;
  const hideChrome = !open && ((isHome && !scrolled) || hidden);

  // Close the menu on route change and on browser back/forward.
  useEffect(() => setOpen(false), [location.pathname]);
  useEffect(() => {
    const onPop = () => setOpen(false);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Body-scroll lock + focus management + Escape + focus trap for the overlay.
  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const trigger = triggerRef.current;
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = 'hidden';

    const focusables = () =>
      Array.from(
        overlayRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        ) ?? []
      );
    focusables()[0]?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        return;
      }
      if (e.key === 'Tab') {
        const items = focusables();
        if (items.length === 0) return;
        const first = items[0]!;
        const last = items[items.length - 1]!;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      root.style.overflow = prevOverflow;
      (previouslyFocused ?? trigger)?.focus();
    };
  }, [open]);

  return (
    <header
      data-site-header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-[transform,background-color,border-color] duration-300 ease-[var(--ease-standard)]',
        hideChrome ? '-translate-y-full' : 'translate-y-0',
        showBar || open
          ? 'border-b border-hairline bg-canvas/80 backdrop-blur-md supports-[backdrop-filter]:bg-canvas/70'
          : 'border-b border-transparent bg-transparent'
      )}
    >
      <div className="mx-auto flex h-16 max-w-[87.5rem] items-center justify-between gap-4 px-[var(--spacing-gutter)]">
        <NavLink
          to="/"
          className="group flex items-center gap-2.5 font-mono text-sm"
          aria-label={`${profile.name} — home`}
        >
          <span className="grid h-7 w-7 place-items-center rounded-md border border-hairline-strong text-xs font-semibold tracking-tight text-fg transition-colors group-hover:border-accent group-hover:text-accent">
            {profile.shortName}
          </span>
          <span className="hidden text-secondary transition-colors group-hover:text-fg sm:inline">
            {profile.name}
          </span>
        </NavLink>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'rounded-full px-3 py-2 font-mono text-xs uppercase tracking-[0.08em] transition-colors',
                  isActive ? 'text-accent' : 'text-secondary hover:text-fg'
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle className="hidden sm:inline-flex" />
          <Button
            href={profile.resumePdf}
            external
            variant="secondary"
            size="sm"
            className="hidden lg:inline-flex"
          >
            Resume
          </Button>
          <button
            ref={triggerRef}
            type="button"
            className="grid h-11 w-11 place-items-center rounded-full text-fg md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <Close className="text-xl" /> : <Menu className="text-xl" />}
          </button>
        </div>
      </div>

      {open && (
        <m.div
          id="mobile-menu"
          ref={overlayRef}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 top-16 z-40 flex h-[calc(100dvh-4rem)] flex-col gap-2 bg-canvas px-[var(--spacing-gutter)] py-8 md:hidden"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'border-b border-hairline py-4 text-h3 font-medium',
                  isActive ? 'text-accent' : 'text-fg'
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              navigate('/#contact');
            }}
            className="border-b border-hairline py-4 text-left text-h3 font-medium text-fg"
          >
            Contact
          </button>
          <div className="mt-6">
            <ThemeToggle />
          </div>
        </m.div>
      )}
    </header>
  );
}
