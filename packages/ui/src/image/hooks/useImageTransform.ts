import { useCallback, useState } from 'react';
import type { ImageTransform } from '../types';

const DEFAULT_TRANSFORM: ImageTransform = {
  scale: 1,
  rotate: 0,
  flipX: false,
  flipY: false,
  x: 0,
  y: 0,
};

const MIN_SCALE = 0.25;
const MAX_SCALE = 10;
const SCALE_STEP = 0.25;

export function useImageTransform() {
  const [transform, setTransform] = useState<ImageTransform>(DEFAULT_TRANSFORM);

  const onZoomIn = useCallback(() => {
    setTransform((prev) => ({
      ...prev,
      scale: Math.min(prev.scale + SCALE_STEP, MAX_SCALE),
    }));
  }, []);

  const onZoomOut = useCallback(() => {
    setTransform((prev) => ({
      ...prev,
      scale: Math.max(prev.scale - SCALE_STEP, MIN_SCALE),
    }));
  }, []);

  const onRotateLeft = useCallback(() => {
    setTransform((prev) => ({
      ...prev,
      rotate: prev.rotate - 90,
    }));
  }, []);

  const onRotateRight = useCallback(() => {
    setTransform((prev) => ({
      ...prev,
      rotate: prev.rotate + 90,
    }));
  }, []);

  const onFlipX = useCallback(() => {
    setTransform((prev) => ({ ...prev, flipX: !prev.flipX }));
  }, []);

  const onFlipY = useCallback(() => {
    setTransform((prev) => ({ ...prev, flipY: !prev.flipY }));
  }, []);

  const onReset = useCallback(() => {
    setTransform(DEFAULT_TRANSFORM);
  }, []);

  const updatePosition = useCallback((x: number, y: number) => {
    setTransform((prev) => ({ ...prev, x, y }));
  }, []);

  const updateScale = useCallback((scale: number, x?: number, y?: number) => {
    setTransform((prev) => ({
      ...prev,
      scale: Math.min(Math.max(scale, MIN_SCALE), MAX_SCALE),
      ...(x !== undefined && y !== undefined ? { x, y } : {}),
    }));
  }, []);

  return {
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
  };
}
