'use client';

import { useTranslations } from 'next-intl';
import { useImageNodesStore } from '@/stores/image-nodes.store';
import {
  ImageIcon,
  Pencil,
  Download,
  Trash2,
  Clock,
  Info,
  Layers,
  Sparkles,
} from 'lucide-react';
import { Button } from '@retouch-flow/ui/button';
import { useRouter } from '@/i18n/navigation';
import type { ImageNode } from '@/lib/api/image-nodes';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

interface NodeDetailPanelProps {
  projectId: string;
}

function StatusBadge({ status }: { status: string }) {
  const t = useTranslations('ImageNodes');
  const colorMap: Record<string, string> = {
    pending: 'badge-warning',
    processing: 'badge-info',
    done: 'badge-success',
    failed: 'badge-error',
  };

  return (
    <span className={`badge badge-sm ${colorMap[status] || 'badge-ghost'}`}>
      {t(`status.${status}` as any)}
    </span>
  );
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleString();
}

export default function NodeDetailPanel({ projectId }: NodeDetailPanelProps) {
  const t = useTranslations('ImageNodes');
  const store = useImageNodesStore();
  const selectedNode = store.selectedNode();
  const { nodes, deleteNode } = store;
  const router = useRouter();

  const handleDelete = async (node: ImageNode) => {
    // 检查是否有子节点
    const hasChildren = nodes.some((n) => n.parentId === node.id);
    if (hasChildren) {
      alert(t('deleteConfirm.hasChildren'));
      return;
    }
    if (!confirm(t('deleteConfirm.content'))) return;
    await deleteNode(projectId, node.id);
  };

  const handleExport = (node: ImageNode) => {
    if (node.imageUrl) {
      const url = node.imageUrl.startsWith('http') ? node.imageUrl : `${API_BASE}${node.imageUrl}`;
      const a = document.createElement('a');
      a.href = url;
      a.download = `node-${node.id}.png`;
      a.click();
    }
  };

  // 近期活动：基于节点的 createdAt/updatedAt
  const recentNodes = [...nodes]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 8);

  return (
    <aside className="flex w-80 shrink-0 flex-col border-r border-base-300 bg-base-100 overflow-y-auto">
      {/* 活动节点详情 */}
      <div className="border-b border-base-300 p-4">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
          <Info className="size-4" />
          {t('panel.title')}
        </h3>

        {!selectedNode ? (
          <p className="text-sm text-base-content/50">{t('panel.noSelection')}</p>
        ) : (
          <div className="space-y-3">
            {/* 图片预览 */}
            {selectedNode.imageUrl && (
              <div className="overflow-hidden rounded-lg border border-base-300">
                <img
                  src={
                    selectedNode.imageUrl.startsWith('http')
                      ? selectedNode.imageUrl
                      : `${API_BASE}${selectedNode.imageUrl}`
                  }
                  alt="preview"
                  className="w-full object-contain max-h-48"
                />
              </div>
            )}

            {/* 信息 */}
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-base-content/60">{t('panel.status')}</span>
                <StatusBadge status={selectedNode.status} />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-base-content/60">{t('panel.type')}</span>
                <span className="flex items-center gap-1">
                  {selectedNode.type === 'original' ? (
                    <ImageIcon className="size-3" />
                  ) : (
                    <Sparkles className="size-3" />
                  )}
                  {selectedNode.type === 'original'
                    ? t('panel.typeOriginal')
                    : t('panel.typeAiEdit')}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-base-content/60">{t('panel.updatedAt')}</span>
                <span className="text-xs">{formatDate(selectedNode.updatedAt)}</span>
              </div>

              {selectedNode.width && selectedNode.height && (
                <div className="flex items-center justify-between">
                  <span className="text-base-content/60">{t('panel.dimensions')}</span>
                  <span>
                    {selectedNode.width} x {selectedNode.height}
                  </span>
                </div>
              )}

              <div>
                <span className="text-base-content/60">{t('panel.description')}</span>
                <p className="mt-1 text-xs text-base-content/80">
                  {selectedNode.description || t('panel.noDescription')}
                </p>
              </div>

              {selectedNode.prompt && (
                <div>
                  <span className="text-base-content/60">{t('panel.prompt')}</span>
                  <p className="mt-1 rounded bg-base-200 p-2 text-xs font-mono">
                    {selectedNode.prompt}
                  </p>
                </div>
              )}

              {selectedNode.parameters && (
                <div>
                  <span className="text-base-content/60">{t('panel.parameters')}</span>
                  <pre className="mt-1 rounded bg-base-200 p-2 text-xs font-mono overflow-x-auto max-h-24">
                    {selectedNode.parameters}
                  </pre>
                </div>
              )}
            </div>

            {/* 操作按钮 */}
            <div className="flex gap-2 pt-1">
              <Button size="sm" color="primary" leftIcon={<Pencil className="size-3" />} className="flex-1">
                {t('panel.edit')}
              </Button>
              <Button
                size="sm"
                variant="outline"
                leftIcon={<Download className="size-3" />}
                onClick={() => handleExport(selectedNode)}
              >
                {t('panel.export')}
              </Button>
              <Button
                size="sm"
                variant="outline"
                color="error"
                leftIcon={<Trash2 className="size-3" />}
                onClick={() => handleDelete(selectedNode)}
              />
            </div>
          </div>
        )}
      </div>

      {/* 近期活动 */}
      <div className="p-4">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
          <Clock className="size-4" />
          {t('panel.recentActivity')}
        </h3>

        <div className="space-y-2">
          {recentNodes.map((node) => (
            <button
              key={node.id}
              type="button"
              onClick={() => store.selectNode(node.id)}
              className={`flex w-full items-start gap-2 rounded-lg p-2 text-left text-xs transition hover:bg-base-200 ${
                store.selectedNodeId === node.id ? 'bg-base-200' : ''
              }`}
            >
              <div className="mt-0.5">
                {node.type === 'original' ? (
                  <Layers className="size-3.5 text-primary" />
                ) : (
                  <Sparkles className="size-3.5 text-secondary" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="truncate font-medium">
                  {node.type === 'original' ? t('node.original') : t('node.aiEdit')}
                </p>
                <p className="text-base-content/50">{formatDate(node.updatedAt)}</p>
              </div>
              <StatusBadge status={node.status} />
            </button>
          ))}

          {recentNodes.length === 0 && (
            <p className="text-sm text-base-content/50">{t('empty.description')}</p>
          )}
        </div>
      </div>
    </aside>
  );
}
