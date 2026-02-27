'use client';

import { cn } from '@retouch-flow/utils';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useCallback, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import type { ImagePreviewProps, PreviewActions } from './types';
import { ImagePreviewToolbar } from './ImagePreviewToolbar';
import { useImageTransform } from './hooks/useImageTransform';
import { usePanZoom } from './hooks/usePanZoom';

export function ImagePreview({
  visible,
  src,
  alt,
  onClose,
  toolbarRender,
  maskClassName,
  images,
  currentIndex = 0,
  onIndexChange,
}: ImagePreviewProps) {
  const {
    transform,
    onZoomIn,
    onZoomOut,
    onRotateLeft,
    onRotateRight,
    onFlipX,
    onFlipY,
    onReset,
    updatePosition,
    updateScale,
  } = useImageTransform();

  const isGroup = images && images.length > 1;
  const currentSrc = isGroup ? images[currentIndex] : src;

  const onDownload = useCallback(() => {
    if (!currentSrc) return;
    const a = document.createElement('a');
    a.href = currentSrc;
    a.download = currentSrc.split('/').pop() || 'image';
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }, [currentSrc]);

  const actions: PreviewActions = useMemo(
    () => ({
      onZoomIn,
      onZoomOut,
      onRotateLeft,
      onRotateRight,
      onFlipX,
      onFlipY,
      onReset,
      onDownload,
      onClose,
    }),
    [onZoomIn, onZoomOut, onRotateLeft, onRotateRight, onFlipX, onFlipY, onReset, onDownload, onClose],
  );

  const goPrev = useCallback(() => {
    if (!isGroup) return;
    onReset();
    onIndexChange?.(currentIndex <= 0 ? images.length - 1 : currentIndex - 1);
  }, [isGroup, currentIndex, images, onIndexChange, onReset]);

  const goNext = useCallback(() => {
    if (!isGroup) return;
    onReset();
    onIndexChange?.(currentIndex >= images.length - 1 ? 0 : currentIndex + 1);
  }, [isGroup, currentIndex, images, onIndexChange, onReset]);

  // Keyboard shortcuts
  useEffect(() => {
    if (!visible) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'Escape':
          onClose();
          break;
        case 'ArrowLeft':
          goPrev();
          break;
        case 'ArrowRight':
          goNext();
          break;
        case '+':
        case '=':
          onZoomIn();
          break;
        case '-':
          onZoomOut();
          break;
        case '0':
          onReset();
          break;
        case 'r':
        case 'R':
          if (e.shiftKey) {
            onRotateLeft();
          } else {
            onRotateRight();
          }
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [visible, onClose, goPrev, goNext, onZoomIn, onZoomOut, onReset, onRotateLeft, onRotateRight]);

  // Lock body scroll
  useEffect(() => {
    if (!visible) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [visible]);

  // Reset transform on src change
  useEffect(() => {
    onReset();
  }, [currentSrc, onReset]);

  const { containerRef, handleMouseDown, handleDoubleClick } = usePanZoom({
    transform,
    updatePosition,
    updateScale,
    onReset,
  });

  if (!visible) return null;

  const imageStyle = {
    transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale}) rotate(${transform.rotate}deg) scaleX(${transform.flipX ? -1 : 1}) scaleY(${transform.flipY ? -1 : 1})`,
    transition: 'transform 0.15s ease-out',
    cursor: transform.scale > 1 ? 'grab' : 'default',
    maxWidth: '90vw',
    maxHeight: '85vh',
  };

  const navBtnClass =
    'absolute top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white/80 transition-colors hover:bg-black/60 hover:text-white';

  return createPortal(
    <div
      className={cn(
        'fixed inset-0 z-[9999] flex items-center justify-center',
        maskClassName,
      )}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Close button */}
      <button
        type="button"
        className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/40 text-white/80 transition-colors hover:bg-black/60 hover:text-white"
        onClick={onClose}
      >
        <X size={20} />
      </button>

      {/* Navigation arrows */}
      {isGroup && (
        <>
          <button
            type="button"
            className={cn(navBtnClass, 'left-4')}
            onClick={goPrev}
          >
            <ChevronLeft size={24} />
          </button>
          <button
            type="button"
            className={cn(navBtnClass, 'right-4')}
            onClick={goNext}
          >
            <ChevronRight size={24} />
          </button>
        </>
      )}

      {/* Counter */}
      {isGroup && (
        <div className="absolute left-1/2 top-4 z-10 -translate-x-1/2 rounded-full bg-black/40 px-3 py-1 text-sm text-white/80">
          {currentIndex + 1} / {images.length}
        </div>
      )}

      {/* Image */}
      <div
        ref={containerRef}
        className="relative z-[1] flex items-center justify-center"
        onMouseDown={handleMouseDown}
        onDoubleClick={handleDoubleClick}
      >
        {currentSrc && (
          <img
            src={currentSrc}
            alt={alt || ''}
            style={imageStyle}
            className="select-none rounded"
            draggable={false}
          />
        )}
      </div>

      {/* Toolbar */}
      <div className="pointer-events-none absolute bottom-6 left-1/2 z-10 -translate-x-1/2">
        <ImagePreviewToolbar
          transform={transform}
          actions={actions}
          toolbarRender={toolbarRender}
        />
      </div>
    </div>,
    document.body,
  );
}
