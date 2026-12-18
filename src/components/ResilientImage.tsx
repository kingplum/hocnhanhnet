import { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface ResilientImageProps {
  src?: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  fallbackLabel?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  sizes = '(max-width: 768px) 100vw, 800px',
  priority = false,
  fallbackLabel,
}: ResilientImageProps) {
  const [useRawFallback, setUseRawFallback] = useState(false);
  const [broken, setBroken] = useState(false);

  if (!src || broken) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-slate-100 text-slate-400 border border-slate-200 ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="w-6 h-6 mb-1 opacity-70 notranslate" />
        {fallbackLabel && <span className="text-xs font-medium px-2 text-center">{fallbackLabel}</span>}
      </div>
    );
  }

  const isLocalOptimizable =
    (src.startsWith('/assets/') || src.startsWith('/uploads/')) &&
    !src.toLowerCase().endsWith('.svg');

  const optimizedSrc =
    isLocalOptimizable && !useRawFallback
      ? `/api/img?src=${encodeURIComponent(src)}&w=1024`
      : src;

  const srcSet =
    isLocalOptimizable && !useRawFallback
      ? [320, 640, 1024, 1600]
          .map((w) => `/api/img?src=${encodeURIComponent(src)}&w=${w} ${w}w`)
          .join(', ')
      : undefined;

  return (
    <img
      src={optimizedSrc}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      alt={alt}
      referrerPolicy="no-referrer"
      decoding="async"
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      className={className}
      onError={() => {
        if (isLocalOptimizable && !useRawFallback) {
          setUseRawFallback(true);
        } else {
          setBroken(true);
        }
      }}
    />
  );
}
