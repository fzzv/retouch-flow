'use client';

import { cn } from '@retouch-flow/utils';
import { Eye } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useState,
} from 'react';
import type { ImageProps, PreviewConfig } from './types';
import { useImagePreviewGroup } from './ImagePreviewContext';
import { useImageLoad } from './hooks/useImageLoad';
import { ImagePreview } from './ImagePreview';

export function Image({
  src,
  alt,
  preview = true,
  placeholder,
  fallback,
  previewMask,
  className,
  wrapperClassName,
  wrapperStyle,
  rootClassName,
  style,
  ...imgProps
}: ImageProps) {
  const id = useId();
  const group = useImagePreviewGroup();
  const { status } = useImageLoad(src);
  const [previewVisible, setPreviewVisible] = useState(false);

  const previewConfig: PreviewConfig | undefined = useMemo(() => {
    if (preview === false) return undefined;
    if (preview === true) return {};
    return preview;
  }, [preview]);

  const previewEnabled = previewConfig !== undefined;

  // Register with group — use preview src (original) if available, else display src
  useEffect(() => {
    if (group.isGroup && previewEnabled) {
      const registerSrc = previewConfig?.src || src;
      if (registerSrc) {
        group.register(id, registerSrc);
        return () => group.unregister(id);
      }
    }
  }, [group, id, src, previewEnabled, previewConfig?.src]);

  const handleClick = useCallback(() => {
    if (!previewEnabled) return;
    if (group.isGroup) {
      group.open(id);
    } else {
      setPreviewVisible(true);
      previewConfig?.onVisibleChange?.(true);
    }
  }, [previewEnabled, group, id, previewConfig]);

  const handlePreviewClose = useCallback(() => {
    setPreviewVisible(false);
    previewConfig?.onVisibleChange?.(false);
  }, [previewConfig]);

  // Controlled visibility
  const isPreviewVisible =
    previewConfig?.visible !== undefined
      ? previewConfig.visible
      : previewVisible;

  const renderFallback = () => {
    if (typeof fallback === 'string') {
      return (
        <img
          src={fallback}
          alt={alt}
          className={cn('h-full w-full object-cover', className)}
          style={style}
          {...imgProps}
        />
      );
    }
    if (fallback) return <>{fallback}</>;
    return (
      <div
        className={cn(
          'flex h-full w-full items-center justify-center bg-base-200 text-base-content/40 text-sm',
          className,
        )}
        style={style}
      >
        Failed to load
      </div>
    );
  };

  const renderPlaceholder = () => {
    if (placeholder === true) {
      return (
        <div
          className={cn(
            'absolute inset-0 animate-pulse bg-base-200',
            className,
          )}
        />
      );
    }
    if (placeholder) return <>{placeholder}</>;
    return null;
  };

  return (
    <>
      <div
        className={cn(
          'ln-image relative inline-block overflow-hidden',
          previewEnabled && 'cursor-pointer',
          rootClassName,
          wrapperClassName,
        )}
        style={wrapperStyle}
        onClick={handleClick}
        role={previewEnabled ? 'button' : undefined}
        tabIndex={previewEnabled ? 0 : undefined}
        onKeyDown={
          previewEnabled
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleClick();
                }
              }
            : undefined
        }
      >
        {status === 'error' ? (
          renderFallback()
        ) : (
          <>
            {status === 'loading' && renderPlaceholder()}
            <img
              src={src}
              alt={alt}
              className={cn(
                'transition-opacity duration-300',
                status === 'loading' ? 'opacity-0' : 'opacity-100',
                className,
              )}
              style={style}
              {...imgProps}
            />
          </>
        )}

        {/* Preview mask overlay - only render if previewMask is not explicitly null */}
        {previewEnabled && status === 'loaded' && previewMask !== null && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors hover:bg-black/40">
            <span className="text-white opacity-0 transition-opacity group-hover:opacity-100 [div:hover>&]:opacity-100">
              {previewMask ?? <Eye size={24} />}
            </span>
          </div>
        )}
      </div>

      {/* Standalone preview (non-group) */}
      {previewEnabled && !group.isGroup && (
        <ImagePreview
          visible={isPreviewVisible}
          src={previewConfig?.src || src}
          alt={alt}
          onClose={handlePreviewClose}
          toolbarRender={previewConfig?.toolbarRender}
          maskClassName={previewConfig?.maskClassName}
        />
      )}
    </>
  );
}
