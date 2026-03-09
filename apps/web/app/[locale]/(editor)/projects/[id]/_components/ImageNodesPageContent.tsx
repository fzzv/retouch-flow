'use client';

import { useEffect, useCallback, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { useImageNodesStore } from '@/stores/image-nodes.store';
import { getProjectApi } from '@/lib/api/projects';
import NodePageHeader from './NodePageHeader';
import NodeDetailPanel from './NodeDetailPanel';
import NodeCanvas from './NodeCanvas';
import UploadImageModal from './UploadImageModal';
import NodeCompareModal from './NodeCompareModal';
import { useState } from 'react';
import { getAccessToken } from '@/lib/http-client';

export default function ImageNodesPageContent({ projectId }: { projectId: string }) {
  const t = useTranslations('ImageNodes');
  const {
    setProject,
    fetchNodes,
    nodes,
    addNodeToStore,
    updateNodeInStore,
    removeNodeFromStore,
  } = useImageNodesStore();

  const [uploadOpen, setUploadOpen] = useState(false);
  const [compareNodeId, setCompareNodeId] = useState<string | null>(null);
  const eventSourceRef = useRef<EventSource | null>(null);

  // 加载项目和节点数据
  useEffect(() => {
    const load = async () => {
      const project = await getProjectApi(projectId);
      setProject(project);
      await fetchNodes(projectId);
    };
    load();
  }, [projectId, setProject, fetchNodes]);

  // SSE 订阅节点状态变化
  useEffect(() => {
    const token = getAccessToken();
    if (!token) return;

    const es = new EventSource(`/api/projects/${projectId}/nodes/events`);
    eventSourceRef.current = es;

    es.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        switch (data.type) {
          case 'node:created':
            addNodeToStore(data.node);
            break;
          case 'node:updated':
            updateNodeInStore(data.node);
            break;
          case 'node:deleted':
            removeNodeFromStore(data.nodeId);
            break;
        }
      } catch {
        // ignore parse errors
      }
    };

    es.onerror = () => {
      // 断线后会自动重连
    };

    return () => {
      es.close();
      eventSourceRef.current = null;
    };
  }, [projectId, addNodeToStore, updateNodeInStore, removeNodeFromStore]);

  const handleDoubleClickNode = useCallback((nodeId: string) => {
    setCompareNodeId(nodeId);
  }, []);

  return (
    <>
      <NodePageHeader
        projectId={projectId}
        onUploadAction={() => setUploadOpen(true)}
      />
      <div className="flex flex-1 overflow-hidden">
        <NodeDetailPanel projectId={projectId} />
        <NodeCanvas
          projectId={projectId}
          onDoubleClickNode={handleDoubleClickNode}
        />
      </div>

      <UploadImageModal
        open={uploadOpen}
        projectId={projectId}
        onClose={() => setUploadOpen(false)}
      />

      {compareNodeId && (
        <NodeCompareModal
          projectId={projectId}
          nodeId={compareNodeId}
          nodes={nodes}
          onClose={() => setCompareNodeId(null)}
        />
      )}
    </>
  );
}
