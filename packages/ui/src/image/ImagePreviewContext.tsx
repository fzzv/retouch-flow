'use client';

import { createContext, useContext } from 'react';
import type { ImagePreviewContextValue } from './types';

const noop = () => {};

export const ImagePreviewContext = createContext<ImagePreviewContextValue>({
  register: noop,
  unregister: noop,
  open: noop,
  isGroup: false,
});

export function useImagePreviewGroup() {
  return useContext(ImagePreviewContext);
}
