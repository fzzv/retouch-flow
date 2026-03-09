'use client';

import { useCallback, useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  type NodeTypes,
  type NodeMouseHandler,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useImageNodesStore } from '@/stores/image-nodes.store';
import type { ImageNode } from '@/lib/api/image-nodes';
import { useTranslations } from 'next-intl';
import { Upload } from 'lucide-react';
import ImageNodeCard from './ImageNodeCard';

interface NodeCanvasProps {
  projectId: string;
  onDoubleClickNode: (nodeId: string) => void;
}

const nodeTypes: NodeTypes = {
  imageNode: ImageNodeCard,
};

// 将 ImageNode 数据转为 React Flow 节点和边
function buildFlowData(
  imageNodes: ImageNode[],
  selectedNodeId: string | null,
) {
  // 构建层级关系来计算位置
  const childrenMap = new Map<string | null, ImageNode[]>();
  imageNodes.forEach((node: ImageNode) => {
    const parentId = node.parentId;
    if (!childrenMap.has(parentId)) {
      childrenMap.set(parentId, []);
    }
    childrenMap.get(parentId)!.push(node);
  });

  const flowNodes: Node[] = [];
  const flowEdges: Edge[] = [];

  const NODE_WIDTH = 220;
  const NODE_HEIGHT = 180;
  const H_GAP = 60;
  const V_GAP = 80;

  const roots = childrenMap.get(null) || [];

  const nodePositions = new Map<string, { x: number; y: number }>();
  const processed = new Set<string>();

  // 先计算子树宽度
  function getSubtreeWidth(nodeId: string): number {
    const children = childrenMap.get(nodeId) || [];
    if (children.length === 0) return NODE_WIDTH;
    const totalChildrenWidth = children.reduce(
      (sum: number, child: ImageNode) => sum + getSubtreeWidth(child.id),
      0,
    );
    return Math.max(NODE_WIDTH, totalChildrenWidth + (children.length - 1) * H_GAP);
  }

  // 递归布局
  function layoutNode(nodeId: string, x: number, y: number) {
    if (processed.has(nodeId)) return;
    processed.add(nodeId);

    nodePositions.set(nodeId, { x, y });
    const children = childrenMap.get(nodeId) || [];
    if (children.length === 0) return;

    const totalWidth = children.reduce(
      (sum: number, child: ImageNode) => sum + getSubtreeWidth(child.id),
      0,
    ) + (children.length - 1) * H_GAP;

    let startX = x + NODE_WIDTH / 2 - totalWidth / 2;
    children.forEach((child: ImageNode) => {
      const childWidth = getSubtreeWidth(child.id);
      layoutNode(child.id, startX + childWidth / 2 - NODE_WIDTH / 2, y + NODE_HEIGHT + V_GAP);
      startX += childWidth + H_GAP;
    });
  }

  // 对所有根节点布局
  const totalRootsWidth = roots.reduce(
    (sum: number, r: ImageNode) => sum + getSubtreeWidth(r.id),
    0,
  ) + Math.max(0, roots.length - 1) * H_GAP;

  let rootStartX = -totalRootsWidth / 2;
  roots.forEach((root: ImageNode) => {
    const rootWidth = getSubtreeWidth(root.id);
    layoutNode(root.id, rootStartX + rootWidth / 2 - NODE_WIDTH / 2, 0);
    rootStartX += rootWidth + H_GAP;
  });

  // 生成 React Flow 数据
  imageNodes.forEach((node: ImageNode) => {
    const pos = nodePositions.get(node.id) || { x: 0, y: 0 };
    flowNodes.push({
      id: node.id,
      type: 'imageNode',
      position: pos,
      data: {
        ...node,
        selected: node.id === selectedNodeId,
      },
    });

    if (node.parentId) {
      flowEdges.push({
        id: `e-${node.parentId}-${node.id}`,
        source: node.parentId,
        target: node.id,
        type: 'smoothstep',
        animated: node.status === 'processing',
        style: { stroke: 'oklch(var(--p))', strokeWidth: 2 },
      });
    }
  });

  return { flowNodes, flowEdges };
}

export default function NodeCanvas({ projectId, onDoubleClickNode }: NodeCanvasProps) {
  const t = useTranslations('ImageNodes');
  const { nodes: imageNodes, selectedNodeId, selectNode, isLoading } = useImageNodesStore();

  const { flowNodes, flowEdges } = useMemo(
    () => buildFlowData(imageNodes, selectedNodeId),
    [imageNodes, selectedNodeId],
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(flowNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(flowEdges);

  // 同步外部数据变化
  useMemo(() => {
    setNodes(flowNodes);
    setEdges(flowEdges);
  }, [flowNodes, flowEdges, setNodes, setEdges]);

  const onNodeClick: NodeMouseHandler = useCallback(
    (_event, node) => {
      selectNode(node.id);
    },
    [selectNode],
  );

  const onNodeDoubleClick: NodeMouseHandler = useCallback(
    (_event, node) => {
      onDoubleClickNode(node.id);
    },
    [onDoubleClickNode],
  );

  const onPaneClick = useCallback(() => {
    selectNode(null);
  }, [selectNode]);

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <span className="loading loading-spinner loading-lg" />
      </div>
    );
  }

  if (imageNodes.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 text-base-content/50">
        <Upload className="size-12" />
        <h3 className="text-lg font-medium">{t('empty.title')}</h3>
        <p className="text-sm">{t('empty.description')}</p>
      </div>
    );
  }

  return (
    <div className="flex-1">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        onNodeDoubleClick={onNodeDoubleClick}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.1}
        maxZoom={2}
        nodesDraggable={false}
        nodesConnectable={false}
        proOptions={{ hideAttribution: true }}
      >
        <Background />
        <Controls />
        <MiniMap
          nodeStrokeWidth={3}
          zoomable
          pannable
          className="!bg-base-200"
        />
      </ReactFlow>
    </div>
  );
}
