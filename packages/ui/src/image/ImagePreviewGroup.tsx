'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import type { ImagePreviewGroupProps, PreviewConfig } from './types';
import { ImagePreviewContext } from './ImagePreviewContext';
import { ImagePreview } from './ImagePreview';

export function ImagePreviewGroup({
  children,
  preview = true,
}: ImagePreviewGroupProps) {
  const [visible, setVisible] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const itemsRef = useRef<Map<string, string>>(new Map());
  const orderRef = useRef<string[]>([]);

  const previewConfig: Omit<PreviewConfig, 'src'> | undefined =
    typeof preview === 'object' ? preview : undefined;
  const previewEnabled = preview !== false;

  const register = useCallback((id: string, src: string) => {
    itemsRef.current.set(id, src);
    if (!orderRef.current.includes(id)) {
      orderRef.current.push(id);
    }
  }, []);

  const unregister = useCallback((id: string) => {
    itemsRef.current.delete(id);
    orderRef.current = orderRef.current.filter((i) => i !== id);
  }, []);

  const open = useCallback(
    (id: string) => {
      if (!previewEnabled) return;
      const idx = orderRef.current.indexOf(id);
      if (idx >= 0) {
        setCurrentIndex(idx);
        setVisible(true);
      }
    },
    [previewEnabled],
  );

  const contextValue = useMemo(
    () => ({ register, unregister, open, isGroup: true }),
    [register, unregister, open],
  );

  const images = orderRef.current.map(
    (id) => itemsRef.current.get(id) || '',
  );

  const handleClose = useCallback(() => {
    setVisible(false);
    if (previewConfig?.onVisibleChange) {
      previewConfig.onVisibleChange(false);
    }
  }, [previewConfig]);

  return (
    <ImagePreviewContext.Provider value={contextValue}>
      {children}
      <ImagePreview
        visible={visible}
        images={images}
        currentIndex={currentIndex}
        onIndexChange={setCurrentIndex}
        onClose={handleClose}
        toolbarRender={previewConfig?.toolbarRender}
        maskClassName={previewConfig?.maskClassName}
      />
    </ImagePreviewContext.Provider>
  );
}
