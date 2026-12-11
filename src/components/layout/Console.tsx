import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { profile } from '@/content/profile';
import { projects } from '@/content/projects';
import { journey } from '@/content/journey';
import { skills } from '@/content/skills';
import { formatMonthYear } from '@/lib/format';
import { cn } from '@/lib/cn';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { ACHIEVEMENTS, unlock, unlocked } from '@/lib/achievements';

/**
 * The scorer's console: an easter egg for the engineers who visit. Press ` (or
 * the corner button) and type `help`. Every answer is read from the same
 * content files the page renders, so nothing here can drift from the site.
 * `rack` re-racks the hero table and breaks again.
 *
 * A real dialog: focus moves to the prompt, Esc or `exit` closes it and focus
 * returns to whatever opened it. ↑/↓ walk the history, Tab completes a command.
 */

type Line = { kind: 'in' | 'out' | 'err'; body: ReactNode };

const COMMANDS = [
  'help',
  'whoami',
  'about',
  'journey',
  'projects',
  'open',
  'skills',
  'contact',
  'resume',
  'rack',
  'achievements',
  'clear',
  'exit',
] as const;

const PROMPT = 'guest@the-hall:~$';

export function Console() {
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);
  const [value, setValue] = useState('');
  const history = useRef<string[]>([]);
  const cursor = useRef(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const navigate = useNavigate();
  const reducedMotion = usePrefersReducedMotion();

  // Getting noticed: on a first visit the button slides in reading "Try the
  // console", then settles to "Console"; a ring pings now and every 30s until
  // the console has been opened once (remembered per browser).
  const [seen, setSeen] = useState(true);
  const [intro, setIntro] = useState(false);
  const [pinging, setPinging] = useState(false);
  // Past the hero the pill shrinks to its badge, so it never sits over content
  // you're reading or playing (it opens back out on hover/focus).
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    let opened = false;
    try {
      opened = localStorage.getItem('hall-console-opened') === '1';
    } catch {
      /* storage blocked: treat as a first visit */
    }
    setSeen(opened);
    if (opened || reducedMotion) return;
    const timers: number[] = [];
    const ping = () => {
      setPinging(true);
      timers.push(window.setTimeout(() => setPinging(false), 3400));
    };
    setIntro(true);
    timers.push(window.setTimeout(ping, 2300));
    timers.push(window.setTimeout(() => setIntro(false), 7000));
    const every = window.setInterval(ping, 30000);
    return () => {
      timers.forEach(clearTimeout);
      clearInterval(every);
    };
  }, [reducedMotion]);

  const show = useCallback(() => {
    returnTo.current = document.activeElement as HTMLElement | null;
    setOpen(true);
    setSeen(true);
    // after the dialog is up, so its toast doesn't fight the focus move
    window.setTimeout(() => unlock('console'), 400);
    setIntro(false);
    setPinging(false);
    try {
      localStorage.setItem('hall-console-opened', '1');
    } catch {
      /* fine: it just pings again next visit */
    }
  }, []);
  const hide = useCallback(() => {
    setOpen(false);
    returnTo.current?.focus?.();
  }, []);

  // ` or ~ toggles, unless the visitor is typing somewhere else.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing =
        t.closest('input, textarea, [contenteditable="true"]') && t !== inputRef.current;
      if ((e.key === '`' || e.key === '~') && !typing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        if (open) hide();
        else show();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, show, hide]);

  useEffect(() => {
    if (!open) return;
    if (lines.length === 0) {
      setLines([
        {
          kind: 'out',
          body: `Welcome to the hall. You're talking to ${profile.name}'s portfolio.`,
        },
        { kind: 'out', body: 'Type help to see what you can ask. Esc closes.' },
      ]);
    }
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [open, lines.length]);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight });
  }, [lines]);

  const run = (raw: string) => {
    const [cmd = '', ...args] = raw.trim().split(/\s+/);
    const out = (body: ReactNode, kind: Line['kind'] = 'out'): Line => ({ kind, body });
    const res: Line[] = [];
    switch (cmd.toLowerCase()) {
      case '':
        break;
      case 'help':
        res.push(
          out(
            <ul className="grid gap-x-6 sm:grid-cols-2">
              {[
                ['whoami', 'name and role'],
                ['about', 'the short version'],
                ['journey', 'where I have been'],
                ['projects', 'what I have built'],
                ['open <name>', 'open a case study'],
                ['skills', 'the tools on the table'],
                ['contact', 'how to reach me'],
                ['resume', 'download the CV'],
                ['rack', 'restart the snooker table'],
                ['achievements', 'what you have unlocked'],
                ['clear · exit', 'tidy up · close'],
              ].map(([c, d]) => (
                <li key={c}>
                  <span className="text-[var(--ball-yellow)]">{c}</span>
                  <span className="text-[#8fa396]"> · {d}</span>
                </li>
              ))}
            </ul>
          )
        );
        break;
      case 'whoami':
        res.push(out(`${profile.name}. ${profile.role}. ${profile.location}.`));
        break;
      case 'about':
        res.push(out(profile.bioShort));
        break;
      case 'journey':
        journey.forEach((j) =>
          res.push(
            out(`${formatMonthYear(j.start)} – ${formatMonthYear(j.end)}  ${j.title}, ${j.org}`)
          )
        );
        break;
      case 'projects':
        projects
          .filter((p) => p.featured)
          .forEach((p) =>
            res.push(
              out(
                <span>
                  <span className="text-[var(--ball-yellow)]">{p.slug}</span> · {p.title}:{' '}
                  {p.tagline}
                </span>
              )
            )
          );
        res.push(out('Type open <name> to read one, e.g. open ' + (projects[0]?.slug ?? '')));
        break;
      case 'open': {
        const q = (args[0] ?? '').toLowerCase();
        const p = projects.find((x) => x.slug === q || x.title.toLowerCase().startsWith(q));
        if (!q || !p) res.push(out(`open: no project called "${q}". Try projects.`, 'err'));
        else {
          res.push(out(`Opening ${p.title}…`));
          setTimeout(() => {
            setOpen(false);
            navigate(`/work/${p.slug}`);
          }, 350);
        }
        break;
      }
      case 'skills':
        skills.forEach((g) =>
          res.push(
            out(
              <span>
                <span className="text-[var(--ball-yellow)]">{g.name}</span> ·{' '}
                {g.items.map((i) => i.name).join(', ')}
              </span>
            )
          )
        );
        break;
      case 'contact':
        res.push(
          out(
            <span>
              <a className="underline underline-offset-4" href={`mailto:${profile.email}`}>
                {profile.email}
              </a>
            </span>
          )
        );
        profile.socials.forEach((s) =>
          res.push(
            out(
              <a
                className="underline underline-offset-4"
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {s.label} · @{s.handle}
              </a>
            )
          )
        );
        break;
      case 'resume':
        window.open(profile.resumePdf, '_blank', 'noopener');
        res.push(out('Opening the CV in a new tab.'));
        break;
      case 'rack':
        res.push(out('Racking up a fresh table…'));
        setTimeout(() => {
          hide();
          if (window.location.pathname !== '/') navigate('/');
          setTimeout(() => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            window.dispatchEvent(new Event('hall:rerack'));
          }, 60);
        }, 300);
        break;
      case 'achievements': {
        const have = unlocked();
        res.push(out(`${have.size} of ${ACHIEVEMENTS.length} unlocked.`));
        ACHIEVEMENTS.forEach((ac) =>
          res.push(
            out(
              <span>
                <span className={have.has(ac.id) ? 'text-[var(--ball-yellow)]' : 'text-[#5f6b63]'}>
                  {have.has(ac.id) ? '●' : '○'} {ac.title}
                </span>
                <span className="text-[#8fa396]"> · {ac.description}</span>
              </span>
            )
          )
        );
        break;
      }
      case 'clear':
        setLines([]);
        return;
      case 'exit':
        hide();
        return;
      case 'sudo':
        res.push(out('Nice try. The referee has the final say.', 'err'));
        break;
      default:
        res.push(out(`${cmd}: command not found. Type help.`, 'err'));
    }
    setLines((prev) => [...prev, { kind: 'in', body: raw }, ...res]);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      hide();
    } else if (e.key === 'Enter') {
      if (value.trim()) history.current.unshift(value);
      cursor.current = -1;
      run(value);
      setValue('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      cursor.current = Math.min(history.current.length - 1, cursor.current + 1);
      setValue(history.current[cursor.current] ?? '');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      cursor.current = Math.max(-1, cursor.current - 1);
      setValue(cursor.current === -1 ? '' : (history.current[cursor.current] ?? ''));
    } else if (e.key === 'Tab') {
      const match = COMMANDS.find((c) => value && c.startsWith(value.toLowerCase()));
      if (match) {
        e.preventDefault();
        setValue(match + (match === 'open' ? ' ' : ''));
      }
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={show}
        aria-label="Open the console"
        aria-haspopup="dialog"
        title="Console (press ` anywhere)"
        className={cn(
          'console-trigger',
          intro && 'is-intro',
          pinging && 'is-pinging',
          seen && 'is-seen',
          compact && 'is-compact'
        )}
      >
        <span className="console-trigger__badge" aria-hidden="true">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m5 7 5 5-5 5" />
          </svg>
          <span className="console-caret" />
        </span>
        <span className="console-trigger__text">
          <span className="console-trigger__label">{intro ? 'Try the console' : 'Console'}</span>
          <kbd className="console-trigger__kbd" aria-hidden="true">
            `
          </kbd>
        </span>
      </button>

      {open && (
        <div
          className="console-backdrop fixed inset-0 z-[90] grid place-items-center bg-[rgb(0_0_0_/_0.55)] p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) hide();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Console"
            className="console-panel flex h-[min(34rem,80svh)] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-[#05080a] font-mono text-[0.875rem] text-ivory shadow-[0_40px_80px_-20px_rgb(0_0_0_/_0.8)] ring-1 ring-[rgb(244_237_218_/_0.14)]"
          >
            <div className="flex items-center justify-between border-b border-[rgb(244_237_218_/_0.1)] px-4 py-2.5">
              <span className="flex items-center gap-2 text-xs text-[#8fa396]">
                <span className="ball h-2.5 w-2.5" />
                <span
                  className="ball h-2.5 w-2.5"
                  style={{ '--ball': 'var(--ball-yellow)' } as CSSProperties}
                />
                <span
                  className="ball h-2.5 w-2.5"
                  style={{ '--ball': 'var(--ball-green)' } as CSSProperties}
                />
                <span className="ml-2">the-hall · console</span>
              </span>
              <button
                type="button"
                onClick={hide}
                className="grid h-9 min-w-9 place-items-center rounded-md px-2 text-xs text-[#c3cbbb] hover:bg-[rgb(244_237_218_/_0.08)] hover:text-ivory"
              >
                Esc
              </button>
            </div>
            <div
              ref={bodyRef}
              className="flex-1 space-y-1.5 overflow-y-auto px-4 py-3 leading-relaxed"
              aria-live="polite"
            >
              {lines.map((l, i) => (
                <div
                  key={i}
                  className={
                    l.kind === 'err'
                      ? 'text-[#ff9b9b]'
                      : l.kind === 'in'
                        ? 'text-ivory'
                        : 'text-[#c3cbbb]'
                  }
                >
                  {l.kind === 'in' && <span className="text-[#57c486]">{PROMPT} </span>}
                  {l.body}
                </div>
              ))}
            </div>
            <label className="flex items-center gap-2 border-t border-[rgb(244_237_218_/_0.1)] px-4 py-3">
              <span className="shrink-0 text-[#57c486]">{PROMPT}</span>
              <input
                ref={inputRef}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onKeyDown={onKeyDown}
                aria-label="Console command"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                className="min-w-0 flex-1 bg-transparent text-ivory caret-[var(--ball-yellow)] outline-none"
              />
            </label>
          </div>
        </div>
      )}
    </>
  );
}
