import { useCallback, useEffect, useState } from 'react';

export type ImageLoadStatus = 'loading' | 'loaded' | 'error';

export function useImageLoad(src?: string) {
  const [status, setStatus] = useState<ImageLoadStatus>('loading');

  useEffect(() => {
    if (!src) {
      setStatus('error');
      return;
    }

    setStatus('loading');
    const img = new window.Image();
    img.src = src;

    if (img.complete) {
      setStatus('loaded');
      return;
    }

    img.onload = () => setStatus('loaded');
    img.onerror = () => setStatus('error');

    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, [src]);

  const retry = useCallback(() => {
    if (src) {
      setStatus('loading');
      const img = new window.Image();
      img.src = `${src}${src.includes('?') ? '&' : '?'}_t=${Date.now()}`;
      img.onload = () => setStatus('loaded');
      img.onerror = () => setStatus('error');
    }
  }, [src]);

  return { status, retry };
}
