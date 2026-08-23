import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

interface ImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  aspectRatio?: string;
  priority?: boolean;
  sources?: { srcSet: string; type: string }[];
  blurDataURL?: string;
  className?: string;
}

/**
 * One image primitive used everywhere. Reserves space via width/height or
 * aspect-ratio (zero CLS), lazy-loads below the fold, and layers AVIF/WebP sources
 * with a blur-up placeholder. Decorative images pass alt="".
 */
export function Media({
  src,
  alt,
  width,
  height,
  aspectRatio,
  priority = false,
  sources,
  blurDataURL,
  className,
}: ImageProps) {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const decorative = alt === '';

  // Catch images that finished loading (e.g. from cache) before onLoad attached.
  useEffect(() => {
    if (imgRef.current?.complete) setLoaded(true);
  }, [src]);

  // The fade-in is only meaningful with a blur-up placeholder; without one the
  // image shows immediately (and stays visible with JS disabled).
  const visible = !blurDataURL || loaded;

  return (
    <span
      className={cn('relative block overflow-hidden bg-elevated', className)}
      style={aspectRatio ? { aspectRatio } : undefined}
    >
      {blurDataURL && !loaded && (
        <span
          aria-hidden="true"
          className="absolute inset-0 scale-105 bg-cover bg-center blur-lg"
          style={{ backgroundImage: `url(${blurDataURL})` }}
        />
      )}
      <picture>
        {sources?.map((s) => (
          <source key={s.type} srcSet={s.srcSet} type={s.type} />
        ))}
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          fetchPriority={priority ? 'high' : 'auto'}
          onLoad={() => setLoaded(true)}
          aria-hidden={decorative || undefined}
          className={cn(
            'h-full w-full object-cover transition-opacity duration-500',
            visible ? 'opacity-100' : 'opacity-0'
          )}
        />
      </picture>
    </span>
  );
}

interface VideoProps {
  src: string;
  poster?: string;
  aspectRatio?: string;
  className?: string;
  label?: string;
}

/**
 * Autoplaying preview video that respects reduced-motion, Save-Data, and
 * viewport visibility — it only plays when in view, unmuted-motion is allowed,
 * and the connection is not metered. Paused when scrolled away.
 */
export function Video({ src, poster, aspectRatio = '16 / 10', className, label }: VideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const saveData =
      typeof navigator !== 'undefined' &&
      'connection' in navigator &&
      Boolean((navigator as { connection?: { saveData?: boolean } }).connection?.saveData);

    if (reduced || saveData) return; // keep poster only

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) void el.play().catch(() => undefined);
          else el.pause();
        }
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  return (
    <video
      ref={ref}
      poster={poster}
      muted
      loop
      playsInline
      preload="metadata"
      aria-label={label}
      className={cn('block h-full w-full object-cover', className)}
      style={{ aspectRatio }}
    >
      <source src={src} type="video/mp4" />
    </video>
  );
}
