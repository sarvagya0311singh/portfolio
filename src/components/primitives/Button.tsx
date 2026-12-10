import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { ArrowUpRight } from '@/components/icons';

type Variant = 'primary' | 'secondary' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

interface BaseProps {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  className?: string;
  children: ReactNode;
}

type ButtonProps = BaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'> & {
    href?: undefined;
  };

type LinkProps = BaseProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'children' | 'href'> & {
    href: string;
    external?: boolean;
  };

type Props = ButtonProps | LinkProps;

const variantClass: Record<Variant, string> = {
  primary: 'bg-fg text-canvas font-semibold hover:bg-accent hover:text-accent-fg',
  secondary:
    'border-2 border-hairline-strong text-fg font-semibold hover:border-fg hover:bg-[color-mix(in_srgb,var(--fg)_8%,transparent)]',
  ghost: 'text-secondary hover:text-fg hover:bg-elevated',
};

const sizeClass: Record<Size, string> = {
  sm: 'h-9 px-3.5 text-sm gap-1.5',
  md: 'h-11 px-5 text-[0.95rem] gap-2',
  lg: 'h-13 px-7 text-base gap-2',
};

const base =
  'inline-flex select-none items-center justify-center rounded-full min-h-[44px] [transition:background-color_200ms_ease,color_200ms_ease,border-color_200ms_ease,transform_160ms_var(--ease-out-quart)] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50';

export function Button(props: Props) {
  const {
    variant = 'primary',
    size = 'md',
    loading = false,
    iconLeft,
    iconRight,
    className,
    children,
  } = props;

  const classes = cn(base, variantClass[variant], sizeClass[size], className);

  const inner = (
    <>
      {loading && <Spinner />}
      {!loading && iconLeft}
      <span>{children}</span>
      {!loading && iconRight}
    </>
  );

  if (props.href !== undefined) {
    const { href, external, ...rest } = props as LinkProps;
    const externalAttrs = external
      ? { target: '_blank', rel: 'noopener noreferrer' }
      : {};
    return (
      <a href={href} className={classes} {...externalAttrs} {...stripBase(rest)}>
        {loading && <Spinner />}
        {!loading && iconLeft}
        <span>{children}</span>
        {external ? (
          <>
            <ArrowUpRight className="text-[0.85em]" />
            <span className="sr-only"> (opens in a new tab)</span>
          </>
        ) : (
          !loading && iconRight
        )}
      </a>
    );
  }

  const { type = 'button', disabled, ...rest } = props as ButtonProps;
  return (
    <button type={type} disabled={disabled ?? loading} className={classes} {...stripBase(rest)}>
      {inner}
    </button>
  );
}

/** Remove the presentational props so only DOM attributes are spread. */
function stripBase<T extends Record<string, unknown>>(props: T) {
  const { variant, size, loading, iconLeft, iconRight, children, ...domProps } = props as T &
    BaseProps;
  return domProps;
}

function Spinner() {
  return (
    <span
      className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
      aria-hidden="true"
    />
  );
}
