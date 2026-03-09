'use client';

import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { useTranslations } from 'next-intl';
import { ImageIcon, Sparkles, Pencil, Clock, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

const statusIconMap: Record<string, typeof CheckCircle2> = {
  pending: Clock,
  processing: Loader2,
  done: CheckCircle2,
  failed: AlertCircle,
};

const statusColorMap: Record<string, string> = {
  pending: 'text-warning',
  processing: 'text-info animate-spin',
  done: 'text-success',
  failed: 'text-error',
};

function ImageNodeCard({ data }: NodeProps) {
  const t = useTranslations('ImageNodes');
  const nodeData = data as any;
  const isSelected = nodeData.selected;

  const StatusIcon = statusIconMap[nodeData.status] || CheckCircle2;
  const statusColor = statusColorMap[nodeData.status] || '';

  return (
    <div
      className={`rounded-xl border-2 bg-base-100 shadow-lg transition-all w-[200px] ${
        isSelected
          ? 'border-primary shadow-primary/20'
          : 'border-base-300 hover:border-primary/50'
      }`}
    >
      {/* 上方连接点 */}
      {nodeData.parentId && (
        <Handle type="target" position={Position.Top} className="!bg-primary !w-3 !h-3" />
      )}

      {/* 缩略图 */}
      <div className="relative h-28 overflow-hidden rounded-t-[10px] bg-base-200">
        {nodeData.thumbUrl ? (
          <img
            src={
              nodeData.thumbUrl.startsWith('http')
                ? nodeData.thumbUrl
                : `${API_BASE}${nodeData.thumbUrl}`
            }
            alt="node"
            className="h-full w-full object-cover"
            draggable={false}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-base-content/30">
            <ImageIcon className="size-10" />
          </div>
        )}

        {/* 状态指示器 */}
        <div className="absolute right-2 top-2">
          <StatusIcon className={`size-4 ${statusColor}`} />
        </div>

        {/* 类型标签 */}
        <div className="absolute left-2 top-2">
          <span className="badge badge-xs badge-ghost gap-1 bg-base-100/80 backdrop-blur">
            {nodeData.type === 'original' ? (
              <>
                <ImageIcon className="size-2.5" />
                {t('node.original')}
              </>
            ) : (
              <>
                <Sparkles className="size-2.5" />
                {t('node.aiEdit')}
              </>
            )}
          </span>
        </div>
      </div>

      {/* 信息 */}
      <div className="p-2">
        <p className="truncate text-xs text-base-content/60">
          {new Date(nodeData.createdAt).toLocaleString()}
        </p>
      </div>

      {/* 下方连接点 */}
      <Handle type="source" position={Position.Bottom} className="!bg-primary !w-3 !h-3" />
    </div>
  );
}

export default memo(ImageNodeCard);
