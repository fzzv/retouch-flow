import type { CSSProperties, ImgHTMLAttributes, ReactNode } from 'react';

export interface ImageTransform {
  scale: number;
  rotate: number;
  flipX: boolean;
  flipY: boolean;
  x: number;
  y: number;
}

export interface PreviewActions {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onRotateLeft: () => void;
  onRotateRight: () => void;
  onFlipX: () => void;
  onFlipY: () => void;
  onReset: () => void;
  onDownload: () => void;
  onClose: () => void;
}

export interface PreviewConfig {
  visible?: boolean;
  onVisibleChange?: (visible: boolean) => void;
  src?: string;
  toolbarRender?: (
    original: ReactNode,
    info: { actions: PreviewActions; transform: ImageTransform },
  ) => ReactNode;
  maskClassName?: string;
}

export interface ImageProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'placeholder'> {
  preview?: boolean | PreviewConfig;
  placeholder?: ReactNode | boolean;
  fallback?: string | ReactNode;
  previewMask?: ReactNode;
  wrapperClassName?: string;
  wrapperStyle?: CSSProperties;
  rootClassName?: string;
}

export interface ImagePreviewProps {
  visible: boolean;
  src?: string;
  alt?: string;
  onClose: () => void;
  toolbarRender?: PreviewConfig['toolbarRender'];
  maskClassName?: string;
  images?: string[];
  currentIndex?: number;
  onIndexChange?: (index: number) => void;
}

export interface ImagePreviewGroupProps {
  children?: ReactNode;
  preview?: boolean | Omit<PreviewConfig, 'src'>;
}

export interface ImagePreviewToolbarProps {
  transform: ImageTransform;
  actions: PreviewActions;
  toolbarRender?: PreviewConfig['toolbarRender'];
}

export interface ImagePreviewContextValue {
  register: (id: string, src: string) => void;
  unregister: (id: string) => void;
  open: (id: string) => void;
  isGroup: boolean;
}
