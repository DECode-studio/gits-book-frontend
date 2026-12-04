'use client';

import React, { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { resolveCoverSrc } from '@/lib/api-client';

interface CoverImageProps {
  src?: string | null;
  alt: string;
  className?: string;
}

export function CoverImage({ src, alt, className = 'h-14 w-10' }: CoverImageProps) {
  const [hasError, setHasError] = useState(false);
  const resolved = resolveCoverSrc(src);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!resolved || hasError) {
    return (
      <div
        className={`flex items-center justify-center rounded-md border border-slate-200 bg-slate-100 text-slate-400 ${className}`}
        aria-label={alt}
      >
        <BookOpen className="h-5 w-5" />
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={alt}
      onError={() => setHasError(true)}
      className={`rounded-md border border-slate-200 bg-slate-100 object-cover ${className}`}
    />
  );
}
