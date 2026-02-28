'use client';

import { useCallback, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { cn } from '@retouch-flow/utils';

export default function BeforeAfterSlider() {
  const t = useTranslations('Landing.BeforeAfter');
  const [position, setPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  const updatePosition = useCallback((clientX: number) => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const x = clientX - rect.left;
    const percent = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setPosition(percent);
  }, []);

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      isDragging.current = true;
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
      updatePosition(e.clientX);
    },
    [updatePosition],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging.current) return;
      updatePosition(e.clientX);
    },
    [updatePosition],
  );

  const onPointerUp = useCallback(() => {
    isDragging.current = false;
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative aspect-[16/10] w-full max-w-2xl cursor-ew-resize select-none overflow-hidden rounded-2xl border border-base-content/10"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
    >
      {/* "Before" image (full background) */}
      <div className="absolute inset-0 bg-gradient-to-br from-base-300 via-base-200 to-base-300">
        <div className="flex size-full items-center justify-center">
          <div className="space-y-3 text-center opacity-50">
            <div className="mx-auto size-16 rounded-full bg-base-content/10" />
            <div className="mx-auto h-3 w-24 rounded bg-base-content/10" />
            <div className="mx-auto h-3 w-16 rounded bg-base-content/10" />
          </div>
        </div>
      </div>

      {/* "After" image (clipped overlay) */}
      <div
        className="absolute inset-0 bg-gradient-to-br from-primary/20 via-secondary/20 to-accent/20"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <div className="flex size-full items-center justify-center">
          <div className="space-y-3 text-center">
            <div className="mx-auto size-16 rounded-full bg-gradient-to-br from-primary to-secondary" />
            <div className="mx-auto h-3 w-24 rounded bg-gradient-to-r from-primary to-secondary" />
            <div className="mx-auto h-3 w-16 rounded bg-gradient-to-r from-secondary to-accent" />
          </div>
        </div>
      </div>

      {/* Slider handle */}
      <div
        className="absolute top-0 bottom-0 z-10 w-0.5 bg-white"
        style={{ left: `${position}%` }}
      >
        <div className="absolute top-1/2 left-1/2 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-base-100/80 shadow-lg backdrop-blur-sm">
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            className="text-white"
          >
            <path
              d="M4 8H12M4 8L6 6M4 8L6 10M12 8L10 6M12 8L10 10"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      {/* Labels */}
      <div
        className={cn(
          'absolute top-3 left-3 rounded-full bg-base-100/70 px-3 py-1 text-xs font-medium backdrop-blur-sm',
          position < 15 && 'opacity-0',
        )}
      >
        {t('before')}
      </div>
      <div
        className={cn(
          'absolute top-3 right-3 rounded-full bg-base-100/70 px-3 py-1 text-xs font-medium backdrop-blur-sm',
          position > 85 && 'opacity-0',
        )}
      >
        {t('after')}
      </div>
    </div>
  );
}
