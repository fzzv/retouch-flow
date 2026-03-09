'use client';

import { useTranslations } from 'next-intl';
import { X } from 'lucide-react';
import type { ImageNode } from '@/lib/api/image-nodes';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

function getImageUrl(url: string | null) {
  if (!url) return '';
  return url.startsWith('http') ? url : `${API_BASE}${url}`;
}

interface NodeCompareModalProps {
  projectId: string;
  nodeId: string;
  nodes: ImageNode[];
  onClose: () => void;
}

export default function NodeCompareModal({
  nodeId,
  nodes,
  onClose,
}: NodeCompareModalProps) {
  const t = useTranslations('ImageNodes');

  const currentNode = nodes.find((n) => n.id === nodeId);
  const parentNode = currentNode?.parentId
    ? nodes.find((n) => n.id === currentNode.parentId)
    : null;

  if (!currentNode) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-8">
      <div className="relative flex max-h-full max-w-6xl w-full flex-col rounded-2xl bg-base-100 shadow-2xl">
        {/* 顶栏 */}
        <div className="flex items-center justify-between border-b border-base-300 p-4">
          <h3 className="text-lg font-semibold">{t('compare.title')}</h3>
          <button type="button" onClick={onClose} className="btn btn-ghost btn-sm btn-circle">
            <X className="size-5" />
          </button>
        </div>

        {/* 对比区域 */}
        <div className="flex flex-1 gap-4 overflow-auto p-6">
          {parentNode ? (
            <>
              {/* Before */}
              <div className="flex-1 space-y-2">
                <p className="text-center text-sm font-medium text-base-content/60">
                  {t('compare.before')}
                </p>
                <div className="flex items-center justify-center rounded-lg border border-base-300 bg-base-200 p-2 min-h-64">
                  {parentNode.imageUrl ? (
                    <img
                      src={getImageUrl(parentNode.imageUrl)}
                      alt="before"
                      className="max-h-[60vh] object-contain rounded"
                    />
                  ) : (
                    <span className="text-base-content/30">No image</span>
                  )}
                </div>
              </div>

              {/* After */}
              <div className="flex-1 space-y-2">
                <p className="text-center text-sm font-medium text-base-content/60">
                  {t('compare.after')}
                </p>
                <div className="flex items-center justify-center rounded-lg border border-base-300 bg-base-200 p-2 min-h-64">
                  {currentNode.imageUrl ? (
                    <img
                      src={getImageUrl(currentNode.imageUrl)}
                      alt="after"
                      className="max-h-[60vh] object-contain rounded"
                    />
                  ) : (
                    <span className="text-base-content/30">No image</span>
                  )}
                </div>
              </div>
            </>
          ) : (
            // 根节点只显示自身
            <div className="flex-1 flex items-center justify-center">
              <div className="space-y-2 w-full max-w-2xl">
                <div className="flex items-center justify-center rounded-lg border border-base-300 bg-base-200 p-2 min-h-64">
                  {currentNode.imageUrl ? (
                    <img
                      src={getImageUrl(currentNode.imageUrl)}
                      alt="current"
                      className="max-h-[70vh] object-contain rounded"
                    />
                  ) : (
                    <span className="text-base-content/30">No image</span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
