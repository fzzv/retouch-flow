import { useCallback, useEffect, useRef } from 'react';
import type { ImageTransform } from '../types';

interface UsePanZoomOptions {
  transform: ImageTransform;
  updatePosition: (x: number, y: number) => void;
  updateScale: (scale: number, x?: number, y?: number) => void;
  onReset: () => void;
}

const WHEEL_SCALE_FACTOR = 0.001;

export function usePanZoom({
  transform,
  updatePosition,
  updateScale,
  onReset,
}: UsePanZoomOptions) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const lastTransform = useRef({ x: 0, y: 0 });

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (transform.scale <= 1) return;
      e.preventDefault();
      isDragging.current = true;
      dragStart.current = { x: e.clientX, y: e.clientY };
      lastTransform.current = { x: transform.x, y: transform.y };
    },
    [transform.scale, transform.x, transform.y],
  );

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging.current) return;
      const dx = e.clientX - dragStart.current.x;
      const dy = e.clientY - dragStart.current.y;
      updatePosition(lastTransform.current.x + dx, lastTransform.current.y + dy);
    },
    [updatePosition],
  );

  const handleMouseUp = useCallback(() => {
    isDragging.current = false;
  }, []);

  const handleWheel = useCallback(
    (e: WheelEvent) => {
      e.preventDefault();
      const delta = -e.deltaY * WHEEL_SCALE_FACTOR;
      const newScale = transform.scale + delta * transform.scale;
      updateScale(newScale);
    },
    [transform.scale, updateScale],
  );

  const handleDoubleClick = useCallback(() => {
    if (transform.scale !== 1) {
      onReset();
    } else {
      updateScale(2);
    }
  }, [transform.scale, onReset, updateScale]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.addEventListener('wheel', handleWheel, { passive: false });
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      container.removeEventListener('wheel', handleWheel);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleWheel, handleMouseMove, handleMouseUp]);

  return {
    containerRef,
    handleMouseDown,
    handleDoubleClick,
  };
}
