import { useTheme, type ThemeChoice } from '@/hooks/useTheme';
import { Monitor, Moon, Sun } from '@/components/icons';
import { cn } from '@/lib/cn';

const OPTIONS: { value: ThemeChoice; label: string; Icon: typeof Sun }[] = [
  { value: 'system', label: 'System theme', Icon: Monitor },
  { value: 'light', label: 'Light theme', Icon: Sun },
  { value: 'dark', label: 'Dark theme', Icon: Moon },
];

/**
 * Three-state theme control (system / light / dark) as an accessible radio group.
 * State is carried by aria-checked and a filled indicator, never by colour alone.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { choice, setChoice } = useTheme();

  return (
    <div
      role="radiogroup"
      aria-label="Colour theme"
      className={cn(
        'inline-flex items-center gap-0.5 rounded-full border border-hairline p-0.5',
        className
      )}
    >
      {OPTIONS.map(({ value, label, Icon }) => {
        const checked = choice === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={checked}
            aria-label={label}
            title={label}
            onClick={() => setChoice(value)}
            className={cn(
              'grid h-8 w-8 place-items-center rounded-full text-[1rem] transition-colors',
              checked ? 'bg-elevated text-accent' : 'text-muted hover:text-fg'
            )}
          >
            <Icon />
          </button>
        );
      })}
    </div>
  );
}
