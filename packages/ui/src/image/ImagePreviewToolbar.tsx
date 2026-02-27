'use client';

import { cn } from '@retouch-flow/utils';
import {
  Download,
  FlipHorizontal2,
  FlipVertical2,
  Minus,
  Plus,
  RotateCcw,
  RotateCw,
  RefreshCw,
} from 'lucide-react';
import type { ImagePreviewToolbarProps } from './types';

export function ImagePreviewToolbar({
  transform,
  actions,
  toolbarRender,
}: ImagePreviewToolbarProps) {
  const scalePercent = `${Math.round(transform.scale * 100)}%`;

  const btnClass =
    'flex h-9 w-9 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/20 hover:text-white';

  const original = (
    <div className="flex items-center gap-1">
      <button
        type="button"
        className={btnClass}
        onClick={actions.onZoomOut}
        title="Zoom out"
      >
        <Minus size={18} />
      </button>
      <span className="min-w-[3.5rem] select-none text-center text-sm text-white/90">
        {scalePercent}
      </span>
      <button
        type="button"
        className={btnClass}
        onClick={actions.onZoomIn}
        title="Zoom in"
      >
        <Plus size={18} />
      </button>

      <div className="mx-1 h-5 w-px bg-white/20" />

      <button
        type="button"
        className={btnClass}
        onClick={actions.onRotateLeft}
        title="Rotate left"
      >
        <RotateCcw size={18} />
      </button>
      <button
        type="button"
        className={btnClass}
        onClick={actions.onRotateRight}
        title="Rotate right"
      >
        <RotateCw size={18} />
      </button>

      <div className="mx-1 h-5 w-px bg-white/20" />

      <button
        type="button"
        className={cn(btnClass, transform.flipX && 'bg-white/20 text-white')}
        onClick={actions.onFlipX}
        title="Flip horizontal"
      >
        <FlipHorizontal2 size={18} />
      </button>
      <button
        type="button"
        className={cn(btnClass, transform.flipY && 'bg-white/20 text-white')}
        onClick={actions.onFlipY}
        title="Flip vertical"
      >
        <FlipVertical2 size={18} />
      </button>

      <div className="mx-1 h-5 w-px bg-white/20" />

      <button
        type="button"
        className={btnClass}
        onClick={actions.onDownload}
        title="Download"
      >
        <Download size={18} />
      </button>
      <button
        type="button"
        className={btnClass}
        onClick={actions.onReset}
        title="Reset"
      >
        <RefreshCw size={18} />
      </button>
    </div>
  );

  const content = toolbarRender
    ? toolbarRender(original, { actions, transform })
    : original;

  return (
    <div className="pointer-events-auto flex items-center justify-center rounded-full bg-black/60 px-3 py-1.5 backdrop-blur-sm">
      {content}
    </div>
  );
}
